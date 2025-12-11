// FDVhuset Building Manager Game
// A mini-game for website maintenance downtime

class BuildingManagerGame {
    constructor() {
        // Game state
        this.score = 0;
        this.level = 1;
        this.lives = 3;
        this.timeRemaining = 60;
        this.isPlaying = false;
        this.isPaused = false;

        // Player state
        this.playerX = 50; // percentage
        this.playerFloor = 0;
        this.playerSpeed = 0.5; // percentage per frame (slowed down)
        this.isFixing = false;

        // Building configuration
        this.floors = 5;
        this.problems = [];
        this.maxProblems = 3;
        this.problemSpawnRate = 4000; // ms
        this.problemTimeLimit = 15; // seconds

        // Problem types with emojis
        this.problemTypes = [
            { type: 'alarm', emoji: '🚨', name: 'Fire Alarm', points: 100 },
            { type: 'elevator', emoji: '🛗', name: 'Elevator Stuck', points: 150 },
            { type: 'door', emoji: '🚪', name: 'Door Jammed', points: 100 },
            { type: 'light', emoji: '💡', name: 'Light Out', points: 75 },
            { type: 'water', emoji: '🚰', name: 'Water Leak', points: 125 },
            { type: 'hvac', emoji: '❄️', name: 'AC Broken', points: 125 }
        ];

        // DOM elements
        this.screens = {
            start: document.getElementById('start-screen'),
            game: document.getElementById('game-screen'),
            gameover: document.getElementById('gameover-screen'),
            leaderboard: document.getElementById('leaderboard-screen')
        };

        this.elements = {
            score: document.getElementById('score'),
            level: document.getElementById('level'),
            timer: document.getElementById('timer'),
            lives: document.getElementById('lives'),
            building: document.getElementById('building'),
            player: document.getElementById('player'),
            statusMessage: document.getElementById('status-message'),
            finalScore: document.getElementById('final-score'),
            playerName: document.getElementById('player-name'),
            leaderboardList: document.getElementById('leaderboard-list')
        };

        // Timers
        this.gameTimer = null;
        this.spawnTimer = null;
        this.gameLoop = null;

        // Input state
        this.keys = {};

        // Initialize
        this.init();
    }

    init() {
        this.bindEvents();
        this.loadLeaderboard();
    }

    bindEvents() {
        // Button events
        document.getElementById('start-btn').addEventListener('click', () => this.startGame());
        document.getElementById('leaderboard-btn').addEventListener('click', () => this.showScreen('leaderboard'));
        document.getElementById('submit-score-btn').addEventListener('click', () => this.submitScore());
        document.getElementById('play-again-btn').addEventListener('click', () => this.startGame());
        document.getElementById('back-btn').addEventListener('click', () => this.showScreen('start'));

        // Keyboard events
        document.addEventListener('keydown', (e) => this.handleKeyDown(e));
        document.addEventListener('keyup', (e) => this.handleKeyUp(e));

        // Mobile controls
        const dpadBtns = document.querySelectorAll('.dpad-btn');
        dpadBtns.forEach(btn => {
            btn.addEventListener('touchstart', (e) => {
                e.preventDefault();
                this.handleMobileInput(btn.dataset.direction, true);
            });
            btn.addEventListener('touchend', (e) => {
                e.preventDefault();
                this.handleMobileInput(btn.dataset.direction, false);
            });
            btn.addEventListener('mousedown', () => this.handleMobileInput(btn.dataset.direction, true));
            btn.addEventListener('mouseup', () => this.handleMobileInput(btn.dataset.direction, false));
            btn.addEventListener('mouseleave', () => this.handleMobileInput(btn.dataset.direction, false));
        });

        document.getElementById('action-btn').addEventListener('touchstart', (e) => {
            e.preventDefault();
            this.tryFixProblem();
        });
        document.getElementById('action-btn').addEventListener('click', () => this.tryFixProblem());

        // Prevent default touch behavior
        document.getElementById('game-area').addEventListener('touchmove', (e) => e.preventDefault(), { passive: false });
    }

