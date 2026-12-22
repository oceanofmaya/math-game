// Base Theme Class
// Provides foundation for visual theme implementations
(function(global) {
    'use strict';

    // Create namespace structure
    if (!global.OceanOfMaya) {
        global.OceanOfMaya = {};
    }
    if (!global.OceanOfMaya.VisualThemes) {
        global.OceanOfMaya.VisualThemes = {};
    }

    // Base Theme Class
    const BaseTheme = function() {
        const Constants = global.OceanOfMaya.Constants || {};
        const self = this;
        this.shapeSets = [];
        this.sceneContainer = null;
        this.sceneAnimationFrameId = null;
        this.sceneTimeoutIds = [];
        this.sceneResizeObserver = null;
        let animationFrameId = null;
        const DEFAULT_THRESHOLD_X = Constants.DEFAULT_THRESHOLD_X || 5;
        const BASE_BOUNDARY_PADDING = Constants.VISUAL_ELEMENT_BOUNDARY_PADDING || 20;
        const THEME_PADDING_MAP = Constants.VISUAL_ELEMENT_BOUNDARY_PADDING_BY_THEME || {};
        const MIN_VIEWPORT_WIDTH = Constants.VISUAL_ELEMENT_MIN_VIEWPORT_WIDTH_FOR_FULL_PADDING || 768;
        let colorActivated = false; // Track if color effects have been activated
        
        // Helper function to get adjusted viewport bounds for a specific theme
        // Theme-specific padding is reduced on smaller viewports to prevent issues on mobile
        const getAdjustedBounds = function(themeName) {
            let themeExtraPadding = themeName ? (THEME_PADDING_MAP[themeName] || 0) : 0;
            
            // On smaller viewports, reduce theme-specific padding proportionally
            // This prevents excessive padding on mobile devices where scrollbars are less of an issue
            if (themeExtraPadding > 0 && window.innerWidth < MIN_VIEWPORT_WIDTH) {
                // Scale down padding on smaller screens, but keep at least base padding
                // Use a simple linear scaling: at 375px (typical mobile), use 20% of theme padding
                const scaleFactor = Math.max(0.2, window.innerWidth / MIN_VIEWPORT_WIDTH);
                themeExtraPadding = Math.floor(themeExtraPadding * scaleFactor);
            }
            
            const totalPadding = BASE_BOUNDARY_PADDING + themeExtraPadding;
            return {
                width: Math.max(0, window.innerWidth - totalPadding * 2),
                height: Math.max(0, window.innerHeight - totalPadding * 2),
                padding: totalPadding
            };
        };

        // Create shape set (primary element + secondary elements)
        this.createShapeSet = function(birthCount) {
            const container = document.body;
            const primarySizeMin = Constants.DEFAULT_PRIMARY_SIZE_MIN || 30;
            const primarySizeMax = Constants.DEFAULT_PRIMARY_SIZE_MAX || 130;
            const primarySize = primarySizeMin + Math.random() * (primarySizeMax - primarySizeMin);
            const numSecondaries = 2 + Math.floor(Math.random() * 3); // 2-4 secondary elements

            // Create primary element
            const primary = document.createElement('div');
            primary.className = 'aurora-bubble';
            primary.style.width = primarySize + 'px';
            primary.style.height = primarySize + 'px';
            primary.style.position = 'absolute';
            // Base theme doesn't have a specific theme name, use base padding
            const bounds = getAdjustedBounds();
            primary.style.left = (bounds.padding + Math.random() * Math.max(0, bounds.width - primarySize)) + 'px';
            primary.style.top = (bounds.padding + Math.random() * Math.max(0, bounds.height - primarySize)) + 'px';
            // New shapes always start in grayscale (will be colored later based on birthCount + X)
            primary.style.filter = 'blur(0.5px) grayscale(100%)';
            primary.style.opacity = '0';
            primary.style.transition = 'opacity 0.5s, transform 0.5s';
            container.appendChild(primary);

            // Create secondary elements
            const secondaries = [];
            for (let i = 0; i < numSecondaries; i++) {
                const secondary = document.createElement('div');
                secondary.className = 'aurora-sparkle';
                secondary.style.position = 'absolute';
                secondary.style.width = '8px';
                secondary.style.height = '8px';
                // New secondary elements always start in grayscale
                secondary.style.filter = 'blur(0.2px) grayscale(100%)';
                secondary.style.opacity = '0';
                secondary.style.transition = 'opacity 0.3s';
                container.appendChild(secondary);
                secondaries.push(secondary);
            }

            // Initialize physics with slower, more relaxing movement
            const baseVelocityMultiplier = Constants.BASE_VELOCITY_MULTIPLIER || 0.8;
            const shapeSet = {
                primaryElement: primary,
                secondaryElements: secondaries,
                velocityX: (Math.random() - 0.5) * baseVelocityMultiplier,
                velocityY: (Math.random() - 0.5) * baseVelocityMultiplier,
                angle: 0,
                secondaryRadius: primarySize / 2 + 15,
                size: primarySize,
                birthCount: birthCount || 0 // Track when this shape was created
            };

                // Animate in
            requestAnimationFrame(() => {
                primary.style.opacity = '1';
                primary.style.transform = 'scale(1)';
                setTimeout(() => {
                    secondaries.forEach((secondary, index) => {
                        setTimeout(() => {
                            secondary.style.opacity = '1';
                        }, index * 50);
                    });
                }, 100);
            });

            return shapeSet;
        };

        // Update physics for all shape sets
        const updatePhysics = function() {
            // First, update positions and handle edge bouncing
            self.shapeSets.forEach(set => {
                const primary = set.primaryElement;
                const secondaries = set.secondaryElements;
                const rect = primary.getBoundingClientRect();

                // Update primary element position
                // For jellyfish: JavaScript handles all positioning via left/top
                // CSS animations only handle scale/visual effects (no translate to avoid conflicts)
                let newX = Number.parseFloat(primary.style.left) + set.velocityX;
                let newY = Number.parseFloat(primary.style.top) + set.velocityY;

                // For jellyfish, use base size for boundary checks to account for CSS scale animations
                // This prevents scale-up from pulse animation from reducing movement range
                // Also account for tentacles extending below the bell
                let checkWidth, checkHeight;
                if (set.isJellyfish && set.bellSize) {
                    // Use base bell dimensions (accounting for bell being wider than tall)
                    const bellWidth = set.bellSize * 1.2; // bellWidth calculation from creation
                    const bellHeight = set.bellSize * 0.7; // bellHeight calculation from creation
                    checkWidth = bellWidth;
                    // Account for tentacles extending below: tentacles can be 60-140px long
                    // Use maximum tentacle length (140px) plus bell height for bottom boundary check
                    const maxTentacleLength = 140; // Maximum tentacle length from jellyfish.js
                    checkHeight = bellHeight + maxTentacleLength;
                } else {
                    // For other themes, use actual rendered size
                    checkWidth = rect.width;
                    checkHeight = rect.height;
                }

                // Bounce off walls (using adjusted bounds)
                // Use theme-specific padding if available
                const themeName = set.isJellyfish ? 'jellyfish' : 
                                 set.isFirefly ? 'firefly' :
                                 set.isMaple ? 'maple' :
                                 set.isMushroom ? 'mushroom' :
                                 set.isPearl ? 'pearl' : null;
                const bounds = getAdjustedBounds(themeName);
                const minX = bounds.padding;
                const maxX = bounds.padding + bounds.width;
                const minY = bounds.padding;
                const maxY = bounds.padding + bounds.height;
                
                if (newX <= minX || newX + checkWidth >= maxX) {
                    set.velocityX *= -1;
                    newX = Math.max(minX, Math.min(newX, maxX - checkWidth));
                }
                if (newY <= minY || newY + checkHeight >= maxY) {
                    set.velocityY *= -1;
                    newY = Math.max(minY, Math.min(newY, maxY - checkHeight));
                }

                primary.style.left = newX + 'px';
                primary.style.top = newY + 'px';

                // Handle rotation for different themes
                if (set.isJellyfish && set.rotationSpeed !== undefined) {
                    // For jellyfish, CSS animations handle all movement (float, pulse)
                    // JavaScript rotation conflicts with CSS transform animations, causing stuttering
                    // So we disable JavaScript rotation for jellyfish - let CSS handle all transforms
                    // The CSS animations provide smooth, graceful movement without conflicts
                } else if (set.isPearl && set.rotationSpeed !== undefined) {
                    // Handle pearl rotation (rolling motion with variety)
                    set.angle += set.rotationSpeed;
                    // Keep angle in reasonable range to prevent overflow
                    if (Math.abs(set.angle) > 360) {
                        set.angle = set.angle % 360;
                    }
                } else if (set.isMushroom) {
                    // Handle mushroom positioning: stem below cap, spots on cap
                    const centerX = newX + rect.width / 2;
                    const centerY = newY + rect.height / 2;
                    
                    // Position stem directly below cap
                    if (secondaries.length > 0) {
                        const stem = secondaries[0];
                        const stemX = centerX - set.stemWidth / 2;
                        const stemY = newY + rect.height; // Below the cap
                        stem.style.left = stemX + 'px';
                        stem.style.top = stemY + 'px';
                    }
                    
                    // Position spots on cap surface
                    if (set.spotPositions && secondaries.length > 1) {
                        for (let i = 1; i < secondaries.length; i++) {
                            const spot = secondaries[i];
                            const spotPos = set.spotPositions[i - 1];
                            const spotX = centerX + spotPos.x - Number.parseFloat(spot.style.width) / 2;
                            const spotY = centerY + spotPos.y - Number.parseFloat(spot.style.height) / 2;
                            spot.style.left = spotX + 'px';
                            spot.style.top = spotY + 'px';
                        }
                    }
                } else if (set.isMaple && set.rotationSpeed !== undefined) {
                    // Handle maple leaf rotation with magical swirling motion
                    // Add acceleration variation for dynamic tumbling
                    set.rotationSpeed += set.rotationAcceleration || 0;
                    // Higher rotation speed limit for magical feel
                    const maxRotationSpeed = 2.0; // Increased from 0.8 for more dramatic spinning
                    if (Math.abs(set.rotationSpeed) > maxRotationSpeed) {
                        set.rotationSpeed = set.rotationSpeed > 0 ? maxRotationSpeed : -maxRotationSpeed;
                    }
                    
                    // Add flutter effect - stronger variation for magical motion
                    set.flutterTimer = (set.flutterTimer || 0) + 1;
                    const breeze = Math.sin(set.flutterTimer * 0.015) * 0.04; // stronger breeze
                    const flutterVariation = Math.sin(set.flutterTimer * 0.12) * (set.flutterIntensity || 0.5) * 0.15;
                    const currentRotationSpeed = set.rotationSpeed + flutterVariation;
                    
                    set.angle += currentRotationSpeed;
                    // Keep angle in reasonable range to prevent overflow
                    if (Math.abs(set.angle) > 360) {
                        set.angle = set.angle % 360;
                    }
                    
                    // Varied breeze physics - graceful movement throughout the screen
                    set.flutterTimer = (set.flutterTimer || 0) + 1;
                    
                    // Initialize breeze phase for this leaf if not set
                    if (set.breezePhase === undefined) {
                        set.breezePhase = Math.random() * Math.PI * 2;
                    }
                    if (set.breezeSpeed === undefined) {
                        set.breezeSpeed = 0.006 + Math.random() * 0.008; // 0.006-0.014
                    }
                    
                    // Very light gravity - just enough to feel natural
                    const gravity = 0.002;
                    set.velocityY += gravity;
                    
                    // Complex multi-layered breeze system for varied, graceful movement
                    // Layer 1: Global slow breeze (affects all leaves similarly)
                    const globalBreeze = Math.sin(set.flutterTimer * 0.005) * 0.1;
                    
                    // Layer 2: Individual leaf breeze (unique per leaf)
                    const leafBreeze = Math.sin(set.flutterTimer * set.breezeSpeed + set.breezePhase) * 0.15;
                    
                    // Layer 3: Turbulence (creates swirling pockets)
                    const turbulence = Math.sin(set.flutterTimer * 0.018 + set.birthCount * 0.3) * 0.08;
                    
                    // Layer 4: Position-based currents (different areas have different flows)
                    const posX = newX / window.innerWidth;
                    const posY = newY / window.innerHeight;
                    const spatialCurrent = Math.sin(posX * Math.PI * 2 + set.flutterTimer * 0.003) * 0.06;
                    const heightCurrent = Math.cos(posY * Math.PI + set.flutterTimer * 0.004) * 0.05;
                    
                    // Combine all breeze layers
                    const verticalBreeze = globalBreeze + leafBreeze + turbulence + spatialCurrent + heightCurrent;
                    set.velocityY += verticalBreeze;
                    
                    // Boundary wrapping for seamless circulation
                    const margin = 100;
                    
                    // Vertical wrap-around with varied re-entry
                    if (newY < -margin) {
                        // Re-enter from random height at bottom
                        const reentryY = window.innerHeight + (Math.random() * margin);
                        primary.style.top = reentryY + 'px';
                        newY = reentryY;
                        set.velocityY = -0.4 + Math.random() * 0.3;
                    } else if (newY > window.innerHeight + margin) {
                        // Re-enter from random height at top
                        const reentryY = -(Math.random() * margin);
                        primary.style.top = reentryY + 'px';
                        newY = reentryY;
                        set.velocityY = 0.05 + Math.random() * 0.25;
                    }
                    
                    // Dynamic upward lift based on density (prevents clustering)
                    const lowerThird = window.innerHeight * 0.67;
                    if (newY > lowerThird) {
                        const distanceRatio = (newY - lowerThird) / (window.innerHeight - lowerThird);
                        const liftStrength = distanceRatio * 0.2 * Math.sin(set.flutterTimer * 0.01);
                        set.velocityY -= liftStrength;
                    }
                    
                    // Clamp velocity for graceful movement
                    if (set.velocityY > 0.7) set.velocityY = 0.7;
                    if (set.velocityY < -0.7) set.velocityY = -0.7;
                    
                    // Multi-layered horizontal breeze for graceful side-to-side movement
                    // Layer 1: Global horizontal wind (slow, affects all)
                    const globalWind = Math.cos(set.flutterTimer * 0.004) * 0.06;
                    
                    // Layer 2: Individual leaf sway (unique per leaf)
                    const leafSway = Math.sin(set.flutterTimer * (set.breezeSpeed * 1.5) + set.breezePhase + Math.PI / 2) * 0.12;
                    
                    // Layer 3: Position-based horizontal currents (creates flow patterns)
                    const horizontalFlow = Math.cos(posY * Math.PI * 1.5 + set.flutterTimer * 0.005) * 0.07;
                    
                    // Layer 4: Vortex effect (creates circular patterns in different zones)
                    const vortexX = Math.sin(posX * Math.PI * 3 + set.flutterTimer * 0.008) * 0.05;
                    
                    // Layer 5: Random gusts (occasional stronger pushes)
                    const gustChance = Math.sin(set.flutterTimer * 0.015 + set.birthCount) > 0.85 ? 0.1 : 0;
                    const gustDirection = Math.cos(set.flutterTimer * 0.02);
                    const gust = gustChance * gustDirection;
                    
                    // Combine all horizontal forces
                    const horizontalBreeze = globalWind + leafSway + horizontalFlow + vortexX + gust + breeze;
                    set.velocityX += horizontalBreeze;
                    
                    // Horizontal boundaries - wrap around with varied re-entry
                    if (newX < -rect.width - margin) {
                        // Re-enter from random position on right
                        const reentryX = window.innerWidth + (Math.random() * margin * 0.5);
                        primary.style.left = reentryX + 'px';
                        newX = reentryX;
                        set.velocityX = -0.3 + Math.random() * 0.2;
                    } else if (newX > window.innerWidth + margin) {
                        // Re-enter from random position on left
                        const reentryX = -(rect.width + Math.random() * margin * 0.5);
                        primary.style.left = reentryX + 'px';
                        newX = reentryX;
                        set.velocityX = 0.1 + Math.random() * 0.2;
                    }
                    
                    // Limit horizontal velocity for graceful drift
                    const maxDrift = 0.6;
                    if (Math.abs(set.velocityX) > maxDrift) {
                        set.velocityX = set.velocityX > 0 ? maxDrift : -maxDrift;
                    }
                    
                    // Update leaf rotation with magical swirl
                    primary.style.transform = `rotate(${set.angle}deg)`;
                } else {
                    // Update secondary elements to orbit around primary (slower, more relaxing)
                    // Only if there are secondary elements
                    if (secondaries.length > 0) {
                        set.angle += 0.008; // Reduced from 0.02 to 0.008 for slower orbit
                        const centerX = newX + rect.width / 2;
                        const centerY = newY + rect.height / 2;
                        const angleStep = (Math.PI * 2) / secondaries.length;

                        secondaries.forEach((secondary, index) => {
                            const angle = set.angle + (angleStep * index);
                            const secondaryX = centerX + Math.cos(angle) * set.secondaryRadius - 4;
                            const secondaryY = centerY + Math.sin(angle) * set.secondaryRadius - 4;
                            secondary.style.left = secondaryX + 'px';
                            secondary.style.top = secondaryY + 'px';
                        });
                    }
                }
            });

            // Check for collisions between shapes and make them bounce
            for (let i = 0; i < self.shapeSets.length; i++) {
                for (let j = i + 1; j < self.shapeSets.length; j++) {
                    const set1 = self.shapeSets[i];
                    const set2 = self.shapeSets[j];
                    const primary1 = set1.primaryElement;
                    const primary2 = set2.primaryElement;
                    
                    const rect1 = primary1.getBoundingClientRect();
                    const rect2 = primary2.getBoundingClientRect();
                    
                    // Calculate centers and radii
                    const center1X = rect1.left + rect1.width / 2;
                    const center1Y = rect1.top + rect1.height / 2;
                    const center2X = rect2.left + rect2.width / 2;
                    const center2Y = rect2.top + rect2.height / 2;
                    
                    const radius1 = Math.max(rect1.width, rect1.height) / 2;
                    const radius2 = Math.max(rect2.width, rect2.height) / 2;
                    
                    // Calculate distance between centers
                    const dx = center2X - center1X;
                    const dy = center2Y - center1Y;
                    const distance = Math.sqrt(dx * dx + dy * dy);
                    const minDistance = radius1 + radius2;
                    
                    // Check if shapes are colliding
                    if (distance < minDistance && distance > 0) {
                        // Normalize the collision vector
                        const nx = dx / distance;
                        const ny = dy / distance;
                        
                        // Calculate relative velocity
                        const relativeVelX = set2.velocityX - set1.velocityX;
                        const relativeVelY = set2.velocityY - set1.velocityY;
                        
                        // Calculate relative velocity along collision normal
                        const dotProduct = relativeVelX * nx + relativeVelY * ny;
                        
                        // Only bounce if shapes are moving towards each other
                        if (dotProduct < 0) {
                            // Exchange velocities along collision normal (simple elastic collision)
                            const bounceStrength = 1.0; // Full bounce
                            const impulse = dotProduct * bounceStrength;
                            
                            set1.velocityX += impulse * nx;
                            set1.velocityY += impulse * ny;
                            set2.velocityX -= impulse * nx;
                            set2.velocityY -= impulse * ny;
                            
                            // Separate shapes to prevent sticking
                            const overlap = minDistance - distance;
                            const separationX = nx * overlap * 0.5;
                            const separationY = ny * overlap * 0.5;
                            
                            const currentX1 = Number.parseFloat(primary1.style.left);
                            const currentY1 = Number.parseFloat(primary1.style.top);
                            const currentX2 = Number.parseFloat(primary2.style.left);
                            const currentY2 = Number.parseFloat(primary2.style.top);
                            
                            primary1.style.left = (currentX1 - separationX) + 'px';
                            primary1.style.top = (currentY1 - separationY) + 'px';
                            primary2.style.left = (currentX2 + separationX) + 'px';
                            primary2.style.top = (currentY2 + separationY) + 'px';
                        }
                    }
                }
            }

            if (self.shapeSets.length > 0) {
                animationFrameId = requestAnimationFrame(updatePhysics);
            } else {
                // No shapes left - reset animation frame ID so loop can restart when new shapes are added
                animationFrameId = null;
            }
        };

        // Color palette
        const colorPalette = [
            { name: 'pink', colors: ['#FF6B9D', '#C44569'] },
            { name: 'yellow', colors: ['#F8B500'] },
            { name: 'cyan', colors: ['#4ECDC4', '#95E1D3'] },
            { name: 'purple', colors: ['#AA96DA'] },
            { name: 'lightPink', colors: ['#FCBAD3', '#FFC6FF'] }
        ];

        // Autumn colour palette for maple leaves: the same five colours as the leaves in the Maple scene,
        // each blended towards a deeper shade at the leaf edge
        const mapleColorPalette = [
            { name: 'red', colors: ['#c4412b', '#a53221'] },
            { name: 'orange', colors: ['#df7a26', '#c4601c'] },
            { name: 'gold', colors: ['#e6b03c', '#cf9028'] },
            { name: 'brown', colors: ['#a3562b', '#86421f'] },
            { name: 'russet', colors: ['#8c3020', '#702416'] }
        ];

        // Get random color from palette (optionally filtered by theme type)
        const getRandomColor = function(set) {
            // Use natural autumn palette for maple leaves
            if (set && set.isMaple) {
                return mapleColorPalette[Math.floor(Math.random() * mapleColorPalette.length)];
            }
            return colorPalette[Math.floor(Math.random() * colorPalette.length)];
        };

        // Convert hex color to RGB string
        const hexToRgb = function(hex) {
            const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
            return result ? `${parseInt(result[1], 16)}, ${parseInt(result[2], 16)}, ${parseInt(result[3], 16)}` : '255, 255, 255';
        };

        // Apply color to shape set
        const applyColor = function(set, color) {
            const primary = set.primaryElement;
            const secondaries = set.secondaryElements;


            // Remove grayscale filter to make colorful
            primary.style.filter = 'blur(0.5px)';
            secondaries.forEach(secondary => {
                secondary.style.filter = 'blur(0.2px)';
            });

            // Set opacity for colored shapes to be visible but not overwhelming
            const primaryOpacity = Constants.COLORED_PRIMARY_OPACITY || 0.85;
            const secondaryOpacity = Constants.COLORED_SECONDARY_OPACITY || 0.9;
            primary.style.opacity = primaryOpacity.toString();
            secondaries.forEach(secondary => {
                secondary.style.opacity = secondaryOpacity.toString();
            });

            // Apply colors based on theme type
            if (set.isMushroom) {
                // Mushroom-specific coloring: use CSS custom properties to preserve all realistic effects
                const capColor = color.colors[0];
                const capColor2 = color.colors[1] || capColor;
                
                // Convert hex to RGB object for color manipulation
                const hexToRgbObject = function(hex) {
                    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
                    return result ? {
                        r: parseInt(result[1], 16),
                        g: parseInt(result[2], 16),
                        b: parseInt(result[3], 16)
                    } : { r: 200, g: 150, b: 100 };
                };
                
                // Helper to darken RGB color
                const darkenRgb = function(rgb, amount) {
                    return {
                        r: Math.max(0, Math.floor(rgb.r * (1 - amount))),
                        g: Math.max(0, Math.floor(rgb.g * (1 - amount))),
                        b: Math.max(0, Math.floor(rgb.b * (1 - amount)))
                    };
                };
                
                // Helper to lighten RGB color
                const lightenRgb = function(rgb, amount) {
                    return {
                        r: Math.min(255, Math.floor(rgb.r + (255 - rgb.r) * amount)),
                        g: Math.min(255, Math.floor(rgb.g + (255 - rgb.g) * amount)),
                        b: Math.min(255, Math.floor(rgb.b + (255 - rgb.b) * amount))
                    };
                };
                
                // Convert colors to RGB
                const capRgb1 = hexToRgbObject(capColor);
                const capRgb2 = hexToRgbObject(capColor2);
                
                // Create color variations for cap gradient
                const capColor1Rgb = lightenRgb(capRgb1, 0.15); // Lightest
                const capColor2Rgb = capRgb1; // Base
                const capColor3Rgb = darkenRgb(capRgb1, 0.2); // Darker
                const capColor4Rgb = darkenRgb(capRgb1, 0.35); // Darkest
                const capEdgeRgb = darkenRgb(capRgb1, 0.5); // Edge shadow
                
                // Set CSS custom properties for cap - preserves all layers (highlights, textures, gills)
                primary.style.setProperty('--mushroom-cap-color-1', `rgba(${capColor1Rgb.r},${capColor1Rgb.g},${capColor1Rgb.b},0.85)`);
                primary.style.setProperty('--mushroom-cap-color-2', `rgba(${capColor2Rgb.r},${capColor2Rgb.g},${capColor2Rgb.b},0.95)`);
                primary.style.setProperty('--mushroom-cap-color-3', `rgba(${capColor3Rgb.r},${capColor3Rgb.g},${capColor3Rgb.b},1)`);
                primary.style.setProperty('--mushroom-cap-color-4', `rgba(${capColor4Rgb.r},${capColor4Rgb.g},${capColor4Rgb.b},1)`);
                primary.style.setProperty('--mushroom-cap-edge', `rgba(${capEdgeRgb.r},${capEdgeRgb.g},${capEdgeRgb.b},0.6)`);
                
                // Create gill colors (slightly lighter variations of cap color for natural look)
                const gillColor1Rgb = lightenRgb(capRgb1, 0.1);
                const gillColor2Rgb = lightenRgb(capRgb1, 0.15);
                const gillColor3Rgb = lightenRgb(capRgb1, 0.2);
                const gillColor4Rgb = capRgb1;
                const gillDepth1Rgb = lightenRgb(capRgb1, 0.2);
                const gillDepth2Rgb = lightenRgb(capRgb1, 0.15);
                const gillDepth3Rgb = lightenRgb(capRgb1, 0.1);
                const gillDepth4Rgb = darkenRgb(capRgb1, 0.1);
                
                // Set CSS custom properties for gills (via ::before pseudo-element)
                // Note: CSS variables set on parent are inherited by pseudo-elements
                primary.style.setProperty('--mushroom-gill-color-1', `rgba(${gillColor1Rgb.r},${gillColor1Rgb.g},${gillColor1Rgb.b},0.5)`);
                primary.style.setProperty('--mushroom-gill-color-2', `rgba(${gillColor2Rgb.r},${gillColor2Rgb.g},${gillColor2Rgb.b},0.35)`);
                primary.style.setProperty('--mushroom-gill-color-3', `rgba(${gillColor3Rgb.r},${gillColor3Rgb.g},${gillColor3Rgb.b},0.3)`);
                primary.style.setProperty('--mushroom-gill-color-4', `rgba(${gillColor4Rgb.r},${gillColor4Rgb.g},${gillColor4Rgb.b},0.4)`);
                primary.style.setProperty('--mushroom-gill-depth-1', `rgba(${gillDepth1Rgb.r},${gillDepth1Rgb.g},${gillDepth1Rgb.b},0.6)`);
                primary.style.setProperty('--mushroom-gill-depth-2', `rgba(${gillDepth2Rgb.r},${gillDepth2Rgb.g},${gillDepth2Rgb.b},0.7)`);
                primary.style.setProperty('--mushroom-gill-depth-3', `rgba(${gillDepth3Rgb.r},${gillDepth3Rgb.g},${gillDepth3Rgb.b},0.8)`);
                primary.style.setProperty('--mushroom-gill-depth-4', `rgba(${gillDepth4Rgb.r},${gillDepth4Rgb.g},${gillDepth4Rgb.b},0.8)`);
                
                // Stem stays light/beige colored (no change needed)
                if (secondaries.length > 0) {
                    const stem = secondaries[0];
                    stem.style.background = `linear-gradient(90deg, 
                        rgba(240,230,220,0.9) 0%,
                        rgba(250,245,240,0.95) 20%,
                        rgba(255,255,255,1) 50%,
                        rgba(250,245,240,0.95) 80%,
                        rgba(240,230,220,0.9) 100%)`;
                }
                
                // Spots stay dark (keep original dark color)
                for (let i = 1; i < secondaries.length; i++) {
                    const spot = secondaries[i];
                    spot.style.background = `radial-gradient(circle, rgba(50,30,20,0.9) 0%, rgba(30,20,15,0.8) 50%, rgba(20,15,10,0.6) 100%)`;
                }
            } else if (set.isMaple) {
                // Maple-specific coloring: leaves get natural autumn colors with vein patterns
                const leafColor = color.colors[0];
                const leafColor2 = color.colors[1] || leafColor;
                
                // Convert hex to RGB for natural color mixing
                const hexToRgb = function(hex) {
                    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
                    return result ? {
                        r: parseInt(result[1], 16),
                        g: parseInt(result[2], 16),
                        b: parseInt(result[3], 16)
                    } : null;
                };
                
                // Lighten function - increases brightness while maintaining color character
                const lightenRgb = function(rgb, amount) {
                    return {
                        r: Math.min(255, Math.floor(rgb.r + (255 - rgb.r) * amount)),
                        g: Math.min(255, Math.floor(rgb.g + (255 - rgb.g) * amount)),
                        b: Math.min(255, Math.floor(rgb.b + (255 - rgb.b) * amount))
                    };
                };
                
                const rgb1 = hexToRgb(leafColor);
                const rgb2 = hexToRgb(leafColor2);
                
                // Keep the palette colours as they are, so the leaves match the Maple scene
                const lightRgb1 = lightenRgb(rgb1, 0);
                const lightRgb2 = lightenRgb(rgb2, 0);
                const lightLeafColor = `rgb(${lightRgb1.r}, ${lightRgb1.g}, ${lightRgb1.b})`;
                const lightLeafColor2 = `rgb(${lightRgb2.r}, ${lightRgb2.g}, ${lightRgb2.b})`;
                
                // Set CSS variables for SVG gradient
                primary.style.setProperty('--maple-color1', lightLeafColor);
                primary.style.setProperty('--maple-color2', lightLeafColor2);
                
                // Create lighter edge/center colors for fallback background styling
                const edgeR = Math.floor((lightRgb1.r + 140) / 2);
                const edgeG = Math.floor((lightRgb1.g + 100) / 2);
                const edgeB = Math.floor((lightRgb1.b + 70) / 2);
                const edgeColor = `rgb(${edgeR}, ${edgeG}, ${edgeB})`;
                const centerR = Math.min(255, Math.floor(lightRgb1.r * 1.4));
                const centerG = Math.min(255, Math.floor(lightRgb1.g * 1.3));
                const centerB = Math.min(255, Math.floor(lightRgb1.b * 1.2));
                const centerColor = `rgb(${centerR}, ${centerG}, ${centerB})`;
                
                // Fallback layered gradients (in case SVG vars not applied)
                const baseGradient = `radial-gradient(ellipse at 50% 45%, ${centerColor} 0%, ${lightLeafColor} 25%, ${lightLeafColor2} 50%, ${lightLeafColor} 75%, ${edgeColor} 100%)`;
                const veinGradient1 = `linear-gradient(180deg, transparent 0%, ${lightLeafColor2} 15%, transparent 30%, ${lightLeafColor} 50%, transparent 70%, ${lightLeafColor2} 85%, transparent 100%)`;
                const veinGradient2 = `linear-gradient(90deg, transparent 0%, ${lightLeafColor} 20%, transparent 40%, ${lightLeafColor2} 60%, transparent 80%, ${lightLeafColor} 100%)`;
                primary.style.background = `${veinGradient2}, ${veinGradient1}, ${baseGradient}`;
                primary.style.backgroundBlendMode = 'multiply, overlay, normal';
            } else {
                // Default: Apply primary element gradient
                const gradient = `radial-gradient(circle at 30% 30%, rgba(255,255,255,0.8), ${color.colors[0]} 60%, ${color.colors[1] || color.colors[0]})`;
                primary.style.background = gradient;

                // Apply colors to secondary elements
                secondaries.forEach(secondary => {
                    secondary.style.background = color.colors[0];
                });
            }
        };

        // Birth: Create new shape set
        this.birth = function(count, currentCount, maxCapacity) {
            const defaultMaxCapacity = Constants.MAX_CAPACITY_MULTIPLIER * DEFAULT_THRESHOLD_X;
            const maxShapes = maxCapacity || defaultMaxCapacity;
            const birthCount = currentCount || 0;
            
            // Remove oldest shapes if we're at or over capacity
            const shapesToRemove = Math.max(0, (self.shapeSets.length + count) - maxShapes);
            if (shapesToRemove > 0) {
                this.end(shapesToRemove);
            }
            
            for (let i = 0; i < count; i++) {
                const shapeSet = self.createShapeSet(birthCount);
                self.shapeSets.push(shapeSet);
            }
            if (self.shapeSets.length > 0 && !animationFrameId) {
                updatePhysics();
            }
        };

        // Check and update shapes based on their age (birthCount + X threshold)
        this.updateShapeAging = function(currentCount, thresholdX) {
            const X = thresholdX || DEFAULT_THRESHOLD_X;
            self.shapeSets.forEach(set => {
                // If shape's age (currentCount - birthCount) reaches X, remove grayscale
                const shapeAge = currentCount - set.birthCount;
                if (shapeAge >= X && set.primaryElement.style.filter && set.primaryElement.style.filter.includes('grayscale')) {
                    // Shape has aged enough - remove grayscale and apply color
                    const color = getRandomColor(set);
                    applyColor(set, color);
                }
            });
        };

        // End: Remove shape sets - simple fade out
        this.end = function(count) {
            const toRemove = Math.min(count, self.shapeSets.length);
            for (let i = 0; i < toRemove; i++) {
                const set = self.shapeSets.shift();
                if (set) {
                    const primary = set.primaryElement;
                    const secondaries = set.secondaryElements;

                    // Simple fade out
                    primary.style.transition = 'opacity 1.2s cubic-bezier(0.4, 0, 0.2, 1)';
                    primary.style.opacity = '0';

                    secondaries.forEach(secondary => {
                        secondary.style.transition = 'opacity 1s cubic-bezier(0.4, 0, 0.2, 1)';
                        secondary.style.opacity = '0';
                    });

                    const fadeOutDuration = Constants.FADE_OUT_DURATION || 1500;
                    setTimeout(() => {
                        primary.remove();
                        secondaries.forEach(secondary => secondary.remove());
                    }, fadeOutDuration);
                }
            }
        };

        // Color: Apply color effect
        // If count is -1, apply color to all shape sets that have aged enough with cascading wave effect
        this.color = function(count, currentCount, thresholdX) {
            const X = thresholdX || DEFAULT_THRESHOLD_X;
            const countParam = currentCount || 0;
            
            if (count === -1) {
                // Color wave: apply color to ALL shape sets that have aged enough with cascading effect
                const agedSets = [];
                self.shapeSets.forEach(set => {
                    const shapeAge = countParam - set.birthCount;
                    if (shapeAge >= X) {
                        agedSets.push(set);
                    }
                });
                
                // Shuffle sets for random cascading order
                const shuffledSets = agedSets.sort(() => Math.random() - 0.5);
                
                // Create background ripple circles effect
                const body = document.body;
                if (body) {
                    // Get a random color from the palette for the ripple effect
                    const randomColor = colorPalette[Math.floor(Math.random() * colorPalette.length)];
                    const rippleColor = randomColor.colors[0];
                    const rgb = hexToRgb(rippleColor);
                    
                    // Create container for ripples
                    const rippleContainer = document.createElement('div');
                    rippleContainer.className = 'color-wave-ripples';
                    rippleContainer.style.cssText = `
                        position: fixed;
                        top: 0;
                        left: 0;
                        width: 100%;
                        height: 100%;
                        pointer-events: none;
                        z-index: -1;
                        overflow: hidden;
                    `;
                    body.appendChild(rippleContainer);
                    
                    // Get center of screen
                    const centerX = window.innerWidth / 2;
                    const centerY = window.innerHeight / 2;
                    
                    // Create 3-4 ripple circles with staggered timing
                    const numRipples = 3 + Math.floor(Math.random() * 2); // 3 or 4 ripples
                    const maxRadius = Math.max(window.innerWidth, window.innerHeight) * 0.8;
                    
                    for (let i = 0; i < numRipples; i++) {
                        const ripple = document.createElement('div');
                        ripple.className = 'color-wave-ripple';
                        const delay = i * 150; // Stagger each ripple by 150ms
                        const size = 20; // Starting size
                        
                        ripple.style.cssText = `
                            position: absolute;
                            left: ${centerX}px;
                            top: ${centerY}px;
                            width: ${size}px;
                            height: ${size}px;
                            margin-left: -${size/2}px;
                            margin-top: -${size/2}px;
                            border-radius: 50%;
                            border: 2px solid rgba(${rgb}, 0.4);
                            background: radial-gradient(circle, rgba(${rgb}, 0.15) 0%, transparent 70%);
                            transform: scale(0);
                            animation: ripple-expand ${1.4 + i * 0.15}s cubic-bezier(0.4, 0, 0.2, 1) ${delay}ms forwards;
                        `;
                        rippleContainer.appendChild(ripple);
                    }
                    
                    // Remove container after animation completes
                    // Formula: last delay + last animation duration
                    // Last delay = (numRipples - 1) * 150
                    // Last duration = (1.4 + (numRipples - 1) * 0.15) * 1000 = 1400 + (numRipples - 1) * 150
                    const totalDuration = (numRipples - 1) * 150 + (1400 + (numRipples - 1) * 150);
                    
                    // Apply cascading color wave when ripple effect ends
                    setTimeout(() => {
                        shuffledSets.forEach((set, index) => {
                            setTimeout(() => {
                                const color = getRandomColor(set);
                                applyColor(set, color);
                                
                                // Add temporary pulse animation during color wave
                                const primary = set.primaryElement;
                                const secondaries = set.secondaryElements;
                                const allElements = [primary, ...secondaries];
                                
                                allElements.forEach(element => {
                                    if (element) {
                                        // Add pulse class temporarily
                                        element.classList.add('color-wave-pulse');
                                        setTimeout(() => {
                                            element.classList.remove('color-wave-pulse');
                                        }, 800);
                                    }
                                });
                            }, index * 50); // 50ms delay between each element for cascading effect
                        });
                    }, totalDuration);
                    
                    // Remove ripple container after animation completes
                    setTimeout(() => {
                        if (rippleContainer.parentNode) {
                            rippleContainer.parentNode.removeChild(rippleContainer);
                        }
                    }, totalDuration);
                } else {
                    // No ripple effect, apply color wave immediately
                    shuffledSets.forEach((set, index) => {
                        setTimeout(() => {
                            const color = getRandomColor(set);
                            applyColor(set, color);
                            
                            // Add temporary pulse animation during color wave
                            const primary = set.primaryElement;
                            const secondaries = set.secondaryElements;
                            const allElements = [primary, ...secondaries];
                            
                            allElements.forEach(element => {
                                if (element) {
                                    // Add pulse class temporarily
                                    element.classList.add('color-wave-pulse');
                                    setTimeout(() => {
                                        element.classList.remove('color-wave-pulse');
                                    }, 800);
                                }
                            });
                        }, index * 50); // 50ms delay between each element for cascading effect
                    });
                }
            } else {
                // Apply color to specified number of shape sets that have aged enough
                let colored = 0;
                for (let i = 0; i < self.shapeSets.length && colored < count; i++) {
                    const set = self.shapeSets[i];
                    const shapeAge = countParam - set.birthCount;
                    // Only color shapes that have aged enough
                    if (shapeAge >= X) {
                        const color = getRandomColor(set);
                        applyColor(set, color);
                        colored++;
                    }
                }
            }
        };

        // Remove grayscale from all shape sets and apply colors (for first color activation)
        this.removeGrayscaleFromAll = function(currentCount, thresholdX) {
            colorActivated = true; // Mark that color has been activated
            const X = thresholdX || DEFAULT_THRESHOLD_X;
            self.shapeSets.forEach(set => {
                // Only remove grayscale from shapes that have aged enough (birthCount + X)
                const shapeAge = currentCount - set.birthCount;
                if (shapeAge >= X) {
                    // Apply random color to each shape set (this also removes grayscale)
                    const color = getRandomColor(set);
                    applyColor(set, color);
                }
            });
        };

        // Pulse: Apply pulse animation to shapes that have aged enough
        this.pulse = function(count, currentCount, thresholdX) {
            const X = thresholdX || DEFAULT_THRESHOLD_X;
            const countParam = currentCount || 0;
            let pulsed = 0;
            
            for (let i = 0; i < self.shapeSets.length && pulsed < count; i++) {
                const set = self.shapeSets[i];
                const shapeAge = countParam - set.birthCount;
                // Only apply pulse to shapes that have aged enough
                if (shapeAge >= X) {
                    // Remove inline transform styles that might interfere with CSS animations
                    // Different themes set different transforms during birth that need to be cleared
                    if (set.primaryElement.style.transform) {
                        const currentTransform = set.primaryElement.style.transform;
                        
                        // For pearls: preserve rotation, store in CSS variable
                        if (set.isPearl) {
                            const rotationMatch = currentTransform.match(/rotate\(([^)]+)\)/);
                            if (rotationMatch) {
                                set.primaryElement.style.setProperty('--pearl-rotation', rotationMatch[1]);
                            }
                        }
                        // For maple: preserve rotation, store in CSS variable (though pulse doesn't use transform)
                        else if (set.isMaple) {
                            const rotationMatch = currentTransform.match(/rotate\(([^)]+)\)/);
                            if (rotationMatch) {
                                set.primaryElement.style.setProperty('--maple-rotation', rotationMatch[1]);
                            }
                        }
                        // For jellyfish: preserve translateY if present (though CSS animations handle movement)
                        // Clear inline transform to allow CSS animation to control it
                        else if (set.isJellyfish) {
                            // Jellyfish uses CSS animations for movement, so clear inline transform
                            // The CSS animation will handle both scale and position
                        }
                        // For mushrooms and fireflies: just clear the transform
                        // (mushrooms already handled, fireflies just have scale)
                        
                        // Clear inline transform to allow CSS animation to control it
                        set.primaryElement.style.transform = '';
                    }
                    set.primaryElement.classList.add('aurora-pulse');
                    set.secondaryElements.forEach(secondary => {
                        // For mushrooms, spots have rotation set inline - preserve it via CSS variable
                        if (set.isMushroom && secondary.style.transform) {
                            const transformMatch = secondary.style.transform.match(/rotate\(([^)]+)\)/);
                            if (transformMatch) {
                                // Store rotation in CSS variable for pulse animation to use
                                secondary.style.setProperty('--spot-rotation', transformMatch[1]);
                            }
                            // Clear inline transform to allow CSS animation
                            secondary.style.transform = '';
                        } else if (secondary.style.transform) {
                            // For other themes, clear transforms from birth
                            secondary.style.transform = '';
                        }
                        secondary.classList.add('aurora-pulse');
                    });
                    pulsed++;
                }
            }
        };


        // Reset all visuals - gracefully fade out all shapes
        this.reset = function() {
            const totalShapes = self.shapeSets.length;
            
            // Fade out all shapes gracefully
            const allSets = self.shapeSets.slice(); // Create a copy to avoid modification during iteration
            allSets.forEach(set => {
                if (set) {
                    const primary = set.primaryElement;
                    const secondaries = set.secondaryElements;

                    // Apply fade out transition
                    primary.style.transition = 'opacity 0.5s ease-out, transform 0.5s ease-out';
                    primary.style.opacity = '0';
                    primary.style.transform = 'scale(0)';

                    secondaries.forEach(secondary => {
                        secondary.style.transition = 'opacity 0.5s ease-out';
                        secondary.style.opacity = '0';
                    });

                    // Remove from DOM after fade completes
                    setTimeout(() => {
                        if (primary && primary.parentNode) {
                            primary.remove();
                        }
                        secondaries.forEach(secondary => {
                            if (secondary && secondary.parentNode) {
                                secondary.remove();
                            }
                        });
                    }, 500);
                }
            });
            
            // Clear the array after initiating all fade-outs
            self.shapeSets.length = 0;
            colorActivated = false; // Reset color activation flag
            if (animationFrameId) {
                cancelAnimationFrame(animationFrameId);
                animationFrameId = null;
            }
        };

        // Get visual status information
        this.getHint = function(countCorrect, countWrong, countSkip, thresholdX) {
            const X = thresholdX || DEFAULT_THRESHOLD_X;
            const totalCount = countCorrect;
            const wrongOrSkipAtThreshold = countWrong >= X || countSkip >= X;

            // Calculate when next shape will color (age >= X)
            const calculateNextColorTime = function(currentCount) {
                if (self.shapeSets.length === 0) {
                    // No shapes yet - first shape will color X answers after its birth
                    // First shape is born at currentCount + 1 (next answer)
                    // It will color at (currentCount + 1) + X = currentCount + X + 1
                    return currentCount + X + 1;
                }
                // Find the shape that will color next based on age calculation
                // A shape colors when currentCount - birthCount >= X
                // So it colors when currentCount >= birthCount + X
                let nextColorTime = Infinity;
                self.shapeSets.forEach(set => {
                    const colorTime = set.birthCount + X;
                    // Only consider shapes that haven't colored yet (age < X)
                    const shapeAge = currentCount - set.birthCount;
                    if (shapeAge < X && colorTime < nextColorTime) {
                        nextColorTime = colorTime;
                    }
                });
                // If we found a shape that will color, return that time
                if (nextColorTime !== Infinity) {
                    return nextColorTime;
                }
                // All existing shapes have colored or will color before this point
                // Next new shape will color X answers after birth
                return currentCount + X + 1;
            };

            // Calculate next threshold and progress
            const calculateNextThreshold = function(currentCount) {
                if (currentCount < 2 * X) {
                    // Colors unlock at 2X, not X
                    return { threshold: 2 * X, effect: 'Colors' };
                } else if (currentCount < 3 * X) {
                    return { threshold: 3 * X, effect: 'Pulse' };
                } else if (currentCount < 4 * X) {
                    return { threshold: 4 * X, effect: 'Wave' };
                } else {
                    // After 4X, next threshold is next multiple of X
                    const nextMultiple = Math.ceil((currentCount + 1) / X) * X;
                    return { threshold: nextMultiple, effect: 'Wave' };
                }
            };

            if (wrongOrSkipAtThreshold) {
                const remaining = X - Math.max(countWrong, countSkip);
                const wrongOrSkip = Math.max(countWrong, countSkip);
                
                if (remaining === 0) {
                    return {
                        message: 'Reset Warning',
                        description: 'Next wrong/skip resets all effects',
                        type: 'warning',
                        progress: 1.0
                    };
                } else {
                    const progress = wrongOrSkip / X;
                    return {
                        message: 'Reset Warning',
                        description: `${remaining} more until reset (${wrongOrSkip}/${X})`,
                        type: 'warning',
                        progress: progress
                    };
                }
            }

            // Calculate current state and next threshold
            const next = calculateNextThreshold(totalCount);
            const remaining = next.threshold - totalCount;

            if (totalCount === 0) {
                return {
                    message: 'Starting',
                    description: 'New elements appear with each correct answer',
                    type: 'info',
                    progress: 0
                };
            } else if (totalCount < 2 * X) {
                // Before color phase (2X): calculate when next shape will actually color
                const nextColorTime = calculateNextColorTime(totalCount);
                const answersUntilColor = nextColorTime - totalCount;
                
                // Check if any shapes have already colored (based on age, not filter state)
                let hasColoredShapes = false;
                self.shapeSets.forEach(set => {
                    const shapeAge = totalCount - set.birthCount;
                    // Shape has colored if its age >= X
                    if (shapeAge >= X) {
                        hasColoredShapes = true;
                    }
                });
                
                const remainingForPhase = (2 * X) - totalCount;
                const progress = totalCount / (2 * X);
                
                if (hasColoredShapes) {
                    // Shapes are already coloring through aging - clarify that colors work, but color phase enhances them
                    if (remainingForPhase > 1) {
                        return {
                            message: 'Colors Active',
                            description: `${remainingForPhase} more until color phase (enhanced effects)`,
                            type: 'info',
                            progress: progress
                        };
                    } else {
                        return {
                            message: 'Colors Active',
                            description: '1 more until color phase (enhanced effects)',
                            type: 'info',
                            progress: progress
                        };
                    }
                } else {
                    // No shapes have colored yet - show when first will color
                    if (answersUntilColor > 1) {
                        return {
                            message: 'Building',
                            description: `${answersUntilColor} more until first elements color`,
                            type: 'info',
                            progress: progress
                        };
                    } else {
                        return {
                            message: 'Almost There',
                            description: '1 more until first elements color',
                            type: 'info',
                            progress: progress
                        };
                    }
                }
            } else if (totalCount >= 2 * X && totalCount < 3 * X) {
                // Phase 2: Color Change - shapes age to color after X answers from birth
                const remaining = (3 * X) - totalCount;
                const progress = (totalCount - 2 * X) / X;
                return {
                    message: 'Colors Active',
                    description: `Color after ${X} answers. ${remaining} more until pulse`,
                    type: 'info',
                    progress: progress
                };
            } else if (totalCount >= 3 * X && totalCount < 4 * X) {
                // Phase 3: Pulse Effect - shapes continue to be created
                const remaining = (4 * X) - totalCount;
                const progress = (totalCount - 3 * X) / X;
                return {
                    message: 'Pulse Active',
                    description: `Aged elements pulse. ${remaining} more until color wave`,
                    type: 'info',
                    progress: progress
                };
            } else if (totalCount >= 4 * X) {
                // Phase 4+: Color Wave (every X correct answers) - shapes continue to be created
                const waveCount = Math.floor((totalCount - 4 * X) / X) + 1;
                const progress = ((totalCount - 4 * X) % X) / X;
                const nextWaveRemaining = remaining;
                return {
                    message: `Color Wave ${waveCount}`,
                    description: nextWaveRemaining > 0 ? `${nextWaveRemaining} more until next color wave` : 'Next color wave colors all aged',
                    type: 'info',
                    progress: progress
                };
            }

            // Fallback (shouldn't reach here)
            return {
                message: 'Building',
                description: `${remaining} more correct answer${remaining === 1 ? '' : 's'} for ${next.effect}`,
                type: 'info',
                progress: 0.5
            };
        };

        // Handle window resize
        window.addEventListener('resize', function() {
            self.shapeSets.forEach(set => {
                const primary = set.primaryElement;
                const rect = primary.getBoundingClientRect();
                let x = Number.parseFloat(primary.style.left);
                let y = Number.parseFloat(primary.style.top);

                // For jellyfish, use base size for boundary checks to account for CSS scale animations
                let checkWidth, checkHeight;
                if (set.isJellyfish && set.bellSize) {
                    const bellWidth = set.bellSize * 1.2;
                    const bellHeight = set.bellSize * 0.7;
                    checkWidth = bellWidth;
                    checkHeight = bellHeight;
                } else {
                    checkWidth = rect.width;
                    checkHeight = rect.height;
                }

                // Use theme-specific padding if available
                const themeName = set.isJellyfish ? 'jellyfish' : 
                                 set.isFirefly ? 'firefly' :
                                 set.isMaple ? 'maple' :
                                 set.isMushroom ? 'mushroom' :
                                 set.isPearl ? 'pearl' : null;
                const bounds = getAdjustedBounds(themeName);
                const maxX = bounds.padding + bounds.width;
                const maxY = bounds.padding + bounds.height;
                const minX = bounds.padding;
                const minY = bounds.padding;
                
                if (x + checkWidth > maxX) {
                    primary.style.left = (maxX - checkWidth) + 'px';
                }
                if (x < minX) {
                    primary.style.left = minX + 'px';
                }
                if (y + checkHeight > maxY) {
                    primary.style.top = (maxY - checkHeight) + 'px';
                }
                if (y < minY) {
                    primary.style.top = minY + 'px';
                }
            });
        });

        this.prefersReducedMotion = function() {
            return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
        };

        this.trackSceneTimeout = function(timeoutId) {
            this.sceneTimeoutIds.push(timeoutId);
            return timeoutId;
        };

        this.clearSceneTimers = function() {
            if (this.sceneAnimationFrameId) {
                cancelAnimationFrame(this.sceneAnimationFrameId);
                this.sceneAnimationFrameId = null;
            }
            this.sceneTimeoutIds.forEach(function(timeoutId) {
                clearTimeout(timeoutId);
            });
            this.sceneTimeoutIds = [];
            if (this.sceneResizeObserver) {
                this.sceneResizeObserver.disconnect();
                this.sceneResizeObserver = null;
            }
        };

        // Create an SVG element for a scene, set its attributes, and append it to a parent
        this.sceneEl = function(tag, attrs, parent) {
            const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
            Object.keys(attrs || {}).forEach(function(name) {
                node.setAttribute(name, String(attrs[name]));
            });
            if (parent) {
                parent.appendChild(node);
            }
            return node;
        };

        this.sceneRand = function(min, max) {
            return min + Math.random() * (max - min);
        };

        // Run a scene step once after a delay. Cleared when the scene stops or is redrawn.
        this.sceneAfter = function(delayMs, step) {
            if (this.prefersReducedMotion()) {
                return;
            }
            const timeoutId = setTimeout(function() {
                self.sceneTimeoutIds = self.sceneTimeoutIds.filter(function(id) {
                    return id !== timeoutId;
                });
                step();
            }, delayMs);
            this.sceneTimeoutIds.push(timeoutId);
        };

        // A random pause between scene events, so events never fall into a rhythm
        this.scenePause = function() {
            return self.sceneRand(
                Constants.SCENE_EVENT_PAUSE_MIN_MS || 1500,
                Constants.SCENE_EVENT_PAUSE_MAX_MS || 7000
            );
        };

        // Play a one-off animation on a scene element
        this.sceneAnimate = function(node, keyframes, options) {
            if (!node || !node.animate || this.prefersReducedMotion()) {
                return null;
            }
            return node.animate(keyframes, options);
        };

        // Keep sending waves of wind or current across the scene at random intervals.
        // Each wave has its own strength, speed, direction, and reach, and every mover
        // ({ node, x, flex }) leans as the wave passes it and then settles.
        this.sceneSweepLoop = function(movers, width, options) {
            const sweep = function() {
                const strength = self.sceneRand(options.strengthMin, options.strengthMax);
                const speed = self.sceneRand(options.speedMin, options.speedMax);
                const duration = self.sceneRand(options.durationMin, options.durationMax);
                const direction = (Math.random() < (options.reverseChance || 0)) ? -1 : 1;
                const from = self.sceneRand(-0.3, 0.45) * width;
                const to = from + self.sceneRand(0.45, 1.3) * width;
                const edge = width * 0.12;
                movers.forEach(function(mover) {
                    const reach = Math.min(1, (mover.x - from) / edge, (to - mover.x) / edge);
                    if (reach <= 0) {
                        return;
                    }
                    const angle = direction * strength * reach * mover.flex * self.sceneRand(0.7, 1.15);
                    const skew = -angle * (options.skew || 0);
                    const pose = function(amount) {
                        return 'rotate(' + (angle * amount).toFixed(2) + 'deg) skewX(' + (skew * amount).toFixed(2) + 'deg)';
                    };
                    self.sceneAnimate(mover.node, [
                        { transform: pose(0) },
                        { transform: pose(1), offset: 0.32 },
                        { transform: pose(0.5), offset: 0.55 },
                        { transform: pose(0.78), offset: 0.72 },
                        { transform: pose(0) }
                    ], {
                        duration: duration * self.sceneRand(0.9, 1.15),
                        delay: (direction > 0 ? mover.x : width - mover.x) / speed,
                        easing: 'ease-in-out'
                    });
                });
                self.sceneAfter(width / speed + duration * 1.15 + self.scenePause(), sweep);
            };
            this.sceneAfter(this.scenePause() * 0.4, sweep);
        };

        // Scenes are drawn for a reference height and scaled to the host height
        this.sceneScale = function(height) {
            const reference = Constants.SCENE_SIZE_REFERENCE || 80;
            const minScale = Constants.SCENE_SCALE_MIN || 0.6;
            const maxScale = Constants.SCENE_SCALE_MAX || 1.25;
            return Math.max(minScale, Math.min(maxScale, height / reference));
        };

        // Mount a scene drawn in the host's own pixel size, and redraw it when the host resizes.
        // draw(svg, width, height) builds the scene; motion comes from the theme's CSS.
        this.mountScene = function(container, name, draw) {
            this.stopScene();
            this.sceneContainer = container || null;
            if (!this.sceneContainer) {
                return;
            }
            container.setAttribute('data-scene', name);

            let lastWidth = 0;
            let lastHeight = 0;
            const render = function() {
                if (self.sceneContainer !== container) {
                    return;
                }
                const width = Math.round(container.clientWidth);
                const height = Math.round(container.clientHeight);
                if (!width || !height || (width === lastWidth && height === lastHeight)) {
                    return;
                }
                lastWidth = width;
                lastHeight = height;
                self.sceneTimeoutIds.forEach(function(timeoutId) {
                    clearTimeout(timeoutId);
                });
                self.sceneTimeoutIds = [];
                container.innerHTML = '';
                const svg = self.sceneEl('svg', {
                    'class': 'theme-scene-svg ' + name + '-scene',
                    viewBox: '0 0 ' + width + ' ' + height,
                    'aria-hidden': 'true'
                }, container);
                svg.style.setProperty('--scene-rise', (-height) + 'px');
                draw(svg, width, height);
            };

            render();
            if (global.ResizeObserver) {
                this.sceneResizeObserver = new global.ResizeObserver(render);
                this.sceneResizeObserver.observe(container);
            }
        };

        this.startScene = function(container) {
            this.stopScene();
            this.sceneContainer = container || null;
        };

        this.stopScene = function() {
            this.clearSceneTimers();
            if (this.sceneContainer) {
                this.sceneContainer.innerHTML = '';
                this.sceneContainer.removeAttribute('data-scene');
            }
            this.sceneContainer = null;
        };
    };

    // Export
    global.OceanOfMaya.VisualThemes.BaseTheme = BaseTheme;

})(typeof window !== 'undefined' ? window : this);

