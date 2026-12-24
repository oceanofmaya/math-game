# Changelog

## Version 1

### 1.3.9 - 2026-12-23

#### UI/UX Improvements

- Cleared the previous answer after a wrong submission so the player can try again or skip

### 1.3.8 - 2026-12-23

#### UI/UX Improvements

- Reduced the maximum size of visual theme elements so they cover questions less, especially on phones with many elements
- Made floating theme elements slightly more transparent so questions stay easier to read

#### Documentation

- Updated theme docs and README screenshots for the smaller, slightly more transparent elements

### 1.3.7 - 2026-12-23

#### UI/UX Improvements

- Compacted the layout: operations sit in Question, Min / Max uses a pencil icon, and a small Math Game heading sits above Mode
- Restyled Mode as a Game / Preview choice, with How to Play behind ? on the right
- Moved ♪ next to the Theme dropdown, and stacked the timed clock and Reset on the right of Score
- Restyled the Theme dropdown and control icons, and kept the Theme dropdown from stretching on phones

#### Accessibility Improvements

- Raised text and control contrast to WCAG AA, and made questions, score, and timer easier for screen readers

#### Documentation

- Updated README screenshots for the current layout

### 1.3.6 - 2026-12-22

#### UI/UX Improvements

- Kept Score at the top on phones so it lines up with Effects

### 1.3.5 - 2026-12-22

#### UI/UX Improvements

- Fixed uneven padding and stretched keypad keys on phones
- Shortened the Question panel and centered Score on small screens

### 1.3.4 - 2026-12-22

#### UI/UX Improvements

- Compacted the layout: Mode, Theme, and Operation stack above Effects and Score, then Question and Answer with the keypad
- Hid the visible Math Game heading, kept Mode as the top fieldset, and showed Math Game with the version in the footer
- Moved Min / Max Number behind a settings icon on Operation and showed the active range in Question
- Hid Score in Sample while keeping the current score, and kept the timer in Mode
- Made icon buttons square and the same size, showed Enter an answer as plain hint text, and kept Correct visible for 2 seconds

#### Documentation

- Updated How to Play, feature docs, and README screenshots for the current layout

### 1.3.3 - 2026-12-22

#### Bug Fixes

- Made combined wrong and skip counts reset visuals at 5, and kept a correct answer from carrying those misses forward
- Kept jellyfish tentacles attached below the bell when the page is scrolled

#### UI/UX Improvements

- Explained visual reset in How to Play and showed Effects warnings as misses approach that reset
- Updated answer feedback to Correct, Not quite, Enter an answer, and Press ✓ to submit
- Gave the answer message more space above it and a tinted gradient background

#### Documentation

- Added a root AGENTS.md that points to the repository coding guidelines

### 1.3.2 - 2026-12-21

#### UI/UX Improvements

- Kept a reserved space for answer feedback so Correct and Oops messages do not change the layout height

#### Documentation

- Updated README screenshots for the current layout

### 1.3.1 - 2026-12-21

#### UI/UX Improvements

- Always showed the Keypad and removed Show/Hide so the panel is shorter
- Muted the Keypad number keys

#### Documentation

- Updated README screenshots for the current layout

### 1.3.0 - 2026-12-21

#### Features

- Added a scene for each visual theme in the Question fieldset, with varied timing so the scenes do not repeat in a fixed loop

#### UI/UX Improvements

- Matched the Maple theme leaves to the Maple scene
- Shortened the play controls so they fit better on phones
- Removed fieldset borders
- Added a Question fieldset in Sample to preview the theme scene

#### Documentation

- Updated README screenshots for the current layout

### 1.2.9 - 2026-12-21

#### UI/UX Improvements

- Simplified the start of a game and lightened the fieldset layout
- Kept the score, and paused timed mode, while in Sample

### 1.2.8 - 2026-12-21

#### UI/UX Improvements

- Wrapped the title and score in a fieldset labeled Math Game
- Kept the reset score visible in sample mode

#### Documentation

- Updated README screenshots for the current layout

### 1.2.7 - 2026-12-21

#### UI/UX Improvements

- Moved keypad backspace to the right, spanning both rows so the keys use two rows

### 1.2.6 - 2026-12-20

#### Features

- Added a Keypad panel with number keys for answering, especially on mobile
- Added Show/Hide for the Keypad panel, hidden by default

#### UI/UX Improvements

- Required choosing a theme before playing; Answer and Skip stay disabled until then
- Made keypad keys smaller with a distinct outlined style
- Muted the “Choose a theme to start playing” prompt

### 1.2.5 - 2026-12-20

#### UI/UX Improvements

- Matched play input and button heights

### 1.2.4 - 2026-12-20

#### UI/UX Improvements

- Added a Min/Max number range above the question
- Updated play controls and spacing

