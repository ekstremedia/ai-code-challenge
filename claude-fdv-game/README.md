# FDVhuset Building Manager Game

A fun browser-based mini-game where you play as a building manager fixing facility problems. Perfect for "site under maintenance" pages!

![Game Screenshot](https://img.shields.io/badge/Status-Complete-brightgreen) ![No Dependencies](https://img.shields.io/badge/Dependencies-None-blue) ![Responsive](https://img.shields.io/badge/Responsive-Yes-orange)

## Demo

You are a building manager 👷 responsible for keeping a 5-floor building running smoothly. Fix problems before they expire or lose a life!

### Screenshots

**Desktop View:**
- Beautiful building design with sky background
- 5 floors with interior hallways
- Real-time problem indicators with countdown timers

**Mobile View:**
- Touch-friendly D-pad controls
- Responsive layout
- Full gameplay on any device

## Features

- **6 Problem Types**: Fire alarms, stuck elevators, jammed doors, broken lights, water leaks, and AC failures
- **Progressive Difficulty**: Each level gets harder with more problems and less time
- **Leaderboard**: Local high score tracking with name entry
- **Responsive Design**: Works on desktop, tablet, and mobile
- **No Dependencies**: Pure HTML, CSS, and JavaScript
- **Offline Ready**: No server required - just open the HTML file

## Quick Start

```bash
# Clone the repository
git clone https://github.com/yourusername/fdvhuset-building-game.git

# Open in browser
open index.html
```

Or simply download and open `index.html` in any modern browser.

## How to Play

| Control | Desktop | Mobile |
|---------|---------|--------|
| Move | Arrow Keys / WASD | D-Pad |
| Fix Problem | SPACE | FIX Button |

1. Navigate to a floor with a problem (flashing emoji with timer)
2. Move close to the problem
3. Press SPACE (or FIX on mobile) to fix it
4. Earn points based on problem type + time bonus
5. Survive until the level timer ends to advance

## Problem Types & Points

| Emoji | Problem | Points |
|:-----:|---------|:------:|
| 🚨 | Fire Alarm | 100 |
| 🛗 | Elevator Stuck | 150 |
| 🚪 | Door Jammed | 100 |
| 💡 | Light Out | 75 |
| 🚰 | Water Leak | 125 |
| ❄️ | AC Broken | 125 |

*Bonus points awarded for remaining time on each fix!*

## Project Structure

```
claude-fdv-game/
├── index.html      # Game HTML structure
├── style.css       # Styling and animations
├── game.js         # Game logic and mechanics
└── README.md       # Documentation
```

## Customization

### Change Colors
Edit the CSS variables in `style.css`:
```css
:root {
    --primary-color: #037acf;    /* Main brand color */
    --primary-dark: #025a9a;     /* Darker shade */
    --primary-light: #3a9fe0;    /* Lighter shade */
    --dark-color: #1d1d1b;       /* Text color */
}
```

### Add Your Logo
Replace the logo reference in `index.html`:
```html
<img src="your-logo.svg" alt="Your Company" class="logo">
```

### Adjust Difficulty
Modify these values in `game.js`:
```javascript
this.playerSpeed = 0.5;          // Player movement speed
this.problemSpawnRate = 4000;    // Ms between problem spawns
this.problemTimeLimit = 15;      // Seconds to fix each problem
this.maxProblems = 3;            // Max simultaneous problems
```

## Browser Support

- Chrome (recommended)
- Firefox
- Safari
- Edge

## Use Cases

- Website maintenance pages
- Company events and team building
- Facility management training (gamified)
- Just for fun!

## License

MIT License - Feel free to use and modify for your own projects.

## Credits

- **Company**: [FDVhuset](https://fdvhuset.no) - Facility Management Systems
- **Built with**: HTML5, CSS3, JavaScript (ES6+)
- **Development**: Created with Claude Code

---

**Made with ❤️ for facility managers everywhere**