    handleKeyDown(e) {
        if (!this.isPlaying) return;

        const key = e.key.toLowerCase();
        this.keys[key] = true;

        // Prevent scrolling with arrow keys
        if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(e.key.toLowerCase()) || e.key === ' ') {
            e.preventDefault();
        }

        // Action key
        if (e.key === ' ') {
            this.tryFixProblem();
        }
    }

    handleKeyUp(e) {
        const key = e.key.toLowerCase();
        this.keys[key] = false;
    }

    handleMobileInput(direction, isPressed) {
        const keyMap = {
            'up': 'arrowup',
            'down': 'arrowdown',
            'left': 'arrowleft',
            'right': 'arrowright'
        };
        this.keys[keyMap[direction]] = isPressed;
    }

    showScreen(screenName) {
        Object.values(this.screens).forEach(screen => screen.classList.remove('active'));
        this.screens[screenName].classList.add('active');
    }

    startGame() {
        // Reset game state
        this.score = 0;
        this.level = 1;
        this.lives = 3;
        this.timeRemaining = 60;
        this.isPlaying = true;
        this.problems = [];
        this.playerX = 50;
        this.playerFloor = 0;
        this.maxProblems = 3;
        this.problemSpawnRate = 4000;
        this.problemTimeLimit = 15;

        // Update UI
        this.updateHUD();
        this.showScreen('game');
        this.createBuilding();
        this.updatePlayerPosition();

        // Start timers
        this.startTimers();

        // Start game loop
        this.gameLoop = requestAnimationFrame(() => this.update());

        // Spawn initial problem
        setTimeout(() => this.spawnProblem(), 1000);
    }

    createBuilding() {
        this.elements.building.innerHTML = '';
        for (let i = 0; i < this.floors; i++) {
            const floor = document.createElement('div');
            floor.className = 'floor';
            floor.dataset.floor = i;

            const floorNum = document.createElement('span');
            floorNum.className = 'floor-number';
            floorNum.textContent = `F${i + 1}`;
            floor.appendChild(floorNum);

            this.elements.building.appendChild(floor);
        }
    }

    startTimers() {
        // Main game timer
        this.gameTimer = setInterval(() => {
            this.timeRemaining--;
            this.updateTimerDisplay();

            if (this.timeRemaining <= 0) {
                this.levelComplete();
            }
        }, 1000);

        // Problem spawn timer
        this.spawnTimer = setInterval(() => {
            if (this.problems.length < this.maxProblems) {
                this.spawnProblem();
            }
        }, this.problemSpawnRate);
    }

    stopTimers() {
        if (this.gameTimer) clearInterval(this.gameTimer);
        if (this.spawnTimer) clearInterval(this.spawnTimer);
        if (this.gameLoop) cancelAnimationFrame(this.gameLoop);
    }

    updateTimerDisplay() {
        this.elements.timer.textContent = this.timeRemaining;
        const timerContainer = this.elements.timer.parentElement;
        timerContainer.classList.remove('warning', 'danger');

        if (this.timeRemaining <= 10) {
            timerContainer.classList.add('danger');
        } else if (this.timeRemaining <= 20) {
            timerContainer.classList.add('warning');
        }
    }

    spawnProblem() {
        if (!this.isPlaying || this.problems.length >= this.maxProblems) return;

        const problemType = this.problemTypes[Math.floor(Math.random() * this.problemTypes.length)];
        const floor = Math.floor(Math.random() * this.floors);
        const x = 15 + Math.random() * 70; // 15-85% to keep away from edges

        // Check if position is too close to existing problems
        const tooClose = this.problems.some(p =>
            p.floor === floor && Math.abs(p.x - x) < 15
        );

        if (tooClose) {
            // Try again with different position
            setTimeout(() => this.spawnProblem(), 500);
            return;
        }

        const problem = {
            id: Date.now(),
            ...problemType,
            floor,
            x,
            timeLeft: this.problemTimeLimit,
            element: null
        };

        this.problems.push(problem);
        this.renderProblem(problem);

        // Start problem timer
        problem.timer = setInterval(() => {
            problem.timeLeft--;
            this.updateProblemTimer(problem);

            if (problem.timeLeft <= 0) {
                this.problemExpired(problem);
            }
        }, 1000);
    }

    renderProblem(problem) {
        const floorElement = this.elements.building.querySelector(`[data-floor="${problem.floor}"]`);

        const roomElement = document.createElement('div');
        roomElement.className = 'room problem';
        roomElement.dataset.id = problem.id;
        roomElement.style.left = `${problem.x}%`;
        roomElement.innerHTML = `
            ${problem.emoji}
            <div class="problem-timer">${problem.timeLeft}s</div>
        `;

        floorElement.appendChild(roomElement);
        problem.element = roomElement;
    }

    updateProblemTimer(problem) {
        if (!problem.element) return;

        const timerEl = problem.element.querySelector('.problem-timer');
        if (timerEl) {
            timerEl.textContent = `${problem.timeLeft}s`;
            timerEl.classList.toggle('warning', problem.timeLeft > 5);
            timerEl.classList.toggle('danger', problem.timeLeft <= 5);
        }
    }

    problemExpired(problem) {
        this.lives--;
        this.updateHUD();
        this.showStatusMessage(`${problem.name} not fixed in time!`, 'error');
        this.removeProblem(problem);

        if (this.lives <= 0) {
            this.gameOver();
        }
    }

    removeProblem(problem) {
        clearInterval(problem.timer);
        if (problem.element) {
            problem.element.remove();
        }
        this.problems = this.problems.filter(p => p.id !== problem.id);
    }

    update() {
        if (!this.isPlaying) return;

        this.handleMovement();
        this.updatePlayerPosition();

        this.gameLoop = requestAnimationFrame(() => this.update());
    }

    handleMovement() {
        // Horizontal movement
        if (this.keys['arrowleft'] || this.keys['a']) {
            this.playerX = Math.max(5, this.playerX - this.playerSpeed);
        }
        if (this.keys['arrowright'] || this.keys['d']) {
            this.playerX = Math.min(95, this.playerX + this.playerSpeed);
        }

        // Vertical movement (floor change)
        if (this.keys['arrowup'] || this.keys['w']) {
            if (!this.keys['upPressed']) {
                this.keys['upPressed'] = true;
                this.playerFloor = Math.min(this.floors - 1, this.playerFloor + 1);
            }
        } else {
            this.keys['upPressed'] = false;
        }

        if (this.keys['arrowdown'] || this.keys['s']) {
            if (!this.keys['downPressed']) {
                this.keys['downPressed'] = true;
                this.playerFloor = Math.max(0, this.playerFloor - 1);
            }
        } else {
            this.keys['downPressed'] = false;
        }
    }

    updatePlayerPosition() {
        const building = document.getElementById('building');
        const buildingRect = building.getBoundingClientRect();
        const gameArea = document.getElementById('game-area');
        const gameAreaRect = gameArea.getBoundingClientRect();

        const floorHeight = buildingRect.height / this.floors;

        // Calculate position relative to building
        const buildingLeftPercent = ((buildingRect.left - gameAreaRect.left) / gameAreaRect.width) * 100;
        const buildingWidthPercent = (buildingRect.width / gameAreaRect.width) * 100;

        // Player X is percentage within building (10-90%)
        const playerLeftPercent = buildingLeftPercent + (this.playerX / 100) * buildingWidthPercent;

        // Calculate bottom position relative to game area
        const buildingBottom = gameAreaRect.height - (buildingRect.bottom - gameAreaRect.top);
        const playerBottom = buildingBottom + (this.playerFloor * floorHeight) + (floorHeight / 2) - 20;

        this.elements.player.style.left = `${playerLeftPercent}%`;
        this.elements.player.style.bottom = `${playerBottom}px`;
    }

    tryFixProblem() {
        if (!this.isPlaying || this.isFixing) return;

        // Find nearby problem
        const nearbyProblem = this.problems.find(p => {
            return p.floor === this.playerFloor && Math.abs(p.x - this.playerX) < 12;
        });

        if (nearbyProblem) {
            this.fixProblem(nearbyProblem);
        } else {
            this.showStatusMessage('No problem nearby!', 'error');
        }
    }

    fixProblem(problem) {
        this.isFixing = true;
        this.elements.player.classList.add('fixing');

        // Add points
        this.score += problem.points + (problem.timeLeft * 5); // Bonus for time left
        this.updateHUD();

        // Show success message
        this.showStatusMessage(`Fixed ${problem.name}! +${problem.points + (problem.timeLeft * 5)}`, 'success');

        // Remove problem
        this.removeProblem(problem);

        // Reset fixing state
        setTimeout(() => {
            this.isFixing = false;
            this.elements.player.classList.remove('fixing');
        }, 500);
    }

    levelComplete() {
        this.stopTimers();

        // Clear remaining problems without penalty
        this.problems.forEach(p => {
            clearInterval(p.timer);
            if (p.element) p.element.remove();
        });
        this.problems = [];

        // Level up
        this.level++;
        this.timeRemaining = Math.max(45, 60 - (this.level * 3)); // Less time each level
        this.maxProblems = Math.min(6, 3 + Math.floor(this.level / 2)); // More problems
        this.problemSpawnRate = Math.max(2000, 4000 - (this.level * 300)); // Faster spawns
        this.problemTimeLimit = Math.max(8, 15 - this.level); // Less time to fix

        // Bonus for completing level
        const levelBonus = this.level * 200;
        this.score += levelBonus;

        this.showStatusMessage(`Level ${this.level}! +${levelBonus} bonus`, 'level-up');

        // Continue game after delay
        setTimeout(() => {
            if (this.isPlaying) {
                this.updateHUD();
                this.startTimers();
            }
        }, 2000);
    }

    showStatusMessage(message, type = '') {
        this.elements.statusMessage.textContent = message;
        this.elements.statusMessage.className = `show ${type}`;

        setTimeout(() => {
            this.elements.statusMessage.className = '';
        }, 2000);
    }

    updateHUD() {
        this.elements.score.textContent = this.score;
        this.elements.level.textContent = this.level;
        this.elements.timer.textContent = this.timeRemaining;
        this.elements.lives.textContent = '❤️'.repeat(this.lives);
    }

    gameOver() {
        this.isPlaying = false;
        this.stopTimers();

        // Clear all problems
        this.problems.forEach(p => {
            clearInterval(p.timer);
            if (p.element) p.element.remove();
        });
        this.problems = [];

        // Show game over screen
        this.elements.finalScore.textContent = this.score;
        this.elements.playerName.value = '';
        this.showScreen('gameover');
    }

    submitScore() {
        const name = this.elements.playerName.value.trim() || 'Anonymous';
        this.saveScore(name, this.score);
        this.showScreen('leaderboard');
    }

    saveScore(name, score) {
        const scores = this.getScores();
        scores.push({ name, score, date: new Date().toISOString() });
        scores.sort((a, b) => b.score - a.score);

        // Keep only top 10
        const topScores = scores.slice(0, 10);
        localStorage.setItem('fdvhuset_leaderboard', JSON.stringify(topScores));
        this.loadLeaderboard();
    }

    getScores() {
        const saved = localStorage.getItem('fdvhuset_leaderboard');
        return saved ? JSON.parse(saved) : [];
    }

    loadLeaderboard() {
        const scores = this.getScores();

        if (scores.length === 0) {
            this.elements.leaderboardList.innerHTML = '<p class="no-scores">No scores yet. Be the first!</p>';
            return;
        }

        this.elements.leaderboardList.innerHTML = scores.map((entry, index) => `
            <div class="leaderboard-entry">
                <span class="leaderboard-rank">#${index + 1}</span>
                <span class="leaderboard-name">${this.escapeHtml(entry.name)}</span>
                <span class="leaderboard-score">${entry.score}</span>
            </div>
        `).join('');
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

// Initialize game when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    window.game = new BuildingManagerGame();
});
