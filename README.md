# Math Game

Simple math game with visual effects.

## Live Demo

Play the game online at: **[https://math-game.oceanofmaya.com](https://math-game.oceanofmaya.com)**

## Table Of Contents

- [Math Game](#math-game)
  - [Live Demo](#live-demo)
  - [Table Of Contents](#table-of-contents)
  - [Getting Started](#getting-started)
    - [Prerequisites](#prerequisites)
    - [Installation](#installation)
    - [Running Locally](#running-locally)
      - [Option 1: npx (Node.js)](#option-1-npx-nodejs)
      - [Option 2: Python](#option-2-python)
      - [Option 3: Direct File Opening](#option-3-direct-file-opening)
    - [Usage](#usage)
      - [Game Features](#game-features)
      - [Screenshots](#screenshots)
  - [Contributing](#contributing)
    - [Branching Strategy](#branching-strategy)
    - [Commit Messages](#commit-messages)
  - [Credits](#credits)
    - [Music Attribution](#music-attribution)
  - [License](#license)

## Getting Started

### Prerequisites

- Git
- Python 3.x (for local development server) OR Node.js (for npx option)

### Installation

Clone repository:

```console
git clone https://github.com/oceanofmaya/math-game.git
```

Navigate to directory:

```console
cd math-game
```

### Running Locally

This is a static website with no build step required. To run a local development server, use one of the following options:

#### Option 1: npx (Node.js)

```console
npx serve public
```

#### Option 2: Python

```console
python3 -m http.server --directory public 3000
```

#### Option 3: Direct File Opening

You can also open `public/index.html` directly in your browser:

```console
open public/index.html
```

Or simply double-click `public/index.html` in your file manager.

> **Note:** While direct file opening works, using a local server (Options 1 or 2) is recommended for a better development experience.

### Usage

- If using a local server (Options 1 or 2), visit [http://localhost:3000](http://localhost:3000) in your browser to play.
- If opening the file directly (Option 3), the game will load automatically in your browser.

#### Game Features

- **Operations**: Choose from addition, subtraction, multiplication, division, or **Mixed Operations** mode (±) with the outlined icons on the left of Question
- **Timed Mode**: In Game, start a 5-minute session from the outlined clock in Score and answer as many questions as possible before time runs out
- **Theme First**: Choose a visual theme before playing; Answer and Skip stay disabled until a theme is selected
- **Keypad**: On-screen number keys in the Answer fieldset for entering answers, especially helpful on mobile
- **Configurable Difficulty**: Use the pencil icon next to Min and Max in Question to adjust the minimum and maximum number range (1-999)
- **Duplicate Prevention**: Intelligent question generation ensures variety by avoiding recently asked questions
- **Visual Feedback**: Five engaging visual themes that respond to your performance. Each theme also shows a scene along the bottom of the Question fieldset:
  - **Jellyfish**: Organic jellyfish with flowing tentacles and graceful floating motion, with an underwater scene of swaying kelp, rising bubbles, and passing fish
  - **Firefly**: Warm, bioluminescent orbs with organic wandering movement, with a dusk meadow scene of grass moving in the wind
  - **Pearl**: Iridescent pearls with rolling and bouncing physics, with a seabed scene where an oyster opens on a pearl
  - **Mushroom**: Natural, earthy mushrooms with gentle swaying motion, with a forest floor scene of moss, ferns, and drifting spores
  - **Maple**: Autumnal maple leaves with sophisticated breeze physics, with a scene of fallen leaves stirred by gusts
- **Preview**: Test visual themes without playing the game, including a Question fieldset that previews the theme scene
- **Theme Music**: Unique ambient music tracks for each visual theme that play automatically. The ♪ next to the Theme dropdown turns music on or off
- **Score Tracking**: Track correct, wrong, and skipped answers. The outlined clock on the right of Score starts a timed session. The outlined eraser under the clock clears those counts

#### Screenshots

![Pearl Theme - Game Mode](screenshot-math-game-pearl-theme.png?raw=true "Pearl Theme - Game Mode")

![Jellyfish Theme - Preview](screenshot-math-game-jellyfish-theme.png?raw=true "Jellyfish Theme - Preview")

## Contributing

### Branching Strategy

Use `feature/<description>` for all branches. Examples: `feature/add-mushroom-theme`, `feature/v1.0.0`, `feature/fix-division-edge-case`.

Workflow: Create branch from `main` → Make changes → Update version/changelog if releasing → Open pull request → Merge to `main` via PR → GitHub Actions auto-creates tag `vX.Y.Z` from `project.toml`.

**All merges to `main` must occur through pull requests.**

### Commit Messages

This project uses [Conventional Commits](https://www.conventionalcommits.org/) for commit messages. Commit messages should follow the format:

```console
<type>(<scope>): <subject>

<body>

<footer>
```

Common types include:

- `feat`: A new feature
- `fix`: A bug fix
- `docs`: Documentation only changes
- `style`: Changes that don't affect code meaning (formatting, etc.)
- `refactor`: Code change that neither fixes a bug nor adds a feature
- `chore`: Changes to build process or auxiliary tools
- `perf`: Performance improvement
- `test`: Adding missing tests or correcting existing tests

For detailed coding standards and conventions, see [.github/AGENTS.md](.github/AGENTS.md).

## Credits

- [**Kishore Murthy**](https://www.oceanofmaya.com "Kishore Murthy")

### Music Attribution

- **Firefly Theme**: "Ethereal Relaxation" by [Kevin MacLeod](https://incompetech.com/music/royalty-free/index.html?isrc=USUAN2100031)  
  Licensed under [Creative Commons: By Attribution 4.0 License](http://creativecommons.org/licenses/by/4.0/)

- **Jellyfish Theme**: "Ambiment" by [Kevin MacLeod](https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1100630)  
  Licensed under [Creative Commons: By Attribution 4.0 License](http://creativecommons.org/licenses/by/4.0/)

- **Pearl Theme**: "Kalimba Relaxation Music" by [Kevin MacLeod](https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1900039)  
  Licensed under [Creative Commons: By Attribution 4.0 License](http://creativecommons.org/licenses/by/4.0/)

- **Mushroom Theme**: "Magic Forest" by [Kevin MacLeod](https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1600044)  
  Licensed under [Creative Commons: By Attribution 4.0 License](http://creativecommons.org/licenses/by/4.0/)

- **Maple Theme**: "Evening" by [Kevin MacLeod](https://incompetech.com/music/royalty-free/index.html?isrc=USUAN2300002)  
  Licensed under [Creative Commons: By Attribution 4.0 License](http://creativecommons.org/licenses/by/4.0/)

## License

This project is licensed under MIT - see the [LICENSE.md](LICENSE.md) file for details.