### 1.2.3 - 2026-12-20

#### UI/UX Improvements

- Updated favicon to a plus and minus icon
- Restacked game controls: operations stacked vertically beside question, answer, and max number
- Matched answer and max number input widths

### 1.2.2 - 2025-12-10

#### Bug Fixes

- Fixed shapes not moving after removing all shapes and adding new ones

### 1.2.1 - 2025-12-08

#### Code Organization

- Refactored code structure: extracted inline JavaScript and split CSS into modular files for improved maintainability

### 1.2.0 - 2025-11-21

#### Features

- Added robots.txt file for search engine crawler guidance
- Added sitemap.xml for improved SEO indexing

#### Bug Fixes

- Fixed pulse effect not working after count 20 for all visual themes (mushroom, pearl, jellyfish, firefly, maple)

#### Documentation

- Updated AGENTS.md with sitemap update guidelines

### 1.1.16 - 2025-11-17

#### Bug Fixes

- Fixed pulse effect not working for mushroom, pearl, firefly, and jellyfish themes

### 1.1.15 - 2025-11-15

#### Visual Improvements

- Preserved realistic mushroom effects (gills, textures, highlights) when mushrooms are colored

### 1.1.14 - 2025-11-15

#### Visual Improvements

- Enhanced mushroom theme with more realistic appearance: glossy caps, detailed gills, textured stems, and natural spot variations
- Improved animations for smoother, more organic movement

### 1.1.13 - 2025-11-12

#### Bug Fixes

- Fixed scrollbars appearing during visual element birth animations, especially with jellyfish theme in sample mode
- Fixed UI shifts caused by scrollbars when visual elements extend beyond viewport bounds
- Improved jellyfish theme visual effects to prevent viewport overflow

### 1.1.12 - 2025-11-12

#### Bug Fixes

- Reverted scrollbar fixes from version 1.1.6 that were causing UI issues

### 1.1.11 - 2025-11-12

#### Bug Fixes

- reverted scrollbar fixes from versions 1.1.8, 1.1.9, and 1.1.10 that were causing UI issues

### 1.1.7 - 2025-11-12

#### Updates

- Changed default operation from multiplication to mixed operations

### 1.1.6 - 2025-11-11

#### Bug Fixes

- Fixed scrollbars appearing and causing UI shifts when using maple theme

### 1.1.5 - 2025-11-11

#### Bug Fixes

- Fixed background color inconsistency when scrolling on mobile devices

### 1.1.4 - 2025-11-12

#### Bug Fixes

- Further improve mobile scroll behavior: reliably return to top after keyboard dismissal and preserve access to title/score while inputs are focused

### 1.1.3 - 2025-11-11

#### Bug Fixes

- Fixed mobile scroll behavior - title and score remain accessible when keyboard appears, and form reliably scrolls to top when keyboard is dismissed

### 1.1.2 - 2025-11-11

#### Bug Fixes

- Improved mobile scroll behavior - users can now manually scroll to top while keyboard is visible, and form automatically scrolls to top when keyboard is dismissed

### 1.1.1 - 2025-11-11

#### Bug Fixes

- Fixed mobile scroll issue - users can now scroll back to top after keyboard appears when focusing max number input

### 1.1.0 - 2025-11-11

#### Features

- Added Mixed Operations mode (±) - randomly selects from all four operations for each question, with dynamic operation symbol display
- Added Timed Mode (⏱) - answer as many questions as possible within a 5-minute time limit with timer display and session results

### 1.0.7 - 2025-11-11

#### Bug Fixes

- Fixed mode switching issue - MathGame counts now properly reset when switching from sample mode back to game mode

#### Audio Improvements

- Increased firefly theme music volume to 50% (from 30%) to compensate for the softer track

### 1.0.6 - 2025-11-11

#### UI/UX Improvements

- Fixed operation button alignment on mobile devices - active and inactive buttons now maintain consistent dimensions
- Improved button consistency across all button types (operation, submit, skip, reset, change max number) with consistent borders and box-sizing
- Cleaned up redundant CSS properties in button styling

#### Visual Effects Improvements

- Enhanced color wave ripple effect with more natural animation timing and smoother opacity fade
- Visual elements now change colors when ripple effect completes, creating a more cohesive visual experience
- Improved ripple animation with gradual opacity transitions and natural easing curves

### 1.0.5 - 2025-11-11

#### UI/UX Improvements

- Fixed mobile button alignment issue for mode toggle buttons (Game/Sample/Music/Help) - selected buttons now maintain consistent dimensions
- Ensured all mode buttons have consistent borders and box-sizing across all states and breakpoints

### 1.0.4 - 2025-11-11

#### UI/UX Improvements

- Fixed mobile button alignment issue for operation buttons - selected buttons now maintain consistent dimensions
- Enhanced fieldset borders with softer appearance and subtle shadow for better visual depth

