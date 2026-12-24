# Game Features

The Math Game provides an interactive math practice experience with engaging visual feedback and intelligent question generation.

## Question Generation

### Operations

The game supports four mathematical operations:

- **Addition** (`+`): Two numbers from minNumber to maxNumber
- **Subtraction** (`−`): number1 from minNumber to maxNumber, number2 from minNumber to number1 (ensures non-negative results)
- **Multiplication** (`×`): Two numbers from minNumber to maxNumber
- **Division** (`÷`): Ensures whole number results by generating number2 (divisor) from minNumber to maxNumber, then generating a multiplier from minNumber to maxNumber, and setting number1 (dividend) = number2 × multiplier. This ensures the result is always a whole number. Note: number1 can be up to maxNumber², but number2 (the divisor) stays within the selected range.

### Duplicate Question Prevention

The game includes intelligent duplicate question prevention to ensure variety and engagement:

- **History Tracking**: Maintains a sliding window of recently asked questions
- **Dynamic History Size**: Automatically calculates history size based on:
  - Number range (minNumber to maxNumber)
  - Current operation type
  - Total possible questions for that operation
- **Smart Sizing**: Uses 75% of possible questions for history (with bounds: minimum 5, maximum 100)
  - Ensures a 25% buffer so a new question can always be found
  - Prevents excessive memory usage for large number ranges

#### History Size Calculation

The history size is calculated differently for each operation:

- **Addition/Multiplication/Division**: `rangeSize²` possible questions, where `rangeSize = maxNumber - minNumber + 1`
  - Example: With minNumber=1 and maxNumber=20, there are 400 possible questions, history size = 300
- **Subtraction**: `rangeSize × (rangeSize + 1) / 2` possible questions (triangular number)
  - Example: With minNumber=1 and maxNumber=20, there are 210 possible questions, history size = 157

#### Question Normalization

- **Commutative Operations** (Addition, Multiplication): Questions are normalized so `3+5` and `5+3` are treated as the same question
- **Non-Commutative Operations** (Subtraction, Division): Order matters, so `10-3` and `3-10` are different questions

#### History Reset

Question history is automatically reset when:

- Operation type changes
- Number range (minNumber or maxNumber) changes
- Counts are reset

## Answer Validation

- **Theme Required**: Answer, Skip, and the Keypad stay disabled until a visual theme is selected
- **Keypad Input**: The keypad in the Answer fieldset provides number keys and backspace for entering answers, especially on mobile
- **Floating-Point Tolerance**: Uses `ANSWER_TOLERANCE` (0.0001) to handle floating-point precision issues, especially important for division operations
- **Real-time Feedback**: The reserved answer line shows “Enter an answer” while the box is empty, and “Press ✓ to submit” after digits are typed. Correct shows “Correct” for 2 seconds. A wrong answer shows “Not quite. Try again, or skip.” and clears the previous input so the player can retry or skip. An empty submit does not count as wrong. Feedback stays in that reserved space so the layout stays still
- **Skip Functionality**: Allows users to skip questions they don't know. Skip and wrong answers each remove one visual element. After 5 combined wrong or skipped answers, all visual elements disappear. A correct answer resets that combined count. The scoreboard keeps the session totals

## Score Tracking

- **Correct Answers**: Tracked separately from wrong/skip counts
- **Wrong Answers**: Counted independently
- **Skipped Questions**: Tracked separately
- **Visual Feedback**: Counts are displayed prominently and trigger visual theme effects
- **Reset**: The outlined eraser under the clock on the right of Score clears the correct, wrong, and skipped counts
- **Timed Mode**: In Game, the outlined clock on the right of Score starts a 5-minute session and shows Time with the counts while the timer runs

## Configuration

- **Number Range**: The Question fieldset shows the active Min and Max at the top right, next to a pencil icon. The icon opens Min / Max Number under Question. Min must be less than max.
- **Operation Selection**: Switch between addition, subtraction, multiplication, division, and mixed operations from the outlined icons on the left of Question
- **Visual Themes**: Choose a visual theme from the Theme fieldset under Mode before playing (Jellyfish, Firefly, Pearl, Mushroom, Maple). Each theme shows a scene along the bottom of the Question fieldset. Floating theme elements are size-capped and slightly transparent so questions stay easier to read
- **Layout**: Mode holds the Game / Preview choice and the outlined help icon on the right. How to Play opens inside Mode. Theme sits under it with the music toggle next to the dropdown, then Effects and Score side by side, then Question and Answer with the keypad. Score holds the outlined timed clock on the right, with the eraser Reset stacked under it. Question holds the outlined operation icons on the left and Min / Max with a pencil icon on the right. A small Math Game heading sits above Mode, and the footer shows the version
- **Preview**: Test visual themes without playing the game; switching modes keeps the current score and pauses/resumes an active timed session. The Theme fieldset stays under Mode. Effects, Score, and the Game Question fieldset are hidden in Preview. Preview includes a Question fieldset to preview the theme scene. The timer is hidden in Preview
