// Pearl Theme Implementation
// Extends BaseTheme with Pearl-specific behavior
(function(global) {
    'use strict';

    // Create namespace structure
    if (!global.OceanOfMaya) {
        global.OceanOfMaya = {};
    }
    if (!global.OceanOfMaya.VisualThemes) {
        global.OceanOfMaya.VisualThemes = {};
    }

    // Pearl Theme Implementation
    const Pearl = function() {
        if (!global.OceanOfMaya.VisualThemes.BaseTheme) {
            console.error('BaseTheme must be loaded before Pearl');
            return;
        }
        global.OceanOfMaya.VisualThemes.BaseTheme.call(this);

        // Override createShapeSet to create pearls instead of default shapes
        this.createShapeSet = function(birthCount) {
            const container = document.body;
            const Constants = global.OceanOfMaya.Constants || {};
            const pearlSizeMin = Constants.PEARL_SIZE_MIN || 25;
            const pearlSizeMax = Constants.PEARL_SIZE_MAX || 50;
            const pearlSize = pearlSizeMin + Math.random() * (pearlSizeMax - pearlSizeMin);
            const pearlTypes = ['solid', 'swirl', 'catseye'];
            const pearlType = pearlTypes[Math.floor(Math.random() * pearlTypes.length)];

            // Create pearl
            const pearl = document.createElement('div');
            pearl.className = 'pearl pearl-' + pearlType;
            pearl.style.width = pearlSize + 'px';
            pearl.style.height = pearlSize + 'px';
            pearl.style.position = 'absolute';
            const baseBoundaryPadding = Constants.VISUAL_ELEMENT_BOUNDARY_PADDING || 20;
            const themePaddingMap = Constants.VISUAL_ELEMENT_BOUNDARY_PADDING_BY_THEME || {};
            const themeExtraPadding = themePaddingMap['pearl'] || 0;
            const boundaryPadding = baseBoundaryPadding + themeExtraPadding;
            const adjustedWidth = Math.max(0, window.innerWidth - boundaryPadding * 2);
            const adjustedHeight = Math.max(0, window.innerHeight - boundaryPadding * 2);
            pearl.style.left = (boundaryPadding + Math.random() * Math.max(0, adjustedWidth - pearlSize)) + 'px';
            pearl.style.top = (boundaryPadding + Math.random() * Math.max(0, adjustedHeight - pearlSize)) + 'px';
            // New shapes always start in grayscale
            pearl.style.filter = 'blur(0.2px) grayscale(100%)';
            pearl.style.opacity = '0';
            pearl.style.transform = 'scale(0) rotate(0deg)';
            pearl.style.transition = 'opacity 0.5s ease-out, transform 0.5s ease-out';
            
            // Random initial rotation for rolling effect
            const initialRotation = Math.random() * 360;
            pearl.style.transform = `scale(0) rotate(${initialRotation}deg)`;
            
            // Add random animation delay to prevent synchronization (if any CSS animations are used)
            // Note: We removed pearl-roll animation, but keeping this for any future animations
            const pearlAnimationDelayMax = Constants.PEARL_ANIMATION_DELAY_MAX || 8;
            const animationDelay = Math.random() * pearlAnimationDelayMax;
            pearl.style.animationDelay = `${animationDelay}s`;
            
            container.appendChild(pearl);

            // Pearls don't have secondary elements, but base theme expects an array
            const sparkles = [];

            // Random rotation direction and speed for variety - graceful and calming
            const rotationDirection = Math.random() < 0.5 ? -1 : 1; // Random clockwise or counter-clockwise
            const rotationSpeedMin = Constants.PEARL_ROTATION_SPEED_MIN || 0.4;
            const rotationSpeedMax = Constants.PEARL_ROTATION_SPEED_MAX || 1.2;
            const rotationSpeed = (rotationSpeedMin + Math.random() * (rotationSpeedMax - rotationSpeedMin)) * rotationDirection;

            // Initialize physics with rolling/bouncing motion
            const pearlVelocityMultiplier = Constants.PEARL_VELOCITY_MULTIPLIER || 1.6;
            const shapeSet = {
                primaryElement: pearl,
                secondaryElements: sparkles, // Empty array for pearls
                velocityX: (Math.random() - 0.5) * pearlVelocityMultiplier,
                velocityY: (Math.random() - 0.5) * pearlVelocityMultiplier,
                angle: initialRotation, // Current rotation angle
                secondaryRadius: 0, // Not used
                size: pearlSize,
                birthCount: birthCount || 0,
                isPearl: true, // Flag to identify pearl
                pearlType: pearlType,
                rotationSpeed: rotationSpeed // Rolling rotation speed in degrees per frame
            };

            // Animate in
            requestAnimationFrame(() => {
                void pearl.offsetWidth; // Trigger reflow
                pearl.style.opacity = (Constants.VISUAL_ELEMENT_OPACITY || 0.78).toString();
                pearl.style.transform = `scale(1) rotate(${initialRotation}deg)`;
            });

            return shapeSet;
        };

        // Scene: a seabed with an oyster that slowly opens on a pearl, and rising bubbles
        this.startScene = function(container) {
            const self = this;
            const Constants = global.OceanOfMaya.Constants || {};
            const sandRatio = Constants.SCENE_SEABED_SAND_RATIO || 0.3;
            const shellRatio = Constants.SCENE_SEABED_SHELL_RATIO || 0.4;
            const shellPosition = Constants.SCENE_SEABED_SHELL_POSITION || 0.66;
            const bubbleSpacing = Constants.SCENE_SEABED_BUBBLE_SPACING || 46;

            this.mountScene(container, 'pearl', function(svg, width, height) {
                const el = self.sceneEl;
                const rand = self.sceneRand;
                const scale = self.sceneScale(height);
                const uid = Math.random().toString(36).slice(2);
                const defs = el('defs', {}, svg);

                const gradient = function(type, name, attrs, stops) {
                    const id = 'pearlScene-' + name + '-' + uid;
                    attrs.id = id;
                    const node = el(type, attrs, defs);
                    stops.forEach(function(stop) {
                        el('stop', { offset: stop[0], 'class': 'pearl-scene-' + stop[1] }, node);
                    });
                    return 'url(#' + id + ')';
                };
                const sandFill = gradient('linearGradient', 'sand', { x1: 0, y1: 0, x2: 0, y2: 1 },
                    [['0%', 'sand-top'], ['100%', 'sand-deep']]);
                const shellFill = gradient('linearGradient', 'shell', { x1: 0, y1: 0, x2: 0, y2: 1 },
                    [['0%', 'shell-light'], ['100%', 'shell-shade']]);
                const pearlFill = gradient('radialGradient', 'pearl', { cx: '35%', cy: '30%', r: '75%' },
                    [['0%', 'pearl-light'], ['55%', 'pearl-mid'], ['100%', 'pearl-shade']]);

                // Sand with low dunes
                const phase = rand(0, Math.PI * 2);
                const sandY = function(x) {
                    const t = x / width;
                    return height * (1 - sandRatio)
                        - height * 0.05 * Math.sin(t * Math.PI * 2.6 + phase)
                        - height * 0.022 * Math.sin(t * Math.PI * 7 + phase * 2);
                };
                const sandPoints = ['M 0 ' + height];
                for (let x = 0; x <= width + 6; x += 6) {
                    sandPoints.push('L ' + x + ' ' + sandY(x).toFixed(1));
                }
                sandPoints.push('L ' + width + ' ' + height + ' Z');
                el('path', { d: sandPoints.join(' '), fill: sandFill }, svg);

                // Ripple marks and pebbles on the sand
                for (let x = rand(6, 24); x < width - 16; x += rand(22, 44)) {
                    const rippleWidth = rand(12, 24) * scale;
                    const y = sandY(x) + (height - sandY(x)) * rand(0.3, 0.85);
                    el('path', {
                        'class': 'pearl-scene-ripple',
                        d: 'M ' + x.toFixed(1) + ' ' + y.toFixed(1) + ' q ' + (rippleWidth / 2).toFixed(1) + ' ' + (-2 * scale).toFixed(1) + ', ' + rippleWidth.toFixed(1) + ' 0'
                    }, svg);
                }
                for (let x = rand(10, 50); x < width; x += rand(48, 110)) {
                    el('ellipse', {
                        'class': 'pearl-scene-pebble',
                        cx: x.toFixed(1),
                        cy: (sandY(x) + 1.5 * scale).toFixed(1),
                        rx: (rand(2.4, 4.4) * scale).toFixed(1),
                        ry: (rand(1.4, 2.4) * scale).toFixed(1)
                    }, svg);
                }

                // Tufts of sea grass, kept clear of the oyster
                [rand(0.06, 0.2), rand(0.34, 0.46), rand(0.86, 0.95)].forEach(function(position) {
                    const x = width * position;
                    const host = el('g', { transform: 'translate(' + x.toFixed(1) + ' ' + (sandY(x) + 2).toFixed(1) + ')' }, svg);
                    for (let i = 0; i < 4; i++) {
                        const length = height * rand(0.22, 0.46);
                        const lean = rand(-4, 4) * scale;
                        const blade = el('path', {
                            'class': 'pearl-scene-weed',
                            d: 'M ' + ((i - 1.5) * 1.6).toFixed(1) + ' 0 Q ' + (lean * 0.2).toFixed(1) + ' ' + (-length * 0.6).toFixed(1) + ', ' + lean.toFixed(1) + ' ' + (-length).toFixed(1)
                        }, host);
                        blade.style.animationDuration = rand(4, 7.5).toFixed(2) + 's';
                        blade.style.animationDelay = (-rand(0, 7)).toFixed(2) + 's';
                    }
                });

                // Oyster: the top shell is hinged on the left and opens on the pearl
                const radius = height * shellRatio;
                const shellX = width * shellPosition;
                const shellY = sandY(shellX) + radius * 0.12;
                const oyster = el('g', { transform: 'translate(' + shellX.toFixed(1) + ' ' + shellY.toFixed(1) + ')' }, svg);
                const cubicPoint = function(t, p0, p1, p2, p3) {
                    const u = 1 - t;
                    return u * u * u * p0 + 3 * u * u * t * p1 + 3 * u * t * t * p2 + t * t * t * p3;
                };
                const ridgeStops = [0.2, 0.36, 0.52, 0.68, 0.84];

                el('ellipse', { 'class': 'pearl-scene-nacre', cx: 0, cy: 0, rx: (radius * 0.9).toFixed(1), ry: (radius * 0.22).toFixed(1) }, oyster);
                el('circle', {
                    cx: (radius * 0.15).toFixed(1),
                    cy: (-radius * 0.16).toFixed(1),
                    r: (radius * 0.32).toFixed(1),
                    fill: pearlFill
                }, oyster);
                const glintHost = el('g', { transform: 'translate(' + (radius * 0.04).toFixed(1) + ' ' + (-radius * 0.3).toFixed(1) + ')' }, oyster);
                const glintSize = radius * 0.3;
                const glint = el('path', {
                    'class': 'pearl-scene-glint theme-scene-pivot',
                    d: [
                        'M 0', (-glintSize).toFixed(1),
                        'L', (glintSize * 0.2).toFixed(1), (-glintSize * 0.2).toFixed(1),
                        'L', glintSize.toFixed(1), 0,
                        'L', (glintSize * 0.2).toFixed(1), (glintSize * 0.2).toFixed(1),
                        'L 0', glintSize.toFixed(1),
                        'L', (-glintSize * 0.2).toFixed(1), (glintSize * 0.2).toFixed(1),
                        'L', (-glintSize).toFixed(1), 0,
                        'L', (-glintSize * 0.2).toFixed(1), (-glintSize * 0.2).toFixed(1), 'Z'
                    ].join(' ')
                }, glintHost);

                const hinge = el('g', { transform: 'translate(' + (-radius).toFixed(1) + ' 0)' }, oyster);
                const lid = el('g', { 'class': 'theme-scene-pivot' }, hinge);
                el('path', {
                    d: 'M 0 0 C ' + (radius * 0.1).toFixed(1) + ' ' + (-radius).toFixed(1) + ', ' + (radius * 1.9).toFixed(1) + ' ' + (-radius).toFixed(1) + ', ' + (radius * 2).toFixed(1) + ' 0 Z',
                    fill: shellFill
                }, lid);
                ridgeStops.forEach(function(t) {
                    el('path', {
                        'class': 'pearl-scene-ridge',
                        d: 'M ' + (radius * 0.14).toFixed(1) + ' ' + (-radius * 0.05).toFixed(1)
                            + ' L ' + cubicPoint(t, 0, radius * 0.1, radius * 1.9, radius * 2).toFixed(1)
                            + ' ' + (cubicPoint(t, 0, -radius, -radius, 0) * 0.94).toFixed(1)
                    }, lid);
                });

                el('path', {
                    d: 'M ' + (-radius).toFixed(1) + ' 0 C ' + (-radius * 0.85).toFixed(1) + ' ' + (radius * 0.7).toFixed(1) + ', ' + (radius * 0.85).toFixed(1) + ' ' + (radius * 0.7).toFixed(1) + ', ' + radius.toFixed(1) + ' 0 Z',
                    fill: shellFill
                }, oyster);
                ridgeStops.forEach(function(t) {
                    el('path', {
                        'class': 'pearl-scene-ridge',
                        d: 'M ' + (-radius * 0.86).toFixed(1) + ' ' + (radius * 0.04).toFixed(1)
                            + ' L ' + cubicPoint(t, -radius, -radius * 0.85, radius * 0.85, radius).toFixed(1)
                            + ' ' + (cubicPoint(t, 0, radius * 0.7, radius * 0.7, 0) * 0.94).toFixed(1)
                    }, oyster);
                });
                // Sand settled around the base of the shell
                el('ellipse', { 'class': 'pearl-scene-mound', cx: 0, cy: (radius * 0.56).toFixed(1), rx: (radius * 0.95).toFixed(1), ry: (radius * 0.2).toFixed(1) }, oyster);

                // Bubbles rise from the sand, each time from somewhere new
                for (let x = rand(0.2, 0.8) * bubbleSpacing; x < width; x += bubbleSpacing * rand(0.6, 1.4)) {
                    const host = el('g', {}, svg);
                    const bubble = el('circle', { 'class': 'pearl-scene-bubble pearl-scene-bubble-drift' }, host);
                    const release = function() {
                        const bubbleX = rand(4, width - 4);
                        host.setAttribute('transform', 'translate(' + bubbleX.toFixed(1) + ' ' + sandY(bubbleX).toFixed(1) + ')');
                        bubble.setAttribute('r', (rand(1.2, 2.8) * scale).toFixed(2));
                        bubble.style.setProperty('--bubble-sway', rand(-5, 5).toFixed(1) + 'px');
                    };
                    release();
                    bubble.style.animationDuration = rand(4.5, 9).toFixed(2) + 's';
                    bubble.style.animationDelay = (-rand(0, 9)).toFixed(2) + 's';
                    bubble.addEventListener('animationiteration', release);
                }

                // The oyster opens when it likes: sometimes only a peek, sometimes wide and for a while.
                // A wide opening shows the pearl glinting and lets out a few bubbles.
                const openShell = function() {
                    const peek = Math.random() < 0.3;
                    const angle = -(peek ? rand(7, 14) : rand(24, 38));
                    const openMs = rand(1100, 2200);
                    const holdMs = peek ? rand(500, 1400) : rand(2400, 6500);
                    const closeMs = rand(1000, 1900);
                    const total = openMs + holdMs + closeMs;
                    const opened = openMs / total;
                    const closing = (openMs + holdMs) / total;
                    const middle = (opened + closing) / 2;
                    const turn = function(amount) {
                        return 'rotate(' + (angle * amount).toFixed(1) + 'deg)';
                    };
                    self.sceneAnimate(lid, [
                        { transform: turn(0) },
                        { transform: turn(1), offset: opened },
                        { transform: turn(rand(0.82, 0.94)), offset: middle },
                        { transform: turn(1), offset: closing },
                        { transform: turn(0) }
                    ], { duration: total, easing: 'ease-in-out' });

                    if (!peek) {
                        self.sceneAnimate(glint, [
                            { opacity: 0, transform: 'scale(0.3) rotate(0deg)' },
                            { opacity: 0, transform: 'scale(0.3) rotate(0deg)', offset: opened * 0.8 },
                            { opacity: 1, transform: 'scale(1.15) rotate(20deg)', offset: opened + (middle - opened) * 0.3 },
                            { opacity: 0.4, transform: 'scale(0.7) rotate(35deg)', offset: middle },
                            { opacity: 1, transform: 'scale(1.05) rotate(50deg)', offset: middle + (closing - middle) * 0.6 },
                            { opacity: 0, transform: 'scale(0.3) rotate(60deg)', offset: closing },
                            { opacity: 0, transform: 'scale(0.3) rotate(60deg)' }
                        ], { duration: total });

                        const released = 1 + Math.floor(Math.random() * 4);
                        for (let i = 0; i < released; i++) {
                            const host = el('g', {
                                transform: 'translate(' + (shellX + radius * rand(0.2, 0.7)).toFixed(1) + ' ' + (shellY - radius * 0.4).toFixed(1) + ')'
                            }, svg);
                            const bubble = el('circle', { 'class': 'pearl-scene-bubble', r: (rand(1.2, 2.6) * scale).toFixed(2) }, host);
                            const rise = self.sceneAnimate(bubble, [
                                { opacity: 0, transform: 'translate(0px, 0px) scale(0.5)' },
                                { opacity: 0.9, offset: 0.15 },
                                { opacity: 0.7, transform: 'translate(' + rand(-4, 5).toFixed(1) + 'px, ' + (-height * 0.5).toFixed(1) + 'px) scale(0.9)', offset: 0.55 },
                                { opacity: 0, transform: 'translate(' + rand(-5, 6).toFixed(1) + 'px, ' + (-height).toFixed(1) + 'px) scale(1.1)' }
                            ], { duration: rand(2200, 3800), delay: openMs * 0.6 + i * rand(180, 520), easing: 'ease-in' });
                            if (rise) {
                                rise.onfinish = function() {
                                    host.remove();
                                };
                            }
                        }
                    }
                    self.sceneAfter(total + self.scenePause() * 1.3, openShell);
                };
                self.sceneAfter(self.scenePause() * 0.5, openShell);
            });
        };
    };
    
    Pearl.prototype = Object.create(global.OceanOfMaya.VisualThemes.BaseTheme.prototype);
    Pearl.prototype.constructor = Pearl;

    // Export
    global.OceanOfMaya.VisualThemes.Pearl = Pearl;

})(typeof window !== 'undefined' ? window : this);

