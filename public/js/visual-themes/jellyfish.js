// Jellyfish Theme Implementation
// Extends BaseTheme with Jellyfish-specific behavior
(function(global) {
    'use strict';

    // Track active jellyfish birth animations to suppress scrollbars during multi-element spawning
    let activeBirthAnimations = 0;
    
    const suppressScrollbars = function() {
        activeBirthAnimations++;
        document.body.classList.add('suppress-scrollbars');
    };
    
    const releaseScrollbars = function() {
        activeBirthAnimations--;
        if (activeBirthAnimations <= 0) {
            activeBirthAnimations = 0;
            document.body.classList.remove('suppress-scrollbars');
        }
    };

    // Create namespace structure
    if (!global.OceanOfMaya) {
        global.OceanOfMaya = {};
    }
    if (!global.OceanOfMaya.VisualThemes) {
        global.OceanOfMaya.VisualThemes = {};
    }

    // Jellyfish Theme Implementation
    const Jellyfish = function() {
        if (!global.OceanOfMaya.VisualThemes.BaseTheme) {
            console.error('BaseTheme must be loaded before Jellyfish');
            return;
        }
        global.OceanOfMaya.VisualThemes.BaseTheme.call(this);

        // Override createShapeSet to create jellyfish instead of default shapes
        // Uses primaryElement and secondaryElements naming for base theme compatibility
        const originalCreateShapeSet = this.createShapeSet;
        
        this.createShapeSet = function(birthCount) {
            const container = document.body;
            const Constants = global.OceanOfMaya.Constants || {};
            const bellSizeMin = Constants.JELLYFISH_BELL_SIZE_MIN || 25;
            const bellSizeMax = Constants.JELLYFISH_BELL_SIZE_MAX || 45;
            const bellSize = bellSizeMin + Math.random() * (bellSizeMax - bellSizeMin);
            const numTentacles = Math.max(2, 4 + Math.floor(Math.random() * 5)); // Minimum 2, typically 4-8 tentacles

            // Create jellyfish bell (umbrella body) - stored as primaryElement
            const bell = document.createElement('div');
            bell.className = 'jellyfish-bell';
            const bellWidth = bellSize * 1.2; // Slightly wider than tall
            const bellHeight = bellSize * 0.7; // More dome-like (less flat)
            bell.style.width = bellWidth + 'px';
            bell.style.height = bellHeight + 'px';
            bell.style.position = 'absolute';
            const baseBoundaryPadding = Constants.VISUAL_ELEMENT_BOUNDARY_PADDING || 20;
            const themePaddingMap = Constants.VISUAL_ELEMENT_BOUNDARY_PADDING_BY_THEME || {};
            const minViewportWidth = Constants.VISUAL_ELEMENT_MIN_VIEWPORT_WIDTH_FOR_FULL_PADDING || 768;
            let themeExtraPadding = themePaddingMap['jellyfish'] || 0;
            
            // On smaller viewports, reduce theme-specific padding proportionally
            if (themeExtraPadding > 0 && window.innerWidth < minViewportWidth) {
                const scaleFactor = Math.max(0.2, window.innerWidth / minViewportWidth);
                themeExtraPadding = Math.floor(themeExtraPadding * scaleFactor);
            }
            
            const boundaryPadding = baseBoundaryPadding + themeExtraPadding;
            const adjustedWidth = Math.max(0, window.innerWidth - boundaryPadding * 2);
            const adjustedHeight = Math.max(0, window.innerHeight - boundaryPadding * 2);
            // Account for tentacles extending below the bell
            const maxTentacleLength = Constants.JELLYFISH_TENTACLE_LENGTH_MAX || 115;
            const bellTotalHeight = bellHeight + maxTentacleLength;
            // Account for birth animation translateY - add extra padding to prevent scrollbars during birth
            // Reduced from 20px to 10px to minimize overshoot during birth animation
            const birthAnimationOffset = 10;
            const effectiveTotalHeight = bellTotalHeight + birthAnimationOffset;
            bell.style.left = (boundaryPadding + Math.random() * Math.max(0, adjustedWidth - bellWidth)) + 'px';
            bell.style.top = (boundaryPadding + Math.random() * Math.max(0, adjustedHeight - effectiveTotalHeight)) + 'px';
            // New shapes always start in grayscale
            bell.style.filter = 'blur(0.5px) grayscale(100%)';
            bell.style.opacity = '0';
            bell.style.transform = 'scale(0) translateY(10px)';
            bell.style.transition = 'opacity 0.5s ease-out, transform 0.5s ease-out';
            
            // Add random animation delay to prevent synchronization
            const bellAnimationDelayMax = Constants.JELLYFISH_BELL_ANIMATION_DELAY_MAX || 8;
            const animationDelay = Math.random() * bellAnimationDelayMax;
            bell.style.animationDelay = `${animationDelay}s`;
            
            container.appendChild(bell);

            // Create tentacles (stored as secondaryElements)
            const tentacles = [];
            const tentacleLengths = [];
            const tentacleLengthMin = Constants.JELLYFISH_TENTACLE_LENGTH_MIN || 50;
            const tentacleLengthMax = Constants.JELLYFISH_TENTACLE_LENGTH_MAX || 115;
            for (let i = 0; i < numTentacles; i++) {
                const tentacle = document.createElement('div');
                tentacle.className = 'jellyfish-tentacle';
                tentacle.style.position = 'absolute';
                const tentacleLength = tentacleLengthMin + Math.random() * (tentacleLengthMax - tentacleLengthMin);
                tentacleLengths.push(tentacleLength);
                
                // Create unique wave pattern for each tentacle
                const waveAmplitude = 2 + Math.random() * 3; // 2-5px variation
                const waveFrequency = 0.3 + Math.random() * 0.4; // Frequency variation
                tentacle.setAttribute('data-wave-amp', waveAmplitude);
                tentacle.setAttribute('data-wave-freq', waveFrequency);
                tentacle.setAttribute('data-wave-offset', Math.random() * 100); // Random phase offset
                
                // Add random animation delay to prevent synchronization across all tentacles
                const tentacleAnimationDelayMax = Constants.JELLYFISH_TENTACLE_ANIMATION_DELAY_MAX || 5;
                const tentacleAnimationDelay = Math.random() * tentacleAnimationDelayMax;
                tentacle.style.animationDelay = `${tentacleAnimationDelay}s`;
                
                // Add random animation duration variation for natural movement (will be updated if pulse is active)
                const baseDuration = 5.0;
                const durationVariation = baseDuration - 0.5 + Math.random() * 1.0; // 4.5-5.5 seconds
                tentacle.style.animationDuration = `${durationVariation}s`;
                
                tentacle.style.width = '3px'; // Slightly thinner for realism
                tentacle.style.height = tentacleLength + 'px';
                // New tentacles always start in grayscale
                tentacle.style.filter = 'blur(0.4px) grayscale(100%)';
                tentacle.style.opacity = '0';
                tentacle.style.transition = 'opacity 0.3s';
                container.appendChild(tentacle);
                tentacles.push(tentacle);
            }

            // Initialize physics with graceful, floating movement
            // Store tentacle offset positions relative to bell
            const tentacleOffsets = [];
            const tentacleSpacing = bellWidth / (numTentacles + 1);
            for (let i = 0; i < numTentacles; i++) {
                const offsetX = (i + 1) * tentacleSpacing - (bellWidth / 2);
                tentacleOffsets.push(offsetX);
            }

            // Random rotation direction and speed for variety - graceful and calming
            const rotationDirection = Math.random() < 0.5 ? -1 : 1; // Random clockwise or counter-clockwise
            const rotationSpeedMin = Constants.JELLYFISH_ROTATION_SPEED_MIN || 0.1;
            const rotationSpeedMax = Constants.JELLYFISH_ROTATION_SPEED_MAX || 0.3;
            const rotationSpeed = (rotationSpeedMin + Math.random() * (rotationSpeedMax - rotationSpeedMin)) * rotationDirection;
            const initialRotation = (Math.random() - 0.5) * 30; // -15 to 15 degrees initial rotation
            
            const shapeSet = {
                primaryElement: bell,
                secondaryElements: tentacles,
                velocityX: (Math.random() - 0.5) * (Constants.JELLYFISH_VELOCITY_X_MULTIPLIER || 0.8),
                velocityY: (Math.random() - 0.5) * (Constants.JELLYFISH_VELOCITY_Y_MULTIPLIER || 0.6) - 0.15,
                angle: initialRotation, // Current rotation angle
                secondaryRadius: 0, // Not used for tentacles
                size: bellSize,
                birthCount: birthCount || 0,
                // Store jellyfish-specific data
                bellSize: bellSize,
                tentacleOffsets: tentacleOffsets,
                tentacleLengths: tentacleLengths,
                isJellyfish: true, // Flag to identify jellyfish in physics loop
                rotationSpeed: rotationSpeed // Rotation speed in degrees per frame
            };

            // Set up continuous tentacle positioning update using requestAnimationFrame
            let tentaclePositioningActive = false;
            const updateTentaclePositions = function() {
                if (!bell.parentNode) {
                    tentaclePositioningActive = false;
                    return;
                }
                
                // Use the same page coordinates as the bell. Viewport rectangles drift
                // when the page is scrolled, which leaves tentacles sitting on the bell.
                const bellLeft = Number.parseFloat(bell.style.left);
                const bellTop = Number.parseFloat(bell.style.top);
                const bellWidth = bell.offsetWidth;
                const bellHeight = bell.offsetHeight;
                if (!Number.isFinite(bellLeft) || !Number.isFinite(bellTop) || bellWidth === 0 || bellHeight === 0) {
                    if (tentaclePositioningActive) {
                        requestAnimationFrame(updateTentaclePositions);
                    }
                    return;
                }
                
                tentacles.forEach((tentacle, index) => {
                    if (tentacle.parentNode && tentacleOffsets[index] !== undefined) {
                        const offsetX = tentacleOffsets[index];
                        tentacle.style.left = (bellLeft + (bellWidth / 2) + offsetX - 1) + 'px';
                        tentacle.style.top = (bellTop + bellHeight) + 'px';
                    }
                });
                
                if (tentaclePositioningActive) {
                    requestAnimationFrame(updateTentaclePositions);
                }
            };

            // Animate in - suppress scrollbars during birth animation
            suppressScrollbars();
            
            requestAnimationFrame(() => {
                // Reset transform for proper animation
                bell.style.transform = 'scale(0) translateY(10px)';
                bell.style.opacity = '0';
                
                // Trigger reflow to ensure initial state is applied
                void bell.offsetWidth;
                
                // Animate bell in first
                bell.style.opacity = (Constants.JELLYFISH_BELL_OPACITY || 0.7).toString();
                bell.style.transform = 'scale(1) translateY(0)';
                
                // Start tentacle positioning after bell animation begins (wait for scale to be applied)
                setTimeout(() => {
                    tentaclePositioningActive = true;
                    updateTentaclePositions();
                    
                    // Show tentacles
                    tentacles.forEach((tentacle, index) => {
                        setTimeout(() => {
                            if (tentacle.parentNode) {
                                tentacle.style.opacity = (Constants.VISUAL_ELEMENT_OPACITY || 0.78).toString();
                            }
                        }, index * 40);
                    });
                    
                    // Release scrollbar suppression after birth animation completes
                    setTimeout(() => {
                        releaseScrollbars();
                    }, 250); // 500ms total transition - 250ms already elapsed
                }, 300); // Wait for bell scale animation to complete
            });

            return shapeSet;
        };

        // Override pulse method to add animation duration variation to tentacles
        const originalPulse = this.pulse;
        const self = this;
        this.pulse = function(count, currentCount, thresholdX) {
            // Call original pulse method first
            originalPulse.call(this, count, currentCount, thresholdX);
            
            // Add animation duration variation to tentacles that have pulse class
            const Constants = global.OceanOfMaya.Constants || {};
            const X = thresholdX || 5;
            const countParam = currentCount || 0;
            let pulsed = 0;
            
            for (let i = 0; i < self.shapeSets.length && pulsed < count; i++) {
                const set = self.shapeSets[i];
                const shapeAge = countParam - set.birthCount;
                // Only apply variation to shapes that have aged enough and have pulse
                if (shapeAge >= X && set.primaryElement.classList.contains('aurora-pulse')) {
                    // Add varied animation duration to each tentacle for natural movement
                    set.secondaryElements.forEach((tentacle) => {
                        if (tentacle.classList.contains('aurora-pulse')) {
                            // Vary duration between 4.5s and 5.5s for natural variation
                            const durationVariation = 4.5 + Math.random() * 1.0; // 4.5-5.5 seconds
                            tentacle.style.animationDuration = `${durationVariation}s`;
                        }
                    });
                    pulsed++;
                }
            }
        };

        // Scene: underwater, with ribbons of kelp flowing in the current, bubbles, plankton,
        // light rippling on the sea floor, and now and then a few fish passing
        this.startScene = function(container) {
            const self = this;
            const Constants = global.OceanOfMaya.Constants || {};
            const kelpSpacing = Constants.SCENE_KELP_SPACING || 30;
            const segments = Constants.SCENE_KELP_SEGMENTS || 6;
            const segmentLag = Constants.SCENE_KELP_SEGMENT_LAG_S || 0.5;
            const planktonSpacing = Constants.SCENE_PLANKTON_SPACING || 12;
            const bubbleSpacing = Constants.SCENE_KELP_BUBBLE_SPACING || 60;

            this.mountScene(container, 'jellyfish', function(svg, width, height) {
                const el = self.sceneEl;
                const rand = self.sceneRand;
                const scale = self.sceneScale(height);
                const uid = Math.random().toString(36).slice(2);
                const defs = el('defs', {}, svg);

                const gradient = function(name, stops) {
                    const id = 'jellyfishScene-' + name + '-' + uid;
                    const node = el('linearGradient', { id: id, x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
                    stops.forEach(function(stop) {
                        el('stop', { offset: stop[0], 'class': 'jellyfish-scene-' + stop[1] }, node);
                    });
                    return 'url(#' + id + ')';
                };
                const rayFill = gradient('ray', [['0%', 'ray-end'], ['35%', 'ray-top'], ['100%', 'ray-end']]);
                const floorFill = gradient('floor', [['0%', 'floor-top'], ['100%', 'floor-deep']]);

                // Soft shafts of light falling through the water
                const slant = height * 0.6;
                for (let x = width * rand(0.05, 0.25); x < width + slant; x += width * rand(0.16, 0.3)) {
                    const rayWidth = rand(18, 40) * scale;
                    const ray = el('path', {
                        'class': 'jellyfish-scene-ray',
                        d: [
                            'M', x.toFixed(1), 0,
                            'L', (x + rayWidth).toFixed(1), 0,
                            'L', (x + rayWidth * 2.2 - slant).toFixed(1), height,
                            'L', (x - rayWidth * 1.2 - slant).toFixed(1), height, 'Z'
                        ].join(' '),
                        fill: rayFill
                    }, svg);
                    ray.style.animationDuration = rand(6, 12).toFixed(2) + 's';
                    ray.style.animationDelay = (-rand(0, 12)).toFixed(2) + 's';
                }

                // Everything a passing current can lean: { node, x, flex }
                const movers = [];

                // A ribbon of kelp is a chain of joints. Each joint sways a little later than
                // the one below it, so the bend travels up the ribbon the way it does in water.
                const drawRibbon = function(x, length, baseWidth, layerName) {
                    const segmentLength = length / segments;
                    const duration = rand(5.5, 8.5).toFixed(2) + 's';
                    const start = -rand(segments * segmentLag, segments * segmentLag + 8);
                    const root = el('g', { transform: 'translate(' + x.toFixed(1) + ' ' + (height + 1) + ')' }, svg);
                    let host = el('g', { 'class': 'theme-scene-pivot jellyfish-scene-kelp-' + layerName }, root);
                    movers.push({ node: host, x: x, flex: layerName === 'front' ? 1 : 0.7 });
                    for (let s = 0; s < segments; s++) {
                        const lower = baseWidth * (1 - (s / segments) * 0.75) / 2;
                        const upper = (s === segments - 1) ? 0 : baseWidth * (1 - ((s + 1) / segments) * 0.75) / 2;
                        const joint = el('g', { 'class': 'jellyfish-scene-kelp-joint' }, host);
                        joint.style.animationDuration = duration;
                        joint.style.animationDelay = (start + s * segmentLag).toFixed(2) + 's';
                        el('path', {
                            'class': 'jellyfish-scene-kelp-blade',
                            d: [
                                'M', (-lower).toFixed(2), 0.4,
                                'L', (-upper).toFixed(2), (-segmentLength - 0.4).toFixed(1),
                                'L', upper.toFixed(2), (-segmentLength - 0.4).toFixed(1),
                                'L', lower.toFixed(2), 0.4, 'Z'
                            ].join(' ')
                        }, joint);
                        host = el('g', { transform: 'translate(0 ' + (-segmentLength).toFixed(1) + ')' }, joint);
                    }
                };

                // Ribbons grow in clumps of two or three
                const drawClump = function(x, reachMin, reachMax, layerName) {
                    const ribbons = 2 + Math.floor(Math.random() * 2);
                    for (let i = 0; i < ribbons; i++) {
                        drawRibbon(
                            x + (i - (ribbons - 1) / 2) * rand(2, 4) * scale,
                            height * rand(reachMin, reachMax),
                            rand(3.2, 5) * scale,
                            layerName
                        );
                    }
                };

                for (let x = rand(0, kelpSpacing * 0.8); x < width; x += kelpSpacing * rand(0.6, 1.2)) {
                    drawClump(x, 0.45, 0.8, 'back');
                }

                // Sea floor, with rocks and ripples of light
                const phase = rand(0, Math.PI * 2);
                const floorY = function(x) {
                    return height * 0.86 - height * 0.05 * Math.sin((x / width) * Math.PI * 3.4 + phase);
                };
                const floorPoints = ['M 0 ' + height];
                for (let x = 0; x <= width + 8; x += 8) {
                    floorPoints.push('L ' + x + ' ' + floorY(x).toFixed(1));
                }
                floorPoints.push('L ' + width + ' ' + height + ' Z');
                el('path', { d: floorPoints.join(' '), fill: floorFill }, svg);
                for (let x = rand(10, 40); x < width; x += rand(40, 90)) {
                    el('ellipse', {
                        'class': 'jellyfish-scene-rock',
                        cx: x.toFixed(1),
                        cy: (floorY(x) + 1).toFixed(1),
                        rx: (rand(4, 8) * scale).toFixed(1),
                        ry: (rand(2.4, 4.4) * scale).toFixed(1)
                    }, svg);
                }
                for (let x = rand(4, 20); x < width - 10; x += rand(14, 30)) {
                    const rippleWidth = rand(10, 22) * scale;
                    const y = floorY(x) + (height - floorY(x)) * rand(0.25, 0.8);
                    const ripple = el('path', {
                        'class': 'jellyfish-scene-caustic',
                        d: 'M ' + x.toFixed(1) + ' ' + y.toFixed(1) + ' q ' + (rippleWidth / 2).toFixed(1) + ' ' + (-1.8 * scale).toFixed(1) + ', ' + rippleWidth.toFixed(1) + ' 0'
                    }, svg);
                    ripple.style.animationDuration = rand(2.5, 6).toFixed(2) + 's';
                    ripple.style.animationDelay = (-rand(0, 6)).toFixed(2) + 's';
                }

                // Fish swim between the two layers of kelp
                const fishLayer = el('g', {}, svg);

                for (let x = rand(0.3, 1) * kelpSpacing; x < width; x += kelpSpacing * rand(1.1, 2)) {
                    drawClump(x, 0.62, 0.98, 'front');
                }

                // Bubbles rise from the sea floor, each time from somewhere new
                for (let x = rand(0.2, 0.8) * bubbleSpacing; x < width; x += bubbleSpacing * rand(0.6, 1.4)) {
                    const host = el('g', {}, svg);
                    const bubble = el('circle', { 'class': 'jellyfish-scene-bubble' }, host);
                    const release = function() {
                        const bubbleX = rand(4, width - 4);
                        host.setAttribute('transform', 'translate(' + bubbleX.toFixed(1) + ' ' + floorY(bubbleX).toFixed(1) + ')');
                        bubble.setAttribute('r', (rand(1, 2.4) * scale).toFixed(2));
                        bubble.style.setProperty('--bubble-sway', rand(-5, 5).toFixed(1) + 'px');
                    };
                    release();
                    bubble.style.animationDuration = rand(4, 8).toFixed(2) + 's';
                    bubble.style.animationDelay = (-rand(0, 8)).toFixed(2) + 's';
                    bubble.addEventListener('animationiteration', release);
                }

                // Plankton drifting and glimmering
                const specks = Math.round(width / planktonSpacing);
                for (let i = 0; i < specks; i++) {
                    const host = el('g', {
                        transform: 'translate(' + rand(0, width).toFixed(1) + ' ' + rand(2, height * 0.88).toFixed(1) + ')'
                    }, svg);
                    const speck = el('circle', { 'class': 'jellyfish-scene-plankton', r: (rand(0.7, 1.5) * scale).toFixed(2) }, host);
                    speck.style.animationDuration = rand(7, 14).toFixed(2) + 's';
                    speck.style.animationDelay = (-rand(0, 14)).toFixed(2) + 's';
                    // Each time a speck dims, it moves on to somewhere new
                    speck.addEventListener('animationiteration', function() {
                        host.setAttribute('transform', 'translate(' + rand(0, width).toFixed(1) + ' ' + rand(2, height * 0.88).toFixed(1) + ')');
                    });
                }

                // Currents pass through at random, from either side, leaning the kelp as they go
                self.sceneSweepLoop(movers, width, {
                    strengthMin: 5, strengthMax: 15,
                    speedMin: 0.07, speedMax: 0.2,
                    durationMin: 3000, durationMax: 5600,
                    reverseChance: 0.5
                });

                // Now and then a few small fish cross, at their own depth, speed, and direction
                const sendFish = function() {
                    const direction = Math.random() < 0.5 ? 1 : -1;
                    const depth = height * rand(0.15, 0.6);
                    const duration = rand(7000, 14000);
                    const school = 1 + Math.floor(Math.random() * 5);
                    const margin = 40 * scale;
                    let longest = 0;
                    for (let i = 0; i < school; i++) {
                        const size = rand(0.7, 1.2) * scale;
                        const startX = direction > 0 ? -margin : width + margin;
                        const host = el('g', {
                            transform: 'translate(' + (startX - direction * rand(0, 26) * scale).toFixed(1) + ' ' + (depth + rand(-5, 5) * scale).toFixed(1) + ')'
                        }, fishLayer);
                        const swimmer = el('g', {}, host);
                        el('path', {
                            'class': 'jellyfish-scene-fish',
                            d: 'M 0 0 L -3 -2 L -3 2 Z M -1 0 Q 3.5 -2.6, 8 0 Q 3.5 2.6, -1 0 Z',
                            transform: 'scale(' + (direction * size).toFixed(2) + ' ' + size.toFixed(2) + ')'
                        }, swimmer);
                        const travel = direction * (width + margin * 2 + 30 * scale);
                        const bob = rand(1.5, 4) * scale;
                        const swimMs = duration * rand(0.92, 1.08);
                        longest = Math.max(longest, swimMs);
                        const swim = self.sceneAnimate(swimmer, [
                            { transform: 'translate(0px, 0px)' },
                            { transform: 'translate(' + (travel * 0.33).toFixed(1) + 'px, ' + (-bob).toFixed(1) + 'px)' },
                            { transform: 'translate(' + (travel * 0.66).toFixed(1) + 'px, ' + bob.toFixed(1) + 'px)' },
                            { transform: 'translate(' + travel.toFixed(1) + 'px, 0px)' }
                        ], { duration: swimMs, fill: 'forwards' });
                        if (swim) {
                            swim.onfinish = function() {
                                host.remove();
                            };
                        }
                    }
                    self.sceneAfter(longest + self.scenePause() * 2, sendFish);
                };
                self.sceneAfter(self.scenePause(), sendFish);
            });
        };
    };
    
    Jellyfish.prototype = Object.create(global.OceanOfMaya.VisualThemes.BaseTheme.prototype);
    Jellyfish.prototype.constructor = Jellyfish;


    // Export
    global.OceanOfMaya.VisualThemes.Jellyfish = Jellyfish;

})(typeof window !== 'undefined' ? window : this);

