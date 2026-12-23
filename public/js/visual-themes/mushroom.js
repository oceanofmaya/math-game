// Mushroom Theme Implementation
// Extends BaseTheme with Mushroom-specific behavior
(function(global) {
    'use strict';

    // Create namespace structure
    if (!global.OceanOfMaya) {
        global.OceanOfMaya = {};
    }
    if (!global.OceanOfMaya.VisualThemes) {
        global.OceanOfMaya.VisualThemes = {};
    }

    // Mushroom Theme Implementation
    const Mushroom = function() {
        if (!global.OceanOfMaya.VisualThemes.BaseTheme) {
            console.error('BaseTheme must be loaded before Mushroom');
            return;
        }
        global.OceanOfMaya.VisualThemes.BaseTheme.call(this);

        // Override createShapeSet to create mushrooms instead of default shapes
        const originalCreateShapeSet = this.createShapeSet;
        
        this.createShapeSet = function(birthCount) {
            const container = document.body;
            const Constants = global.OceanOfMaya.Constants || {};
            const capSizeMin = Constants.MUSHROOM_CAP_SIZE_MIN || 30;
            const capSizeMax = Constants.MUSHROOM_CAP_SIZE_MAX || 65;
            const capSize = capSizeMin + Math.random() * (capSizeMax - capSizeMin);
            const numSpots = 2 + Math.floor(Math.random() * 4); // 2-5 spots on cap

            // Create mushroom cap (primary element)
            const cap = document.createElement('div');
            cap.className = 'mushroom-cap';
            cap.style.width = capSize + 'px';
            cap.style.height = capSize * 0.7 + 'px'; // Slightly flattened
            cap.style.position = 'absolute';
            
            // Add slight variation to cap shape for realism
            // Base shape: 50% 50% 50% 50% / 60% 60% 40% 40%
            // Add small random variations (±5%) for organic feel
            const br1 = 50 + (Math.random() - 0.5) * 10; // 45-55%
            const br2 = 50 + (Math.random() - 0.5) * 10; // 45-55%
            const br3 = 50 + (Math.random() - 0.5) * 10; // 45-55%
            const br4 = 50 + (Math.random() - 0.5) * 10; // 45-55%
            const br5 = 60 + (Math.random() - 0.5) * 10; // 55-65%
            const br6 = 60 + (Math.random() - 0.5) * 10; // 55-65%
            const br7 = 40 + (Math.random() - 0.5) * 10; // 35-45%
            const br8 = 40 + (Math.random() - 0.5) * 10; // 35-45%
            cap.style.borderRadius = `${br1}% ${br2}% ${br3}% ${br4}% / ${br5}% ${br6}% ${br7}% ${br8}%`;
            
            const baseBoundaryPadding = Constants.VISUAL_ELEMENT_BOUNDARY_PADDING || 20;
            const themePaddingMap = Constants.VISUAL_ELEMENT_BOUNDARY_PADDING_BY_THEME || {};
            const themeExtraPadding = themePaddingMap['mushroom'] || 0;
            const boundaryPadding = baseBoundaryPadding + themeExtraPadding;
            const adjustedWidth = Math.max(0, window.innerWidth - boundaryPadding * 2);
            const adjustedHeight = Math.max(0, window.innerHeight - boundaryPadding * 2);
            const capTotalHeight = capSize * 1.5; // Account for stem extending below
            cap.style.left = (boundaryPadding + Math.random() * Math.max(0, adjustedWidth - capSize)) + 'px';
            cap.style.top = (boundaryPadding + Math.random() * Math.max(0, adjustedHeight - capTotalHeight)) + 'px';
            // New shapes always start in grayscale
            cap.style.filter = 'blur(0.3px) grayscale(100%)';
            cap.style.opacity = '0';
            cap.style.transition = 'opacity 0.5s, transform 0.5s';
            
            // Add random animation delay to prevent synchronization
            const capAnimationDelayMax = Constants.MUSHROOM_ANIMATION_DELAY_MAX || 8;
            const animationDelay = Math.random() * capAnimationDelayMax;
            cap.style.animationDelay = `${animationDelay}s`;
            
            container.appendChild(cap);

            // Create stem (secondary element)
            const stem = document.createElement('div');
            stem.className = 'mushroom-stem';
            stem.style.position = 'absolute';
            const stemWidth = capSize * 0.3;
            const stemHeight = capSize * 0.8;
            stem.style.width = stemWidth + 'px';
            stem.style.height = stemHeight + 'px';
            
            // Add slight variation to stem shape for realism
            // Base shape: 50% 50% 50% 50% / 60% 60% 40% 40%
            // Add small random variations for organic feel
            const stemBr1 = 50 + (Math.random() - 0.5) * 8; // 46-54%
            const stemBr2 = 50 + (Math.random() - 0.5) * 8; // 46-54%
            const stemBr3 = 50 + (Math.random() - 0.5) * 8; // 46-54%
            const stemBr4 = 50 + (Math.random() - 0.5) * 8; // 46-54%
            const stemBr5 = 60 + (Math.random() - 0.5) * 8; // 56-64%
            const stemBr6 = 60 + (Math.random() - 0.5) * 8; // 56-64%
            const stemBr7 = 40 + (Math.random() - 0.5) * 8; // 36-44%
            const stemBr8 = 40 + (Math.random() - 0.5) * 8; // 36-44%
            stem.style.borderRadius = `${stemBr1}% ${stemBr2}% ${stemBr3}% ${stemBr4}% / ${stemBr5}% ${stemBr6}% ${stemBr7}% ${stemBr8}%`;
            
            // New stems always start in grayscale
            stem.style.filter = 'blur(0.2px) grayscale(100%)';
            stem.style.opacity = '0';
            stem.style.transition = 'opacity 0.4s';
            container.appendChild(stem);

            // Create spots on cap (additional secondary elements)
            const spots = [];
            for (let i = 0; i < numSpots; i++) {
                const spot = document.createElement('div');
                spot.className = 'mushroom-spot';
                spot.style.position = 'absolute';
                
                // Vary spot sizes - some larger clusters, some tiny
                // More realistic distribution with a few bigger spots and many tiny ones
                const spotSizeRange = Math.random();
                let spotSize;
                if (spotSizeRange > 0.7) {
                    // Larger spots (30% chance) - 12-20% of cap
                    spotSize = capSize * (0.12 + Math.random() * 0.08);
                } else if (spotSizeRange > 0.4) {
                    // Medium spots (30% chance) - 8-12% of cap
                    spotSize = capSize * (0.08 + Math.random() * 0.04);
                } else {
                    // Small spots (40% chance) - 4-8% of cap
                    spotSize = capSize * (0.04 + Math.random() * 0.04);
                }
                
                spot.style.width = spotSize + 'px';
                spot.style.height = spotSize + 'px';
                
                // Make each spot irregularly shaped for realism
                // Randomize border-radius to create organic, non-circular shapes
                const br1 = 40 + Math.random() * 20; // 40-60%
                const br2 = 45 + Math.random() * 20; // 45-65%
                const br3 = 50 + Math.random() * 15; // 50-65%
                const br4 = 45 + Math.random() * 20; // 45-65%
                const br5 = 40 + Math.random() * 20; // 40-60%
                const br6 = 45 + Math.random() * 20; // 45-65%
                const br7 = 50 + Math.random() * 15; // 50-65%
                const br8 = 45 + Math.random() * 20; // 45-65%
                spot.style.borderRadius = `${br1}% ${br2}% ${br3}% ${br4}% / ${br5}% ${br6}% ${br7}% ${br8}%`;
                
                // Random rotation for variety (0-360 degrees)
                spot.style.transform = `rotate(${Math.random() * 360}deg)`;
                
                // New spots always start in grayscale
                spot.style.filter = 'blur(0.3px) grayscale(100%)';
                spot.style.opacity = '0';
                spot.style.transition = 'opacity 0.3s';
                container.appendChild(spot);
                spots.push(spot);
            }

            // Initialize physics with gentle, organic movement
            const mushroomVelocityMultiplier = Constants.MUSHROOM_VELOCITY_MULTIPLIER || 0.6;
            const shapeSet = {
                primaryElement: cap,
                secondaryElements: [stem, ...spots], // Stem + spots
                velocityX: (Math.random() - 0.5) * mushroomVelocityMultiplier,
                velocityY: (Math.random() - 0.5) * mushroomVelocityMultiplier,
                angle: 0,
                secondaryRadius: 0, // Not used for mushrooms
                size: capSize,
                birthCount: birthCount || 0,
                // Mushroom-specific data
                stemWidth: stemWidth,
                stemHeight: stemHeight,
                capSize: capSize,
                isMushroom: true, // Flag to identify mushroom in physics loop
                spotPositions: spots.map(() => ({
                    x: (Math.random() - 0.5) * capSize * 0.6, // Random position on cap
                    y: (Math.random() - 0.5) * capSize * 0.4
                }))
            };

            // Animate in
            requestAnimationFrame(() => {
                const restingOpacity = (Constants.VISUAL_ELEMENT_OPACITY || 0.78).toString();
                cap.style.opacity = restingOpacity;
                cap.style.transform = 'scale(1)';
                setTimeout(() => {
                    stem.style.opacity = restingOpacity;
                    spots.forEach((spot, index) => {
                        setTimeout(() => {
                            spot.style.opacity = restingOpacity;
                        }, index * 50);
                    });
                }, 100);
            });

            return shapeSet;
        };

        // Scene: a forest floor with moss, ferns, small mushrooms, and drifting spores
        this.startScene = function(container) {
            const self = this;
            const Constants = global.OceanOfMaya.Constants || {};
            const fernSpacing = Constants.SCENE_FOREST_FERN_SPACING || 84;
            const mushroomSpacing = Constants.SCENE_FOREST_MUSHROOM_SPACING || 52;

            this.mountScene(container, 'mushroom', function(svg, width, height) {
                const el = self.sceneEl;
                const rand = self.sceneRand;
                const uid = Math.random().toString(36).slice(2);
                const defs = el('defs', {}, svg);

                const mossId = 'mushroomSceneMoss-' + uid;
                const mossGradient = el('linearGradient', { id: mossId, x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
                el('stop', { offset: '0%', 'class': 'mushroom-scene-moss-top' }, mossGradient);
                el('stop', { offset: '100%', 'class': 'mushroom-scene-moss-deep' }, mossGradient);

                // Mossy ground: a soft mound with small bumps along the top
                const phase = rand(0, Math.PI * 2);
                const mossY = function(x, lift) {
                    const t = x / width;
                    return height * (1 - lift)
                        - height * 0.045 * Math.sin(t * Math.PI * 2.8 + phase)
                        - height * 0.02 * Math.sin(x * 0.42 + phase * 3);
                };
                const mossPath = function(lift) {
                    const points = ['M 0 ' + height];
                    for (let x = 0; x <= width + 3; x += 3) {
                        points.push('L ' + x + ' ' + mossY(x, lift).toFixed(1));
                    }
                    points.push('L ' + width + ' ' + height + ' Z');
                    return points.join(' ');
                };
                el('path', { 'class': 'mushroom-scene-moss-back', d: mossPath(0.26) }, svg);

                // Everything a breeze can stir: { node, x, flex }
                const movers = [];

                // A frond curves over toward its tip, with leaflets shrinking along it
                const drawFrond = function(parent, x, length, angle) {
                    const host = el('g', { transform: 'rotate(' + angle.toFixed(1) + ')' }, parent);
                    const breeze = el('g', { 'class': 'theme-scene-pivot' }, host);
                    movers.push({ node: breeze, x: x, flex: 1 });
                    const frond = el('g', { 'class': 'mushroom-scene-frond' }, breeze);
                    frond.style.animationDuration = rand(5, 7.5).toFixed(2) + 's';
                    frond.style.animationDelay = (-rand(0, 7)).toFixed(2) + 's';
                    const droop = (angle >= 0 ? 1 : -1) * length * 0.3;
                    el('path', {
                        'class': 'mushroom-scene-frond-stem',
                        d: 'M 0 0 Q 0 ' + (-length * 0.5).toFixed(1) + ', ' + droop.toFixed(1) + ' ' + (-length).toFixed(1)
                    }, frond);
                    const pairs = 7;
                    for (let i = 1; i <= pairs; i++) {
                        const t = i / (pairs + 0.6);
                        const x = droop * t * t;
                        const y = -length * t;
                        const size = length * 0.34 * (1 - t * 0.78);
                        const axisAngle = Math.atan2(2 * droop * t, length) * 180 / Math.PI;
                        [axisAngle - 36, axisAngle + 216].forEach(function(rotation) {
                            el('ellipse', {
                                'class': 'mushroom-scene-pinna',
                                cx: (size / 2).toFixed(1),
                                cy: 0,
                                rx: (size / 2).toFixed(1),
                                ry: (size * 0.2).toFixed(1),
                                transform: 'translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ') rotate(' + rotation.toFixed(1) + ')'
                            }, frond);
                        });
                    }
                };

                for (let x = fernSpacing * rand(0.15, 0.5); x < width; x += fernSpacing * rand(0.75, 1.25)) {
                    const fern = el('g', { transform: 'translate(' + x.toFixed(1) + ' ' + (mossY(x, 0.26) + 3).toFixed(1) + ')' }, svg);
                    const reach = height * rand(0.55, 0.78);
                    [-62, -34, -8, 20, 46, 68].forEach(function(angle) {
                        const spread = 1 - Math.abs(angle) / 68 * 0.3;
                        drawFrond(fern, x, reach * spread * rand(0.85, 1), angle + rand(-6, 6));
                    });
                }

                // Small mushrooms, each with its own cap colour, letting spores drift up
                const capColours = ['red', 'tan', 'brown'];
                const caps = [];
                for (let x = mushroomSpacing * rand(0.3, 0.9); x < width - 6; x += mushroomSpacing * rand(0.5, 1.4)) {
                    const cluster = (Math.random() < 0.5) ? 2 : 1;
                    for (let i = 0; i < cluster; i++) {
                        const stemHeight = height * rand(0.12, 0.26) * (i === 0 ? 1 : 0.65);
                        const capWidth = height * rand(0.24, 0.38) * (i === 0 ? 1 : 0.7);
                        const capHeight = capWidth * 0.5;
                        const stemWidth = capWidth * 0.26;
                        const baseX = x + i * capWidth * 0.8;
                        const baseY = mossY(baseX, 0.26) + 3;
                        const host = el('g', { transform: 'translate(' + baseX.toFixed(1) + ' ' + baseY.toFixed(1) + ')' }, svg);
                        const breeze = el('g', { 'class': 'theme-scene-pivot' }, host);
                        movers.push({ node: breeze, x: baseX, flex: 0.35 });
                        const shroom = el('g', { 'class': 'mushroom-scene-shroom' }, breeze);
                        shroom.style.animationDuration = rand(5, 8).toFixed(2) + 's';
                        shroom.style.animationDelay = (-rand(0, 8)).toFixed(2) + 's';
                        el('path', {
                            'class': 'mushroom-scene-stalk',
                            d: [
                                'M', (-stemWidth / 2).toFixed(1), 0,
                                'L', (-stemWidth * 0.38).toFixed(1), (-stemHeight).toFixed(1),
                                'L', (stemWidth * 0.38).toFixed(1), (-stemHeight).toFixed(1),
                                'L', (stemWidth / 2).toFixed(1), 0, 'Z'
                            ].join(' ')
                        }, shroom);
                        el('path', {
                            'class': 'mushroom-scene-gills',
                            d: [
                                'M', (-capWidth / 2).toFixed(1), (-stemHeight).toFixed(1),
                                'Q 0', (-stemHeight + capHeight * 0.34).toFixed(1), (capWidth / 2).toFixed(1), (-stemHeight).toFixed(1), 'Z'
                            ].join(' ')
                        }, shroom);
                        el('path', {
                            'class': 'mushroom-scene-top mushroom-scene-top-' + capColours[Math.floor(Math.random() * capColours.length)],
                            d: [
                                'M', (-capWidth / 2).toFixed(1), (-stemHeight).toFixed(1),
                                'C', (-capWidth / 2).toFixed(1), (-stemHeight - capHeight * 1.35).toFixed(1) + ',',
                                (capWidth / 2).toFixed(1), (-stemHeight - capHeight * 1.35).toFixed(1) + ',',
                                (capWidth / 2).toFixed(1), (-stemHeight).toFixed(1), 'Z'
                            ].join(' ')
                        }, shroom);
                        [[-0.2, 0.5, 0.075], [0.14, 0.68, 0.055], [0.27, 0.3, 0.045]].forEach(function(spot) {
                            el('circle', {
                                'class': 'mushroom-scene-dot',
                                cx: (capWidth * spot[0]).toFixed(1),
                                cy: (-stemHeight - capHeight * spot[1]).toFixed(1),
                                r: (capWidth * spot[2]).toFixed(2)
                            }, shroom);
                        });
                        caps.push([baseX, baseY - stemHeight - capHeight]);
                    }
                }

                // Moss in front hides where the stems and fronds meet the ground
                el('path', { d: mossPath(0.15), fill: 'url(#' + mossId + ')' }, svg);

                caps.forEach(function(cap) {
                    for (let i = 0; i < 2; i++) {
                        const host = el('g', {}, svg);
                        const spore = el('circle', { 'class': 'mushroom-scene-spore', r: rand(0.5, 0.9).toFixed(2) }, host);
                        // Every spore leaves from a new spot and drifts its own way
                        const release = function() {
                            host.setAttribute('transform', 'translate(' + (cap[0] + rand(-4, 4)).toFixed(1) + ' ' + cap[1].toFixed(1) + ')');
                            spore.style.setProperty('--spore-sway', rand(-10, 12).toFixed(1) + 'px');
                            spore.style.setProperty('--spore-drift', rand(-14, 16).toFixed(1) + 'px');
                        };
                        release();
                        spore.style.animationDuration = rand(5, 11).toFixed(2) + 's';
                        spore.style.animationDelay = (-rand(0, 11)).toFixed(2) + 's';
                        spore.addEventListener('animationiteration', release);
                    }
                });

                // A breeze stirs the ferns at random, from either side
                self.sceneSweepLoop(movers, width, {
                    strengthMin: 3, strengthMax: 10,
                    speedMin: 0.12, speedMax: 0.35,
                    durationMin: 1800, durationMax: 3400,
                    reverseChance: 0.35
                });
            });
        };
    };
    
    Mushroom.prototype = Object.create(global.OceanOfMaya.VisualThemes.BaseTheme.prototype);
    Mushroom.prototype.constructor = Mushroom;

    // Export
    global.OceanOfMaya.VisualThemes.Mushroom = Mushroom;

})(typeof window !== 'undefined' ? window : this);