### 1.0.3 - 2025-11-10

#### Improvements

- Increased music volume from 25% to 30% for better audio presence

### 1.0.2 - 2025-11-10

#### Accessibility Improvements

- Added keyboard navigation support for all interactive elements
- Improved color contrast to meet WCAG AA standards
- Added ARIA labels and roles for screen reader support
- Added visible focus indicators for keyboard navigation
- Added support for reduced motion preferences

### 1.0.1 - 2025-11-10

#### Bug Fixes

- Fixed hint system not resetting when visuals reset after 5 wrong/skip answers
- Fixed visual reset logic to trigger when total wrong + skip reaches X (5), not when either individually reaches X
- Fixed double-increment bug where wrong/skip/correct counts were incremented twice (once in MathGame, once in Visual Manager)

#### UI/UX Improvements

- Enhanced color wave with cascading animation (50ms delays) and pulse effects, plus background ripple circles

### 1.0.0 - 2025-11-08

Initial release of Math Game - an interactive math practice tool with engaging visual feedback.

#### Features

- Core math game with configurable number range (supports addition, subtraction, multiplication, and division)
- **Duplicate Question Prevention**: Intelligent question generation system that avoids recently asked questions
  - Dynamic history size based on operation type and maximum number range
  - Ensures variety by tracking last N questions (75% of possible questions, with bounds)
  - Normalizes commutative operations (addition, multiplication) to treat `3+5` and `5+3` as the same
  - Automatically resets history when operation or max factor changes
- Answer validation with correct/wrong/skip tracking
- Visual theme system framework for extensible visual effects
- Five visual themes:
  - **Jellyfish**: Organic jellyfish with flowing tentacles and graceful floating motion, enhanced bell pulsing
  - **Firefly**: Warm, bioluminescent orbs with organic wandering movement and individual pulsing rhythms
  - **Pearl**: Iridescent pearls with rolling and bouncing physics, inspired by natural pearls
  - **Mushroom**: Natural, earthy mushrooms with gentle swaying motion, organic growth effects, and enhanced pulse animations
  - **Maple**: Autumnal maple leaves with SVG-based 5-lobed design (40-95px), sophisticated multi-layered breeze physics for graceful full-screen movement, magical fast rotation (0.4-1.6 deg/frame), enhanced visual details (radial gradients, texture overlays, detailed vein structure), and natural autumn color palette with dynamic RGB mixing
- All themes follow the same base theme architecture and support the full lifecycle (birth, color, pulse, wave)
- All themes support the grayscale-to-color aging system and capacity management (3X maximum)
- Elements fade out smoothly when removed due to capacity management or wrong answers
- **Collision Detection**: Visual elements automatically detect collisions and bounce off each other, similar to edge bouncing, creating natural physics interactions
- **Sample Mode**: Interactive testing mode for visual themes
  - Toggle between game mode and sample mode using buttons
  - Supports 1-20 visual elements simultaneously (controlled by dropdown)
  - Buttons to test each lifecycle stage (Birth, Age, Color, Pulse, Color Wave, Kill, Reset)
  - Allows independent testing of visual effects without playing the game
  - Theme switching works seamlessly in sample mode
- Dynamic hint system informing users about upcoming visual effects
- **Sound System**: Theme music for each visual theme
  - Unique ambient music tracks for Jellyfish, Firefly, Pearl, Mushroom, and Maple themes
  - Calming, nature-inspired music that loops seamlessly
  - Music plays automatically when themes are selected (after user interaction)
  - Volume controlled at 25% for non-intrusive background ambiance
- Reset functionality
- Responsive design optimized for mobile and desktop

#### Technical Details

- Pure static site architecture (no build step required)
- Extensible visual theme framework allowing for custom themes
- Sound system with theme-specific music tracks
- Colorblind-friendly color scheme (blue for success indicators)
- MIT License

#### Documentation

- Game features documentation:
  - `docs/features/GAME.md` - Question generation, duplicate prevention, answer validation, and score tracking
- Comprehensive visual themes framework documentation
- Theme implementation guides for all five themes:
  - `docs/features/visual-themes/JELLYFISH.md`
  - `docs/features/visual-themes/FIREFLY.md`
  - `docs/features/visual-themes/PEARL.md`
  - `docs/features/visual-themes/MUSHROOM.md`
  - `docs/features/visual-themes/MAPLE.md`
- Sound system documentation:
  - `docs/features/sounds/README.md` - Complete guide to the sound system, music sources, and licensing
- AWS Amplify deployment documentation
- AI agent coding guidelines (`.github/AGENTS.md`)
- Organized documentation structure for future features

#### Deployment

- Static site ready for deployment
- AWS Amplify deployment guide included
- Multiple local development server options documented
