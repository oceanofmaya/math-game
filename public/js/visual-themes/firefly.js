// Firefly Theme Implementation
// Extends BaseTheme with Firefly-specific behavior
(function(global) {
    'use strict';

    // Create namespace structure
    if (!global.OceanOfMaya) {
        global.OceanOfMaya = {};
    }
    if (!global.OceanOfMaya.VisualThemes) {
        global.OceanOfMaya.VisualThemes = {};
    }

    // Firefly Theme Implementation
    const Firefly = function() {
        if (!global.OceanOfMaya.VisualThemes.BaseTheme) {
            console.error('BaseTheme must be loaded before Firefly');
            return;
        }
        global.OceanOfMaya.VisualThemes.BaseTheme.call(this);

        // Override createShapeSet to create fireflies instead of default shapes
        const originalCreateShapeSet = this.createShapeSet;
        
        this.createShapeSet = function(birthCount) {
            const container = document.body;
            const Constants = global.OceanOfMaya.Constants || {};
            const fireflySizeMin = Constants.FIREFLY_SIZE_MIN || 8;
            const fireflySizeMax = Constants.FIREFLY_SIZE_MAX || 16;
            const fireflySize = fireflySizeMin + Math.random() * (fireflySizeMax - fireflySizeMin);
            const numTrails = 1 + Math.floor(Math.random() * 2); // 1-2 trailing particles

            // Create firefly (main glowing orb)
            const firefly = document.createElement('div');
            firefly.className = 'firefly-glow';
            firefly.style.width = fireflySize + 'px';
            firefly.style.height = fireflySize + 'px';
            firefly.style.position = 'absolute';
            const baseBoundaryPadding = Constants.VISUAL_ELEMENT_BOUNDARY_PADDING || 20;
            const themePaddingMap = Constants.VISUAL_ELEMENT_BOUNDARY_PADDING_BY_THEME || {};
            const themeExtraPadding = themePaddingMap['firefly'] || 0;
            const boundaryPadding = baseBoundaryPadding + themeExtraPadding;
            const adjustedWidth = Math.max(0, window.innerWidth - boundaryPadding * 2);
            const adjustedHeight = Math.max(0, window.innerHeight - boundaryPadding * 2);
            firefly.style.left = (boundaryPadding + Math.random() * Math.max(0, adjustedWidth - fireflySize)) + 'px';
            firefly.style.top = (boundaryPadding + Math.random() * Math.max(0, adjustedHeight - fireflySize)) + 'px';
            // New shapes always start in grayscale
            firefly.style.filter = 'blur(0.3px) grayscale(100%)';
            firefly.style.opacity = '0';
            firefly.style.transition = 'opacity 0.5s, transform 0.5s';
            
            // Add random animation delay to prevent synchronization
            const fireflyAnimationDelayMax = Constants.FIREFLY_ANIMATION_DELAY_MAX || 6;
            const animationDelay = Math.random() * fireflyAnimationDelayMax;
            firefly.style.animationDelay = `${animationDelay}s`;
            
            container.appendChild(firefly);

            // Create trailing particles (soft trails that fade)
            const trails = [];
            for (let i = 0; i < numTrails; i++) {
                const trail = document.createElement('div');
                trail.className = 'firefly-trail';
                trail.style.position = 'absolute';
                const trailSize = fireflySize * (0.4 + (i * 0.2)); // Smaller trailing particles
                trail.style.width = trailSize + 'px';
                trail.style.height = trailSize + 'px';
                // New trails always start in grayscale
                trail.style.filter = 'blur(0.5px) grayscale(100%)';
                trail.style.opacity = '0';
                trail.style.transition = 'opacity 0.4s';
                container.appendChild(trail);
                trails.push(trail);
            }

            // Initialize physics with quick, darting movement (distinct from slow bubbles)
            // Individual pulsing rhythm for each firefly
            const pulseSpeed = 1.5 + Math.random() * 2; // 1.5-3.5s pulse cycle
            const pulseOffset = Math.random() * Math.PI * 2; // Random phase offset
            
            // Calculate movement direction angle for trailing - faster, more erratic movement
            const baseVelocityX = (Math.random() - 0.5) * (Constants.FIREFLY_VELOCITY_X_MULTIPLIER || 1.5);
            const baseVelocityY = (Math.random() - 0.5) * (Constants.FIREFLY_VELOCITY_Y_MULTIPLIER || 1.3) - 0.15;
            const movementAngle = Math.atan2(baseVelocityY, baseVelocityX);
            
            const shapeSet = {
                primaryElement: firefly,
                secondaryElements: trails,
                velocityX: baseVelocityX, // Gentle horizontal drift
                velocityY: baseVelocityY, // Slight upward tendency
                angle: movementAngle + Math.PI, // Point trails behind (opposite direction)
                secondaryRadius: fireflySize * (1.5 + trails.length * 0.5), // Distance for trailing particles
                size: fireflySize,
                birthCount: birthCount || 0,
                // Firefly-specific data
                pulseSpeed: pulseSpeed,
                pulseOffset: pulseOffset,
                isFirefly: true, // Flag to identify firefly in physics loop
                trailDelay: trails.map((_, i) => i * 0.3) // Stagger trail positions
            };

            // Animate in
            requestAnimationFrame(() => {
                firefly.style.opacity = (Constants.VISUAL_ELEMENT_OPACITY || 0.78).toString();
                firefly.style.transform = 'scale(1)';
                setTimeout(() => {
                    trails.forEach((trail, index) => {
                        setTimeout(() => {
                            trail.style.opacity = (Constants.FIREFLY_TRAIL_OPACITY || 0.5).toString();
                        }, index * 100);
                    });
                }, 150);
            });

            return shapeSet;
        };

        // Scene: a layered dusk meadow with wind moving through the grass
        this.startScene = function(container) {
            const self = this;
            const Constants = global.OceanOfMaya.Constants || {};
            const clumpSpacing = Constants.SCENE_MEADOW_CLUMP_SPACING || 7;
            const reedSpacing = Constants.SCENE_MEADOW_REED_SPACING || 58;

            this.mountScene(container, 'firefly', function(svg, width, height) {
                const el = self.sceneEl;
                const rand = self.sceneRand;
                const scale = self.sceneScale(height);
                const uid = Math.random().toString(36).slice(2);
                const defs = el('defs', {}, svg);
                const ground = height + 1;

                // Everything the wind can bend: { node, x, flex }
                const movers = [];

                // Each clump idles at its own pace; gusts lean the wrapper around it
                const rooted = function(x, className, flex) {
                    const host = el('g', { transform: 'translate(' + x.toFixed(1) + ' ' + ground + ')' }, svg);
                    const gust = el('g', { 'class': 'theme-scene-pivot' }, host);
                    const idle = el('g', { 'class': className }, gust);
                    idle.style.animationDuration = rand(3.2, 5.8).toFixed(2) + 's';
                    idle.style.animationDelay = (-rand(0, 6)).toFixed(2) + 's';
                    movers.push({ node: gust, x: x, flex: flex });
                    return idle;
                };

                // A tapered blade rooted at (x, 0) that curves toward its tip
                const bladePath = function(x, length, bladeWidth, lean) {
                    const half = bladeWidth / 2;
                    return [
                        'M', (x - half).toFixed(1), 0,
                        'Q', (x - half + lean * 0.2).toFixed(1), (-length * 0.55).toFixed(1),
                        (x + lean).toFixed(1), (-length).toFixed(1),
                        'Q', (x + half + lean * 0.45).toFixed(1), (-length * 0.5).toFixed(1),
                        (x + half).toFixed(1), 0, 'Z'
                    ].join(' ');
                };

                const drawReeds = function() {
                    for (let x = rand(0.2, 0.8) * reedSpacing; x < width; x += reedSpacing * rand(0.6, 1.4)) {
                        const length = height * rand(0.68, 0.92);
                        const lean = rand(3, 9) * scale;
                        const reed = rooted(x, 'firefly-scene-reed', 0.7);
                        el('path', {
                            'class': 'firefly-scene-reed-stem',
                            d: 'M 0 0 Q ' + (lean * 0.2).toFixed(1) + ' ' + (-length * 0.6).toFixed(1) + ', ' + lean.toFixed(1) + ' ' + (-length).toFixed(1)
                        }, reed);
                        el('ellipse', {
                            'class': 'firefly-scene-reed-head',
                            cx: lean.toFixed(1),
                            cy: (-length + 2 * scale).toFixed(1),
                            rx: (1.5 * scale).toFixed(1),
                            ry: (5 * scale).toFixed(1),
                            transform: 'rotate(14 ' + lean.toFixed(1) + ' ' + (-length).toFixed(1) + ')'
                        }, reed);
                    }
                };

                const layers = [
                    { name: 'back', reach: 0.78, spacing: clumpSpacing * 1.1, blades: 3, bladeWidth: 2.4, flex: 0.8 },
                    { name: 'mid', reach: 0.6, spacing: clumpSpacing, blades: 4, bladeWidth: 2.6, flex: 1 },
                    { name: 'front', reach: 0.42, spacing: clumpSpacing * 0.9, blades: 4, bladeWidth: 2.8, flex: 1.15 }
                ];

                layers.forEach(function(layer, index) {
                    const gradientId = 'fireflyMeadow-' + layer.name + '-' + uid;
                    const gradient = el('linearGradient', { id: gradientId, x1: 0, y1: 1, x2: 0, y2: 0 }, defs);
                    el('stop', { offset: '0%', 'class': 'firefly-scene-' + layer.name + '-root' }, gradient);
                    el('stop', { offset: '100%', 'class': 'firefly-scene-' + layer.name + '-tip' }, gradient);

                    if (index === 1) {
                        drawReeds();
                    }

                    for (let x = rand(0, layer.spacing); x < width + layer.spacing; x += layer.spacing * rand(0.7, 1.3)) {
                        const clump = rooted(x, 'firefly-scene-clump firefly-scene-clump-' + layer.name, layer.flex);
                        for (let i = 0; i < layer.blades; i++) {
                            const offset = (i - (layer.blades - 1) / 2) * (layer.spacing / layer.blades) + rand(-1, 1);
                            el('path', {
                                d: bladePath(
                                    offset,
                                    height * layer.reach * rand(0.55, 1),
                                    layer.bladeWidth * scale * rand(0.8, 1.15),
                                    rand(-5, 5) * scale
                                ),
                                fill: 'url(#' + gradientId + ')'
                            }, clump);
                        }
                    }
                });

                // Gusts cross the meadow at random, each with its own strength, speed, and reach
                self.sceneSweepLoop(movers, width, {
                    strengthMin: 5, strengthMax: 15,
                    speedMin: 0.22, speedMax: 0.6,
                    durationMin: 1300, durationMax: 2600,
                    skew: 1.1, reverseChance: 0.15
                });
            });
        };
    };
    
    Firefly.prototype = Object.create(global.OceanOfMaya.VisualThemes.BaseTheme.prototype);
    Firefly.prototype.constructor = Firefly;

    // Export
    global.OceanOfMaya.VisualThemes.Firefly = Firefly;

})(typeof window !== 'undefined' ? window : this);

