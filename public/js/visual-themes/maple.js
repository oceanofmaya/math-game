(function(global) {
    'use strict';

    if (!global.OceanOfMaya) {
        global.OceanOfMaya = {};
    }
    if (!global.OceanOfMaya.VisualThemes) {
        global.OceanOfMaya.VisualThemes = {};
    }

    const Maple = function() {
        if (!global.OceanOfMaya.VisualThemes.BaseTheme) {
            console.error('BaseTheme must be loaded before Maple');
            return;
        }
        global.OceanOfMaya.VisualThemes.BaseTheme.call(this);

        // One maple leaf shape for both the floating leaves and the scene:
        // the outline and veins sit in a 20 x 20 box centred on the origin
        const leafOutline = 'M0,-10 L2,-6 L5,-7.5 L4,-3 L9,-4.5 L7.5,-1 L10,0.5 L5.5,3 L6.5,6 L1,5 L0.6,9.5 '
            + 'L-0.6,9.5 L-1,5 L-6.5,6 L-5.5,3 L-10,0.5 L-7.5,-1 L-9,-4.5 L-4,-3 L-5,-7.5 L-2,-6 Z';
        const leafVeins = 'M0,9 L0,-7 M0,1 L6,-3 M0,1 L-6,-3';
        const leafBox = 20;

        this.createShapeSet = function(birthCount) {
            const container = document.body;
            const Constants = global.OceanOfMaya.Constants || {};
            const leafSizeMin = Constants.MAPLE_LEAF_SIZE_MIN || 25;
            const leafSizeMax = Constants.MAPLE_LEAF_SIZE_MAX || 80;
            const leafSize = leafSizeMin + Math.random() * (leafSizeMax - leafSizeMin);

            const leaf = document.createElement('div');
            leaf.className = 'maple-leaf';
            // The leaf shape is as wide as it is tall
            const leafWidth = leafSize;
            const leafHeight = leafSize;
            leaf.style.width = leafWidth + 'px';
            leaf.style.height = leafHeight + 'px';
            leaf.style.position = 'absolute';
            const baseBoundaryPadding = Constants.VISUAL_ELEMENT_BOUNDARY_PADDING || 20;
            const themePaddingMap = Constants.VISUAL_ELEMENT_BOUNDARY_PADDING_BY_THEME || {};
            const themeExtraPadding = themePaddingMap['maple'] || 0;
            const boundaryPadding = baseBoundaryPadding + themeExtraPadding;
            const adjustedWidth = Math.max(0, window.innerWidth - boundaryPadding * 2);
            const adjustedHeight = Math.max(0, window.innerHeight - boundaryPadding * 2);
            leaf.style.left = (boundaryPadding + Math.random() * Math.max(0, adjustedWidth - leafWidth)) + 'px';
            leaf.style.top = (boundaryPadding + Math.random() * Math.max(0, adjustedHeight - leafHeight)) + 'px';
            leaf.style.filter = 'none';
            leaf.style.opacity = (Constants.MAPLE_LEAF_GRAYSCALE_OPACITY || 0.5).toString();
            leaf.style.transition = 'transform 0.5s';

            const svgNS = 'http://www.w3.org/2000/svg';
            const svg = document.createElementNS(svgNS, 'svg');
            svg.setAttribute('class', 'maple-svg');
            // A small margin around the leaf box keeps the outline from being clipped
            svg.setAttribute('viewBox', '-11 -11 22 22');
            svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
            svg.style.overflow = 'visible';

            // The leaf colours come from the theme colour variables, blended from the centre outwards
            const defs = document.createElementNS(svgNS, 'defs');
            const grad = document.createElementNS(svgNS, 'radialGradient');
            grad.setAttribute('id', 'mapleGrad-' + Math.random().toString(36).slice(2));
            grad.setAttribute('cx', '50%');
            grad.setAttribute('cy', '45%');
            grad.setAttribute('r', '70%');
            const stop1 = document.createElementNS(svgNS, 'stop');
            stop1.setAttribute('offset', '0%');
            stop1.setAttribute('style', 'stop-color: var(--maple-color1, #c4412b)');
            const stop2 = document.createElementNS(svgNS, 'stop');
            stop2.setAttribute('offset', '100%');
            stop2.setAttribute('style', 'stop-color: var(--maple-color2, #a3562b)');
            grad.appendChild(stop1);
            grad.appendChild(stop2);
            defs.appendChild(grad);
            svg.appendChild(defs);

            const path = document.createElementNS(svgNS, 'path');
            path.setAttribute('class', 'leaf-path');
            path.setAttribute('fill', `url(#${grad.getAttribute('id')})`);
            path.setAttribute('d', leafOutline);

            const veins = document.createElementNS(svgNS, 'path');
            veins.setAttribute('class', 'leaf-veins');
            veins.setAttribute('d', leafVeins);

            svg.appendChild(path);
            svg.appendChild(veins);
            leaf.appendChild(svg);
            // Remove container styling so SVG defines all visual appearance
            leaf.style.background = 'none';
            leaf.style.clipPath = 'none';
            leaf.style.webkitClipPath = 'none';
            leaf.style.zIndex = '2000';
            // Start in grayscale - theme lifecycle will remove filter when leaf ages
            leaf.style.filter = 'grayscale(1)';
            leaf.style.opacity = (Constants.MAPLE_LEAF_GRAYSCALE_OPACITY || 0.5).toString();
            
            container.appendChild(leaf);

            const mapleVelocityMultiplier = Constants.MAPLE_VELOCITY_MULTIPLIER || 0.7;
            const baseVelocityY = (Math.random() * 0.4 + 0.1) * mapleVelocityMultiplier;
            const baseVelocityX = (Math.random() - 0.5) * mapleVelocityMultiplier * 0.8;
            // Fast rotation (0.4-1.6 deg/frame) creates magical swirling motion
            const baseRotationSpeed = 0.4 + Math.random() * 1.2;
            const rotationDirection = Math.random() < 0.5 ? -1 : 1;
            const initialRotation = Math.random() * 360;
            
            const shapeSet = {
                primaryElement: leaf,
                secondaryElements: [],
                velocityX: baseVelocityX,
                velocityY: baseVelocityY,
                angle: initialRotation,
                secondaryRadius: 0,
                size: leafSize,
                birthCount: birthCount || 0,
                leafSize: leafSize,
                isMaple: true, // Flag for base-theme.js physics system
                rotationSpeed: baseRotationSpeed * rotationDirection,
                // Acceleration variation creates dynamic tumbling motion
                rotationAcceleration: (Math.random() - 0.5) * 0.008,
                flutterTimer: Math.random() * 100, // Random start for varied flutter timing
                flutterIntensity: 0.4 + Math.random() * 0.4 // 0.4-0.8 for stronger variation
            };

            requestAnimationFrame(() => {
                leaf.style.transform = `rotate(${initialRotation}deg)`;
            });

            return shapeSet;
        };

        // Scene: a bed of fallen leaves. Gusts arrive at random, rustle part of the pile, and carry
        // off some of the loose leaves; new leaves drift down in their own time.
        this.startScene = function(container) {
            const self = this;
            const Constants = global.OceanOfMaya.Constants || {};
            const leafSpacing = Constants.SCENE_LITTER_LEAF_SPACING || 7;
            const flyerSpacing = Constants.SCENE_LITTER_FLYER_SPACING || 70;
            const leafSize = leafBox;
            const leafColours = 5;

            this.mountScene(container, 'maple', function(svg, width, height) {
                const el = self.sceneEl;
                const rand = self.sceneRand;

                const drawLeaf = function(parent, className) {
                    const leaf = el('g', {
                        'class': className + ' maple-scene-colour-' + (1 + Math.floor(Math.random() * leafColours))
                    }, parent);
                    el('path', { 'class': 'maple-scene-blade', d: leafOutline }, leaf);
                    el('path', { 'class': 'maple-scene-vein', d: leafVeins }, leaf);
                    return leaf;
                };

                el('path', {
                    'class': 'maple-scene-soil',
                    d: 'M 0 ' + height + ' L 0 ' + (height * 0.9).toFixed(1) + ' L ' + width + ' ' + (height * 0.9).toFixed(1) + ' L ' + width + ' ' + height + ' Z'
                }, svg);

                // The pile rises and dips along its length
                const phase = rand(0, Math.PI * 2);
                const pileLift = function(x) {
                    return height * 0.07 * (1 + Math.sin((x / width) * Math.PI * 3.2 + phase));
                };

                const rows = [
                    { name: 'back', base: 0.8, size: [0.3, 0.46] },
                    { name: 'mid', base: 0.88, size: [0.3, 0.44] },
                    { name: 'front', base: 0.96, size: [0.26, 0.4] }
                ];
                const litter = [];
                rows.forEach(function(row) {
                    const group = el('g', { 'class': 'maple-scene-row-' + row.name }, svg);
                    for (let x = rand(-2, 3); x < width + 4; x += leafSpacing * rand(0.7, 1.3)) {
                        const size = height * rand(row.size[0], row.size[1]) / leafSize;
                        const y = height * row.base - pileLift(x) * (1 - (row.base - 0.8) * 4) + rand(-1, 1);
                        const host = el('g', {
                            transform: 'translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ') rotate(' + rand(-70, 70).toFixed(0) + ') scale('
                                + size.toFixed(2) + ' ' + (size * rand(0.45, 0.8)).toFixed(2) + ')'
                        }, group);
                        litter.push({ node: drawLeaf(host, 'theme-scene-pivot'), x: x });
                    }
                });

                // Loose leaves rest on the pile until a gust takes them, then a new one drifts down elsewhere
                const loose = [];
                const place = function(leaf) {
                    leaf.x = rand(8, width - 8);
                    leaf.y = height * 0.76 - pileLift(leaf.x);
                    leaf.host.setAttribute('transform', 'translate(' + leaf.x.toFixed(1) + ' ' + leaf.y.toFixed(1) + ')');
                };
                const drift = function(leaf) {
                    const previous = leaf.motion;
                    place(leaf);
                    const sway = rand(10, 26) * (Math.random() < 0.5 ? -1 : 1);
                    const spin = rand(90, 260) * (Math.random() < 0.5 ? -1 : 1);
                    const from = -(leaf.y + 12);
                    const at = function(x, fall, turn) {
                        return 'translate(' + x.toFixed(1) + 'px, ' + (from * fall).toFixed(1) + 'px) rotate(' + (spin * turn).toFixed(0) + 'deg)';
                    };
                    leaf.motion = self.sceneAnimate(leaf.node, [
                        { opacity: 0, transform: at(sway, 1, 1) },
                        { opacity: 1, transform: at(sway * 0.2, 0.68, 0.7), offset: 0.3 },
                        { opacity: 1, transform: at(sway * 0.75, 0.32, 0.35), offset: 0.65 },
                        { opacity: 1, transform: at(0, 0, 0) }
                    ], { duration: rand(2600, 4600), easing: 'ease-in-out' });
                    if (previous) {
                        previous.cancel();
                    }
                    if (leaf.motion) {
                        leaf.motion.onfinish = function() {
                            leaf.resting = true;
                        };
                    }
                };
                const carryOff = function(leaf, delay, strength) {
                    leaf.resting = false;
                    const reach = rand(50, 120) * strength;
                    const peak = height * rand(0.45, 0.9);
                    const spin = rand(220, 540) * (Math.random() < 0.7 ? 1 : -1);
                    const at = function(x, y, turn) {
                        return 'translate(' + x.toFixed(1) + 'px, ' + (-y).toFixed(1) + 'px) rotate(' + (spin * turn).toFixed(0) + 'deg)';
                    };
                    leaf.motion = self.sceneAnimate(leaf.node, [
                        { opacity: 1, transform: at(0, 0, 0) },
                        { opacity: 1, transform: at(4, 3, 0.06), offset: 0.1 },
                        { opacity: 1, transform: at(reach * 0.35, peak * 0.62, 0.42), offset: 0.42 },
                        { opacity: 1, transform: at(reach * 0.68, peak * rand(0.35, 0.6), 0.7), offset: 0.7 },
                        { opacity: 0, transform: at(reach, leaf.y + 12, 1) }
                    ], { duration: rand(1800, 3200), delay: delay, easing: 'ease-in', fill: 'forwards' });
                    if (leaf.motion) {
                        leaf.motion.onfinish = function() {
                            if (leaf.node.isConnected) {
                                self.sceneAfter(rand(500, 6000), function() {
                                    drift(leaf);
                                });
                            }
                        };
                    }
                };
                for (let x = flyerSpacing * rand(0.2, 0.7); x < width - 8; x += flyerSpacing * rand(0.7, 1.3)) {
                    const size = height * rand(0.32, 0.46) / leafSize;
                    const host = el('g', {}, svg);
                    const node = el('g', { 'class': 'theme-scene-pivot' }, host);
                    const shape = el('g', { transform: 'rotate(' + rand(-40, 40).toFixed(0) + ') scale(' + size.toFixed(2) + ')' }, node);
                    drawLeaf(shape, 'maple-scene-loose');
                    const leaf = { host: host, node: node, x: 0, y: 0, resting: true, motion: null };
                    place(leaf);
                    loose.push(leaf);
                }

                // Each gust has its own strength and speed, reaches only part of the pile,
                // and stirs only some of the leaves it passes
                const gust = function() {
                    const strength = rand(0.5, 1.5);
                    const speed = rand(0.18, 0.5);
                    const from = rand(-0.3, 0.45) * width;
                    const to = from + rand(0.45, 1.3) * width;
                    const inReach = function(x) {
                        return x >= from && x <= to;
                    };
                    litter.forEach(function(leaf) {
                        if (!inReach(leaf.x) || Math.random() > 0.3 + strength * 0.4) {
                            return;
                        }
                        const turn = rand(4, 11) * strength * (Math.random() < 0.5 ? -1 : 1);
                        const lift = rand(1, 3.2) * strength;
                        const pose = function(turnBy, across, up) {
                            return 'rotate(' + (turn * turnBy).toFixed(1) + 'deg) translate(' + (lift * across).toFixed(1) + 'px, ' + (-lift * up).toFixed(1) + 'px)';
                        };
                        self.sceneAnimate(leaf.node, [
                            { transform: pose(0, 0, 0) },
                            { transform: pose(1, 0.6, 1), offset: 0.25 },
                            { transform: pose(-0.6, 0.2, 0.4), offset: 0.5 },
                            { transform: pose(0.5, 0.5, 0.5), offset: 0.72 },
                            { transform: pose(0, 0, 0) }
                        ], { duration: rand(900, 1800), delay: leaf.x / speed, easing: 'ease-in-out' });
                    });
                    loose.forEach(function(leaf) {
                        if (leaf.resting && inReach(leaf.x) && Math.random() < 0.3 + strength * 0.35) {
                            carryOff(leaf, leaf.x / speed, strength);
                        }
                    });
                    self.sceneAfter(width / speed + 1800 + self.scenePause(), gust);
                };
                self.sceneAfter(self.scenePause() * 0.4, gust);
            });
        };
    };
    
    Maple.prototype = Object.create(global.OceanOfMaya.VisualThemes.BaseTheme.prototype);
    Maple.prototype.constructor = Maple;

    global.OceanOfMaya.VisualThemes.Maple = Maple;

})(typeof window !== 'undefined' ? window : this);

