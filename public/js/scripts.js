// Create namespace with collision prevention
(function(global) {
    'use strict';
    
    // Check for namespace collision
    if (global.OceanOfMaya && global.OceanOfMaya.MathGame) {
        console.warn('OceanOfMaya.MathGame already exists. Skipping initialization.');
        return;
    }
    
    // Create namespace structure if it doesn't exist
    if (!global.OceanOfMaya) {
        global.OceanOfMaya = {};
    }
    
    // Define the game module
    global.OceanOfMaya.MathGame = (function() {
        const Constants = global.OceanOfMaya.Constants || {};
        
        let numberCorrect = 0;
        let numberWrong = 0;
        let numberSkip = 0;
        let number1 = 0;
        let number2 = 0;
        let minNumber = Constants.DEFAULT_MIN_NUMBER || 1;
        let maxNumber = Constants.DEFAULT_MAX_NUMBER || 20;
        let currentOperation = Constants.DEFAULT_OPERATION || 'multiply'; // 'add', 'subtract', 'multiply', 'divide', 'mixed'
        let currentQuestionOperation = null; // The actual operation for the current question (used in mixed mode)
        let questionHistory = []; // Track recent questions to avoid duplicates
        
        // Timed mode state
        let isTimedMode = false;
        let timerInterval = null;
        let timerPaused = false;
        let timeRemaining = 0; // in seconds
        let timedSessionCorrect = 0;
        let timedSessionWrong = 0;
        let timedSessionSkip = 0;
        let playControlsEnabled = false;
        let answerSubmitLocked = false;

        const operationSymbols = {
            'add': '+',
            'subtract': '−',
            'multiply': '×',
            'divide': '÷',
            'mixed': '±'
        };

        const operationNames = {
            'add': 'plus',
            'subtract': 'minus',
            'multiply': 'times',
            'divide': 'divided by'
        };

        const availableOperations = ['add', 'subtract', 'multiply', 'divide'];

        function getRangeSize(min, max) {
            return max - min + 1;
        }

        function hasSelectedTheme() {
            const themeSelect = document.getElementById('visualThemeSelect');
            return !!(themeSelect && themeSelect.value);
        }

        function setControlDisabled(element, disabled) {
            if (!element) return;
            element.disabled = disabled;
        }

        function updatePlayControlsEnabled() {
            playControlsEnabled = hasSelectedTheme();
            const answerInput = document.getElementById('answer');
            const submitAnswer = document.getElementById('submitAnswer');
            const skipQuestion = document.getElementById('skipQuestion');
            const keypadKeys = document.querySelectorAll('.keypad-key');
            const answerMessage = document.getElementById('answerMessage');

            setControlDisabled(answerInput, !playControlsEnabled);
            setControlDisabled(submitAnswer, !playControlsEnabled || answerSubmitLocked);
            setControlDisabled(skipQuestion, !playControlsEnabled);
            keypadKeys.forEach(function(key) {
                setControlDisabled(key, !playControlsEnabled);
            });

            if (answerMessage && !answerMessage.classList.contains('success') && !answerMessage.classList.contains('fail')) {
                syncIdleAnswerPrompt();
            }
        }

        function focusAnswerInput() {
            const answerInput = document.getElementById('answer');
            if (!answerInput || answerInput.disabled) {
                return;
            }
            // Prefer the on-screen keypad on touch devices so the native keyboard stays hidden
            if (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) {
                return;
            }
            answerInput.focus();
        }

        function randomInt(min, max) {
            return Math.floor(Math.random() * (max - min + 1)) + min;
        }

        // Calculate maximum possible questions for current operation
        function getMaxPossibleQuestions(operation, min, max) {
            const rangeSize = getRangeSize(min, max);
            switch (operation) {
                case 'add':
                case 'multiply':
                    // For addition and multiplication: rangeSize * rangeSize combinations
                    return rangeSize * rangeSize;
                case 'subtract':
                    // For subtraction: number1 from min to max, number2 from min to number1
                    return (rangeSize * (rangeSize + 1)) / 2;
                case 'divide':
                    // For division: divisor and quotient both from min to max
                    return rangeSize * rangeSize;
                default:
                    return rangeSize * rangeSize;
            }
        }

        // Calculate history size based on possible questions
        // Use 75% of possible questions to ensure we can always find a new question
        function getHistorySize(operation, min, max) {
            const maxPossible = getMaxPossibleQuestions(operation, min, max);
            const historyMin = Constants.HISTORY_SIZE_MIN || 5;
            const historyMax = Constants.HISTORY_SIZE_MAX || 100;
            const historyRatio = Constants.HISTORY_SIZE_RATIO || 0.75;
            const sizedHistory = Math.max(historyMin, Math.min(historyMax, Math.floor(maxPossible * historyRatio)));
            // Keep history smaller than the pool so a new question can always be found
            return Math.max(0, Math.min(sizedHistory, maxPossible - 1));
        }

        // Generate a question key for history tracking
        function getQuestionKey(n1, n2, op) {
            // Normalize order for commutative operations (add, multiply)
            if (op === 'add' || op === 'multiply') {
                return op + ':' + Math.min(n1, n2) + ',' + Math.max(n1, n2);
            }
            // For non-commutative operations (subtract, divide), order matters
            return op + ':' + n1 + ',' + n2;
        }

        // Check if question is in history
        function isQuestionInHistory(n1, n2, op) {
            const key = getQuestionKey(n1, n2, op);
            return questionHistory.includes(key);
        }

        // Add question to history
        function addQuestionToHistory(n1, n2, op) {
            const key = getQuestionKey(n1, n2, op);
            const historySize = getHistorySize(op, minNumber, maxNumber);
            
            questionHistory.push(key);
            
            // Keep history size within limit
            if (questionHistory.length > historySize) {
                questionHistory.shift(); // Remove oldest
            }
        }

        // Update the operation symbol displayed in the question
        function updateOperationSymbol(operation) {
            const symbolElement = document.getElementById("operationSymbol");
            if (symbolElement && operationSymbols[operation]) {
                symbolElement.innerHTML = '&nbsp;' + operationSymbols[operation] + '&nbsp;';
            }
        }

        return {
            setOperation: function(operation) {
                // Stop timed mode if running
                if (isTimedMode) {
                    global.OceanOfMaya.MathGame.toggleTimedMode();
                }
                
                // Change operation and reset counts and visual effects
                currentOperation = operation;
                updateOperationUI();
                
                // Reset counts, visual effects, and question history
                global.OceanOfMaya.MathGame.resetCounts();
                questionHistory = [];
                
                // Generate new question
                global.OceanOfMaya.MathGame.generateNewNumbers();
            },

            generateNewNumbers: function () {
                const number1Element = document.getElementById("number1");
                const number2Element = document.getElementById("number2");
                const answerInput = document.getElementById("answer");
                
                if (!number1Element || !number2Element) {
                    console.error('Required DOM elements not found for number display');
                    return;
                }
                
                // Determine the operation for this question
                let questionOp = currentOperation;
                if (currentOperation === 'mixed') {
                    // Randomly select an operation for mixed mode
                    questionOp = availableOperations[Math.floor(Math.random() * availableOperations.length)];
                    currentQuestionOperation = questionOp;
                } else {
                    currentQuestionOperation = null; // Clear when not in mixed mode
                }
                
                // Generate a new question that's not in recent history
                const maxAttempts = Constants.QUESTION_GENERATION_MAX_ATTEMPTS || 100; // Prevent infinite loops
                let attempts = 0;
                let foundNewQuestion = false;
                
                while (!foundNewQuestion && attempts < maxAttempts) {
                    attempts++;
                    
                    if (questionOp === 'divide') {
                        // For division, ensure whole number results
                        // Generate number2 (divisor) and multiplier (quotient) from minNumber to maxNumber
                        // number1 (dividend) = number2 × multiplier, ensuring the result is always a whole number
                        // Note: number1 can be up to maxNumber², but number2 stays within the selected range
                        number2 = randomInt(minNumber, maxNumber);
                        const multiplier = randomInt(minNumber, maxNumber);
                        number1 = number2 * multiplier;
                    } else if (questionOp === 'subtract') {
                        // For subtraction, ensure non-negative results
                        number1 = randomInt(minNumber, maxNumber);
                        number2 = randomInt(minNumber, number1);
                    } else {
                        // For addition and multiplication
                        number1 = randomInt(minNumber, maxNumber);
                        number2 = randomInt(minNumber, maxNumber);
                    }
                    
                    // Check if this question was recently asked
                    if (!isQuestionInHistory(number1, number2, questionOp)) {
                        foundNewQuestion = true;
                    }
                }
                
                // If we couldn't find a new question after max attempts, use the generated one anyway
                // This should rarely happen if history size is set correctly
                if (!foundNewQuestion) {
                    console.warn('Could not generate unique question after ' + maxAttempts + ' attempts. Using generated question.');
                }
                
                // Add to history
                addQuestionToHistory(number1, number2, questionOp);
                
                // Update UI to show the operation symbol (always update, especially important for mixed mode)
                if (currentOperation === 'mixed') {
                    updateOperationSymbol(questionOp);
                } else {
                    updateOperationSymbol(currentOperation);
                }
                
                number1Element.innerHTML = number1;
                number2Element.innerHTML = number2;
                const questionText = document.getElementById("questionText");
                if (questionText) {
                    questionText.textContent = number1 + " " + (operationNames[questionOp] || "") + " " + number2;
                }
                global.OceanOfMaya.MathGame.updateRangeSummary();
                
                // Focus the answer input for new problem
                focusAnswerInput();
            },

            validateAnswer: function () {
                const doneButton = document.querySelector('input[type="submit"]');
                const answerInput = document.getElementById("answer");
                const tolerance = Constants.ANSWER_TOLERANCE || 0.0001;
                const correctDelay = Constants.CORRECT_ANSWER_DELAY || 2000;

                if (!playControlsEnabled || !hasSelectedTheme()) {
                    updatePlayControlsEnabled();
                    return;
                }
                
                if (!answerInput) {
                    console.error('Answer input element not found');
                    return;
                }
                
                answerSubmitLocked = true;
                if (doneButton) {
                    doneButton.disabled = true;
                }

                // Use the current question's operation (for mixed mode) or the current operation
                const questionOp = currentQuestionOperation || currentOperation;
                
                let answer;
                switch (questionOp) {
                    case 'add':
                        answer = number1 + number2;
                        break;
                    case 'subtract':
                        answer = number1 - number2;
                        break;
                    case 'multiply':
                        answer = number1 * number2;
                        break;
                    case 'divide':
                        answer = number1 / number2;
                        break;
                    default:
                        answer = number1 * number2;
                }

                const rawAnswer = (answerInput.value || '').trim();
                if (rawAnswer === '') {
                    showAnswerFeedback('Enter an answer', 'incomplete');
                    answerSubmitLocked = false;
                    if (doneButton) {
                        doneButton.disabled = false;
                    }
                    focusAnswerInput();
                    return;
                }

                const userAnswer = Number.parseFloat(rawAnswer);

                // Check if answer is valid number and matches
                if (!isNaN(userAnswer) && Math.abs(answer - userAnswer) < tolerance) {
                    showAnswerFeedback('Correct', 'success', '✓');
                    updateCount(true);
                    nextQuestionAfterDelay(correctDelay, doneButton);
                } else {
                    showAnswerFeedback('Not quite. Try again, or skip.', 'fail', '✕');
                    updateCount(false);
                    answerSubmitLocked = false;
                    if (doneButton) {
                        doneButton.disabled = false;
                    }
                    // Keep focus on answer input for retry
                    focusAnswerInput();
                    if (!answerInput.disabled) {
                        answerInput.select();
                    }
                }
            },

            changeNumberRange: function () {
                // Stop timed mode if running
                if (isTimedMode) {
                    global.OceanOfMaya.MathGame.toggleTimedMode();
                }
                
                const minNumberInput = document.getElementById("minNumber");
                const maxNumberInput = document.getElementById("maxNumber");
                const rangeMessage = document.getElementById("rangeMessage");
                const rangeMin = Constants.NUMBER_RANGE_MIN || 1;
                const rangeMax = Constants.NUMBER_RANGE_MAX || 999;
                const defaultMin = Constants.DEFAULT_MIN_NUMBER || 1;
                const defaultMax = Constants.DEFAULT_MAX_NUMBER || 20;

                if (!minNumberInput || !maxNumberInput) {
                    console.error('Min or max number input element not found');
                    return;
                }

                const parsedMin = Number.parseInt(minNumberInput.value, 10);
                const parsedMax = Number.parseInt(maxNumberInput.value, 10);
                const nextMin = Number.isNaN(parsedMin) ? defaultMin : Math.min(rangeMax, Math.max(rangeMin, parsedMin));
                const nextMax = Number.isNaN(parsedMax) ? defaultMax : Math.min(rangeMax, Math.max(rangeMin, parsedMax));

                if (nextMin >= nextMax) {
                    if (rangeMessage) {
                        rangeMessage.classList.remove("success");
                        rangeMessage.classList.add("fail");
                        rangeMessage.textContent = "Min must be less than max.";
                    }
                    return false;
                }

                minNumber = nextMin;
                maxNumber = nextMax;
                minNumberInput.value = minNumber.toString();
                maxNumberInput.value = maxNumber.toString();
                global.OceanOfMaya.MathGame.updateRangeSummary();

                if (rangeMessage) {
                    rangeMessage.classList.remove("fail");
                    rangeMessage.classList.add("success");
                    rangeMessage.textContent = "";
                }
                
                // Reset question history when the number range changes
                questionHistory = [];
                
                if (global.OceanOfMaya.VisualThemes && global.OceanOfMaya.VisualThemes.Manager) {
                    global.OceanOfMaya.VisualThemes.Manager.handleFactorChange();
                }
                global.OceanOfMaya.MathGame.generateNewNumbers();
                return true;
            },

            updateRangeSummary: function () {
                const minNumberDisplay = document.getElementById("minNumberDisplay");
                const maxNumberDisplay = document.getElementById("maxNumberDisplay");
                if (minNumberDisplay) {
                    minNumberDisplay.textContent = minNumber.toString();
                }
                if (maxNumberDisplay) {
                    maxNumberDisplay.textContent = maxNumber.toString();
                }
            },

            syncNumberRangeInputs: function () {
                const minNumberInput = document.getElementById("minNumber");
                const maxNumberInput = document.getElementById("maxNumber");
                const rangeMessage = document.getElementById("rangeMessage");
                if (minNumberInput) {
                    minNumberInput.value = minNumber.toString();
                }
                if (maxNumberInput) {
                    maxNumberInput.value = maxNumber.toString();
                }
                if (rangeMessage) {
                    rangeMessage.classList.remove("fail");
                    rangeMessage.classList.remove("success");
                    rangeMessage.textContent = "";
                }
                global.OceanOfMaya.MathGame.updateRangeSummary();
            },

            refreshCount: function () {
                const countCorrectElement = document.getElementById("countCorrect");
                const countWrongElement = document.getElementById("countWrong");
                const countSkipElement = document.getElementById("countSkip");
                
                if (countCorrectElement) countCorrectElement.innerHTML = numberCorrect;
                if (countWrongElement) countWrongElement.innerHTML = numberWrong;
                if (countSkipElement) countSkipElement.innerHTML = numberSkip;
            },

            getCounts: function() {
                return {
                    correct: numberCorrect,
                    wrong: numberWrong,
                    skip: numberSkip
                };
            },

            skipQuestion: function () {
                if (!playControlsEnabled || !hasSelectedTheme()) {
                    updatePlayControlsEnabled();
                    return;
                }
                numberSkip++;
                // Track for timed session
                if (global.OceanOfMaya.MathGame.isTimedModeActive()) {
                    timedSessionSkip++;
                }
                if (global.OceanOfMaya.VisualThemes && global.OceanOfMaya.VisualThemes.Manager) {
                    global.OceanOfMaya.VisualThemes.Manager.handleSkip();
                }
                global.OceanOfMaya.MathGame.clearAnswer();
                global.OceanOfMaya.MathGame.generateNewNumbers();
                global.OceanOfMaya.MathGame.refreshCount();
            },

            resetCounts: function () {
                // Stop timed mode if running
                if (isTimedMode) {
                    global.OceanOfMaya.MathGame.toggleTimedMode();
                }
                
                numberCorrect = 0;
                numberWrong = 0;
                numberSkip = 0;
                // Reset question history when counts are reset
                questionHistory = [];
                if (global.OceanOfMaya.VisualThemes && global.OceanOfMaya.VisualThemes.Manager) {
                    global.OceanOfMaya.VisualThemes.Manager.handleFactorChange();
                }
                global.OceanOfMaya.MathGame.refreshCount();
            },

            changeVisualTheme: function () {
                const themeSelect = document.getElementById('visualThemeSelect');
                if (themeSelect && global.OceanOfMaya.VisualThemes && global.OceanOfMaya.VisualThemes.Manager) {
                    const selectedTheme = themeSelect.value;
                    // Only initialize if a theme is actually selected (not empty placeholder)
                    if (selectedTheme) {
                        global.OceanOfMaya.VisualThemes.Manager.initialize(selectedTheme);
                        // If in sample mode, reset and create new sample element
                        if (global.OceanOfMaya.VisualThemes.Manager.sampleMode) {
                            global.OceanOfMaya.VisualThemes.Manager.sampleReset();
                        } else {
                            global.OceanOfMaya.VisualThemes.Manager.updateHint();
                        }
                    }
                }
                updatePlayControlsEnabled();
                if (playControlsEnabled) {
                    focusAnswerInput();
                }
            },

            setPlayControlsEnabled: function () {
                updatePlayControlsEnabled();
            },

            appendAnswerDigit: function (digit) {
                const answerInput = document.getElementById('answer');
                const maxDigits = Constants.ANSWER_MAX_DIGITS || 10;
                const digitValue = String(digit);

                if (!playControlsEnabled || !hasSelectedTheme()) {
                    updatePlayControlsEnabled();
                    return;
                }
                if (!answerInput || answerInput.disabled) {
                    return;
                }
                if (!/^\d$/.test(digitValue)) {
                    return;
                }

                const currentValue = answerInput.value || '';
                const isFullySelected = answerInput.selectionStart === 0 &&
                    answerInput.selectionEnd === currentValue.length &&
                    currentValue.length > 0;
                const nextValue = isFullySelected ? digitValue : currentValue + digitValue;

                if (nextValue.length > maxDigits) {
                    return;
                }

                answerInput.value = nextValue;
                global.OceanOfMaya.MathGame.clearRetryFeedback();
            },

            backspaceAnswer: function () {
                const answerInput = document.getElementById('answer');

                if (!playControlsEnabled || !hasSelectedTheme()) {
                    updatePlayControlsEnabled();
                    return;
                }
                if (!answerInput || answerInput.disabled) {
                    return;
                }

                const currentValue = answerInput.value || '';
                answerInput.value = currentValue.slice(0, -1);
                global.OceanOfMaya.MathGame.clearRetryFeedback();
            },

            clearAnswer: function () {
                const answerInput = document.getElementById("answer");
                
                if (answerInput) answerInput.value = "";
                syncIdleAnswerPrompt();
            },

            clearRetryFeedback: function () {
                const answerMessage = document.getElementById("answerMessage");
                if (!answerMessage) {
                    return;
                }
                if (answerMessage.classList.contains("success")) {
                    return;
                }
                syncIdleAnswerPrompt();
            },

            toggleTimedMode: function() {
                // Check if we're in sample mode - timed mode doesn't make sense there
                const sampleButton = document.getElementById('sampleModeButton');
                const isSampleMode = sampleButton && sampleButton.classList.contains('active');
                
                if (isSampleMode) {
                    // Don't allow enabling timed mode in sample mode
                    return;
                }
                
                isTimedMode = !isTimedMode;
                const timerContainer = document.getElementById('timerContainer');
                const timerDisplay = document.getElementById('timerDisplay');
                const timedButton = document.getElementById('timedModeButton');
                
                if (timedButton) {
                    timedButton.setAttribute('aria-pressed', isTimedMode ? 'true' : 'false');
                    timedButton.setAttribute('aria-label', isTimedMode ? 'Stop timed mode' : 'Start timed mode');
                    timedButton.title = isTimedMode ? 'Stop timed mode' : 'Start timed mode';
                    if (isTimedMode) {
                        timedButton.classList.add('active');
                        timedButton.classList.remove('inactive');
                        
                        // Start timer immediately when timed mode is enabled
                        if (!timerContainer || !timerDisplay) {
                            return;
                        }
                        
                        timeRemaining = (Constants.TIMED_MODE_MINUTES || 5) * 60;
                        
                        // Reset timed session stats
                        timedSessionCorrect = 0;
                        timedSessionWrong = 0;
                        timedSessionSkip = 0;
                        
                        // Show timer and update UI
                        timerContainer.classList.remove('hidden');
                        updateTimerDisplay();
                        
                        timerPaused = false;
                        startTimerInterval();
                    } else {
                        timedButton.classList.remove('active');
                        timedButton.classList.add('inactive');
                        
                        // Stop timer if running and reset all timed mode state
                        if (timerInterval) {
                            clearInterval(timerInterval);
                            timerInterval = null;
                        }
                        timerPaused = false;
                        
                        // Reset all timed mode variables
                        timeRemaining = 0;
                        timedSessionCorrect = 0;
                        timedSessionWrong = 0;
                        timedSessionSkip = 0;
                        
                        // Hide timer container
                        if (timerContainer) {
                            timerContainer.classList.add('hidden');
                        }
                    }
                }
            },


            stopTimer: function() {
                if (timerInterval) {
                    clearInterval(timerInterval);
                    timerInterval = null;
                }
                timerPaused = false;
                
                const timerContainer = document.getElementById('timerContainer');
                
                if (timerContainer) {
                    timerContainer.classList.add('hidden');
                }
                
                timeRemaining = 0;
            },

            pauseTimer: function() {
                if (!isTimedMode || timerPaused || !timerInterval) {
                    return;
                }
                clearInterval(timerInterval);
                timerInterval = null;
                timerPaused = true;
            },

            resumeTimer: function() {
                if (!isTimedMode || !timerPaused) {
                    return;
                }
                timerPaused = false;
                if (timeRemaining <= 0) {
                    global.OceanOfMaya.MathGame.stopTimer();
                    showTimedResults();
                    return;
                }
                startTimerInterval();
            },

            isTimedModeActive: function() {
                return isTimedMode && timerInterval !== null;
            }
        };

        function updateOperationUI() {
            // Update operation symbol (will be updated per question in mixed mode)
            if (currentOperation === 'mixed') {
                // In mixed mode, symbol will be updated when question is generated
                const symbolElement = document.getElementById("operationSymbol");
                if (symbolElement) {
                    symbolElement.innerHTML = '&nbsp;' + operationSymbols['mixed'] + '&nbsp;';
                }
            } else {
                updateOperationSymbol(currentOperation);
            }

            // Update active button state
            const operations = ['add', 'subtract', 'multiply', 'divide', 'mixed'];
            operations.forEach(function(op) {
                const btn = document.getElementById('op-' + op);
                if (btn) {
                    if (op === currentOperation) {
                        btn.classList.add('active');
                        btn.setAttribute('aria-pressed', 'true');
                    } else {
                        btn.classList.remove('active');
                        btn.setAttribute('aria-pressed', 'false');
                    }
                }
            });
        }

        function syncIdleAnswerPrompt() {
            const answerInput = document.getElementById("answer");
            const rawAnswer = answerInput ? (answerInput.value || "").trim() : "";
            if (rawAnswer === "") {
                showAnswerFeedback("Enter an answer", "incomplete");
                return;
            }
            showAnswerFeedback("Press ✓ to submit", "incomplete");
        }

        function showAnswerFeedback(message, kind, icon) {
            const answerMessageElement = document.getElementById("answerMessage");
            if (!answerMessageElement) {
                return;
            }

            answerMessageElement.classList.remove("success", "fail", "muted");
            if (kind === "success") {
                answerMessageElement.classList.add("success");
            } else if (kind === "fail") {
                answerMessageElement.classList.add("fail");
            } else {
                answerMessageElement.classList.add("muted");
            }

            answerMessageElement.textContent = "";
            if (icon) {
                const iconElement = document.createElement("span");
                iconElement.className = "answer-message-icon";
                iconElement.setAttribute("aria-hidden", "true");
                iconElement.textContent = icon;
                answerMessageElement.appendChild(iconElement);
            }
            answerMessageElement.appendChild(document.createTextNode(message));
        }

        function updateCount(isSuccess) {
            if (isSuccess) {
                numberCorrect++;
                // Track for timed session
                if (global.OceanOfMaya.MathGame.isTimedModeActive()) {
                    timedSessionCorrect++;
                }
                global.OceanOfMaya.MathGame.refreshCount();
                if (global.OceanOfMaya.VisualThemes && global.OceanOfMaya.VisualThemes.Manager) {
                    global.OceanOfMaya.VisualThemes.Manager.handleCorrectAnswer();
                }
            } else {
                numberWrong++;
                // Track for timed session
                if (global.OceanOfMaya.MathGame.isTimedModeActive()) {
                    timedSessionWrong++;
                }
                global.OceanOfMaya.MathGame.refreshCount();
                if (global.OceanOfMaya.VisualThemes && global.OceanOfMaya.VisualThemes.Manager) {
                    global.OceanOfMaya.VisualThemes.Manager.handleWrongAnswer();
                }
            }
        }

        function nextQuestionAfterDelay(delay, doneButton) {
            const defaultDelay = Constants.DEFAULT_NEXT_QUESTION_DELAY || 3000;
            const actualDelay = (delay === null || delay === undefined) ? defaultDelay : delay;

            setTimeout(function () { 
                global.OceanOfMaya.MathGame.clearAnswer(); 
                global.OceanOfMaya.MathGame.generateNewNumbers(); 
                answerSubmitLocked = false;
                if (doneButton && playControlsEnabled) {
                    doneButton.disabled = false;
                }
            }, actualDelay);
        }

        function startTimerInterval() {
            if (timerInterval) {
                clearInterval(timerInterval);
            }
            timerInterval = setInterval(function() {
                timeRemaining--;
                updateTimerDisplay();

                if (timeRemaining <= 0) {
                    isTimedMode = false;
                    const timedButton = document.getElementById('timedModeButton');
                    if (timedButton) {
                        timedButton.classList.remove('active');
                        timedButton.classList.add('inactive');
                        timedButton.setAttribute('aria-pressed', 'false');
                        timedButton.setAttribute('aria-label', 'Start timed mode');
                        timedButton.title = 'Start timed mode';
                    }
                    global.OceanOfMaya.MathGame.stopTimer();
                    showTimedResults();
                }
            }, 1000);
        }

        function updateTimerDisplay() {
            const timerDisplay = document.getElementById('timerDisplay');
            if (!timerDisplay) return;
            
            const minutes = Math.floor(timeRemaining / 60);
            const seconds = timeRemaining % 60;
            timerDisplay.textContent = minutes + ':' + (seconds < 10 ? '0' : '') + seconds;
        }

        function showTimedResults() {
            const answerMessage = document.getElementById('answerMessage');
            if (!answerMessage) return;
            
            const total = timedSessionCorrect + timedSessionWrong + timedSessionSkip;
            const message = 'Time\'s up! You got ' + timedSessionCorrect + ' correct out of ' + total + ' questions.';
            
            showAnswerFeedback(message, 'success');
            
            // Announce to screen readers
            const liveRegion = document.getElementById('ariaLiveRegion');
            if (liveRegion) {
                liveRegion.textContent = message;
            }
        }
    })();
})(typeof window !== 'undefined' ? window : this); 