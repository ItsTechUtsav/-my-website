
class SuperBallGame {
    constructor() {
        this.initializeElements();
        this.initializeGameState();
        this.initializeSettings();
        this.initializeUI();
        this.setupEventListeners();
        this.showFrontPage();
        this.gameLoopStarted = false;
    }
    
    initializeElements() {
        // Pages
        this.frontPage = document.getElementById('frontPage');
        this.levelSelectPage = document.getElementById('levelSelectPage');
        this.settingsPanel = document.getElementById('settingsPanel');
        this.gamePage = document.getElementById('gamePage');
        
        // Front page buttons
        this.startGameBtn = document.getElementById('startGameBtn');
        this.levelSelectBtn = document.getElementById('levelSelectBtn');
        this.settingsBtn = document.getElementById('settingsBtn');
        this.achievementsBtn = document.getElementById('achievementsBtn');
        this.helpBtn = document.getElementById('helpBtn');
        
        // Navigation buttons
        this.backToMenuBtn = document.getElementById('backToMenuBtn');
        this.closeSettingsBtn = document.getElementById('closeSettingsBtn');
        this.backToMenuFromGame = document.getElementById('backToMenuFromGame');
        
        // Game elements
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.startBtn = document.getElementById('startBtn');
        this.restartBtn = document.getElementById('restartBtn');
        this.pauseBtn = document.getElementById('pauseBtn');
        this.playAgainBtn = document.getElementById('playAgainBtn');
        this.mainMenuBtn = document.getElementById('mainMenuBtn');
        
        // UI elements
        this.scoreElement = document.getElementById('score');
        this.currentLevelElement = document.getElementById('currentLevel');
        this.highScoreElement = document.getElementById('highScore');
        this.finalScoreElement = document.getElementById('finalScore');
        this.gameOverElement = document.getElementById('gameOver');
        this.timePlayedElement = document.getElementById('timePlayed');
        this.levelReachedElement = document.getElementById('levelReached');
        this.fpsDisplayElement = document.getElementById('fpsDisplay');
        this.fpsElement = document.getElementById('fps');
        
        // Front page stats
        this.frontHighScore = document.getElementById('frontHighScore');
        this.frontGamesPlayed = document.getElementById('frontGamesPlayed');
        this.frontBestLevel = document.getElementById('frontBestLevel');
        
        // Settings elements
        this.difficultySelect = document.getElementById('difficultySelect');
        this.ballColorSelect = document.getElementById('ballColorSelect');
        this.soundToggle = document.getElementById('soundToggle');
        this.showFPSToggle = document.getElementById('showFPS');
        this.particleEffectsToggle = document.getElementById('particleEffects');
        
        // Level cards
        this.levelCards = document.querySelectorAll('.level-card');
    }
    
    initializeGameState() {
        this.currentPage = 'front';
        this.gameRunning = false;
        this.gamePaused = false;
        this.score = 0;
        this.currentLevel = 1;
        this.selectedLevel = 1;
        this.gameStartTime = 0;
        this.gameTime = 0;
        this.highScore = localStorage.getItem('superBallHighScore') || 0;
        this.gamesPlayed = localStorage.getItem('superBallGamesPlayed') || 0;
        this.bestLevel = localStorage.getItem('superBallBestLevel') || 1;
        
        // FPS tracking
        this.fps = 60;
        this.lastTime = 0;
        this.frameCount = 0;
        this.fpsUpdateInterval = 0;
        
        // Game objects
        this.ball = {
            x: 100,
            y: 300,
            radius: 20,
            velocityY: 0,
            jumpPower: -15,
            gravity: 0.8,
            grounded: false,
            color: '#ff6b6b'
        };
        
        this.obstacles = [];
        this.obstacleSpeed = 3;
        this.obstacleSpawnRate = 120;
        this.frameCountInternal = 0;
        this.groundY = this.canvas.height - 50;
        
        // Particle system
        this.particles = [];
    }
    
    initializeSettings() {
        this.settings = {
            difficulty: localStorage.getItem('superBallDifficulty') || 'normal',
            ballColor: localStorage.getItem('superBallColor') || '#ff6b6b',
            soundEnabled: localStorage.getItem('superBallSound') !== 'false',
            showFPS: localStorage.getItem('superBallShowFPS') === 'true',
            particleEffects: localStorage.getItem('superBallParticles') !== 'false'
        };
    }
    
    initializeUI() {
        this.updateFrontPageStats();
        this.loadSettingsToUI();
        this.updateLevelCards();
    }
    
    updateFrontPageStats() {
        this.frontHighScore.textContent = this.highScore;
        this.frontGamesPlayed.textContent = this.gamesPlayed;
        this.frontBestLevel.textContent = this.bestLevel;
        this.highScoreElement.textContent = this.highScore;
    }
    
    loadSettingsToUI() {
        this.difficultySelect.value = this.settings.difficulty;
        this.ballColorSelect.value = this.settings.ballColor;
        this.soundToggle.checked = this.settings.soundEnabled;
        this.showFPSToggle.checked = this.settings.showFPS;
        this.particleEffectsToggle.checked = this.settings.particleEffects;
        
        this.ball.color = this.settings.ballColor;
        this.fpsDisplayElement.style.display = this.settings.showFPS ? 'block' : 'none';
        this.applyDifficultySettings();
    }
    
    updateLevelCards() {
        this.levelCards.forEach(card => {
            const level = parseInt(card.dataset.level);
            if (level <= this.bestLevel) {
                card.classList.remove('locked');
            } else {
                card.classList.add('locked');
            }
        });
    }
    
    setupEventListeners() {
        // Front page navigation
        this.startGameBtn.addEventListener('click', () => this.startQuickGame());
        this.levelSelectBtn.addEventListener('click', () => this.showLevelSelect());
        this.settingsBtn.addEventListener('click', () => this.showSettings());
        this.achievementsBtn.addEventListener('click', () => this.showAchievements());
        this.helpBtn.addEventListener('click', () => this.showHelp());
        
        // Navigation buttons
        this.backToMenuBtn.addEventListener('click', () => this.showFrontPage());
        this.closeSettingsBtn.addEventListener('click', () => this.showFrontPage());
        this.backToMenuFromGame.addEventListener('click', () => this.showFrontPage());
        
        // Game controls
        this.startBtn.addEventListener('click', () => this.startGame());
        this.restartBtn.addEventListener('click', () => this.restartGame());
        this.pauseBtn.addEventListener('click', () => this.togglePause());
        this.playAgainBtn.addEventListener('click', () => this.restartGame());
        this.mainMenuBtn.addEventListener('click', () => this.showFrontPage());
        
        // Level selection
        this.levelCards.forEach(card => {
            card.addEventListener('click', () => {
                const level = parseInt(card.dataset.level);
                if (!card.classList.contains('locked')) {
                    this.selectLevel(level);
                }
            });
        });
        
        // Settings
        this.difficultySelect.addEventListener('change', () => this.updateSettings());
        this.ballColorSelect.addEventListener('change', () => this.updateSettings());
        this.soundToggle.addEventListener('change', () => this.updateSettings());
        this.showFPSToggle.addEventListener('change', () => this.updateSettings());
        this.particleEffectsToggle.addEventListener('change', () => this.updateSettings());
        
        // Game input
        document.addEventListener('keydown', (e) => {
            if (e.code === 'Space' || e.key === ' ') {
                e.preventDefault();
                this.jump();
            }
            if (e.key === 'Escape') {
                if (this.currentPage === 'game') {
                    this.togglePause();
                } else {
                    this.showFrontPage();
                }
            }
        });
        
        this.canvas.addEventListener('click', () => this.jump());
        this.canvas.addEventListener('touchstart', (e) => {
            e.preventDefault();
            this.jump();
        });
    }
    
    // Page Navigation
    showFrontPage() {
        this.hideAllPages();
        this.frontPage.style.display = 'block';
        this.currentPage = 'front';
        this.updateFrontPageStats();
        this.gameRunning = false;
    }
    
    showLevelSelect() {
        this.hideAllPages();
        this.levelSelectPage.style.display = 'block';
        this.currentPage = 'levelSelect';
        this.updateLevelCards();
    }
    
    showSettings() {
        this.hideAllPages();
        this.settingsPanel.style.display = 'block';
        this.currentPage = 'settings';
    }
    
    showGamePage() {
        this.hideAllPages();
        this.gamePage.style.display = 'block';
        this.currentPage = 'game';
        this.currentLevelElement.textContent = this.selectedLevel;
    }
    
    hideAllPages() {
        this.frontPage.style.display = 'none';
        this.levelSelectPage.style.display = 'none';
        this.settingsPanel.style.display = 'none';
        this.gamePage.style.display = 'none';
    }
    
    // Game Functions
    startQuickGame() {
        this.selectedLevel = 1;
        this.showGamePage();
        this.startGame();
    }
    
    selectLevel(level) {
        this.selectedLevel = level;
        this.showGamePage();
        this.startGame();
    }
    
    startGame() {
        this.gameRunning = true;
        this.gamePaused = false;
        this.score = 0;
        this.currentLevel = this.selectedLevel;
        this.gameStartTime = Date.now();
        this.obstacles = [];
        this.frameCountInternal = 0;
        
        // Reset ball
        this.ball.x = 100;
        this.ball.y = this.groundY - this.ball.radius;
        this.ball.velocityY = 0;
        this.ball.grounded = true;
        
        // Update UI
        this.startBtn.style.display = 'none';
        this.restartBtn.style.display = 'inline-block';
        this.gameOverElement.style.display = 'none';
        this.pauseBtn.textContent = '⏸️';
        
        this.updateScore();
        this.applyLevelSettings();
    }
    
    restartGame() {
        // Stop any existing game
        this.gameRunning = false;
        this.gamePaused = false;
        
        // Reset game state
        this.score = 0;
        this.obstacles = [];
        this.frameCountInternal = 0;
        
        // Reset ball position
        this.ball.x = 100;
        this.ball.y = this.groundY - this.ball.radius;
        this.ball.velocityY = 0;
        this.ball.grounded = true;
        
        // Hide game over modal
        this.gameOverElement.style.display = 'none';
        
        // Start the game
        this.startGame();
    }
    
    togglePause() {
        if (this.gameRunning) {
            this.gamePaused = !this.gamePaused;
            this.pauseBtn.textContent = this.gamePaused ? '▶️' : '⏸️';
        }
    }
    
    applyLevelSettings() {
        // Adjust difficulty based on selected level
        const levelMultiplier = this.selectedLevel * 0.5;
        this.obstacleSpeed = 3 + levelMultiplier;
        this.obstacleSpawnRate = Math.max(60, 120 - (this.selectedLevel * 10));
    }
    
    applyDifficultySettings() {
        switch (this.settings.difficulty) {
            case 'easy':
                this.ball.jumpPower = -16;
                break;
            case 'normal':
                this.ball.jumpPower = -15;
                break;
            case 'hard':
                this.ball.jumpPower = -14;
                break;
        }
    }
    
    updateSettings() {
        this.settings.difficulty = this.difficultySelect.value;
        this.settings.ballColor = this.ballColorSelect.value;
        this.settings.soundEnabled = this.soundToggle.checked;
        this.settings.showFPS = this.showFPSToggle.checked;
        this.settings.particleEffects = this.particleEffectsToggle.checked;
        
        // Save to localStorage
        localStorage.setItem('superBallDifficulty', this.settings.difficulty);
        localStorage.setItem('superBallColor', this.settings.ballColor);
        localStorage.setItem('superBallSound', this.settings.soundEnabled);
        localStorage.setItem('superBallShowFPS', this.settings.showFPS);
        localStorage.setItem('superBallParticles', this.settings.particleEffects);
        
        // Apply changes
        this.ball.color = this.settings.ballColor;
        this.fpsDisplayElement.style.display = this.settings.showFPS ? 'block' : 'none';
        this.applyDifficultySettings();
    }
    
    showAchievements() {
        alert('Achievements coming soon!');
    }
    
    showHelp() {
        alert('How to Play:\n\n• Press SPACEBAR or click to jump\n• Avoid obstacles\n• Collect points\n• Reach higher levels!');
    }
    
    jump() {
        if (this.gameRunning && !this.gamePaused && this.ball.grounded) {
            this.ball.velocityY = this.ball.jumpPower;
            this.ball.grounded = false;
            
            if (this.settings.soundEnabled) {
                console.log('Jump sound!');
            }
        }
    }
    
    updateBall() {
        if (this.gamePaused) return;
        
        this.ball.velocityY += this.ball.gravity;
        this.ball.y += this.ball.velocityY;
        
        // Ground collision
        if (this.ball.y + this.ball.radius >= this.groundY) {
            const wasInAir = !this.ball.grounded;
            this.ball.y = this.groundY - this.ball.radius;
            this.ball.velocityY = 0;
            this.ball.grounded = true;
            
            // Create landing particles if ball was falling fast
            if (wasInAir && this.settings.particleEffects) {
                this.createLandingParticles();
            }
        }
        
        // Ceiling collision
        if (this.ball.y - this.ball.radius <= 0) {
            this.ball.y = this.ball.radius;
            this.ball.velocityY = 0;
        }
    }
    
    spawnObstacle() {
        const obstacle = {
            x: this.canvas.width,
            y: this.groundY - 40,
            width: 20,
            height: 40,
            color: '#8B4513'
        };
        this.obstacles.push(obstacle);
    }
    
    updateObstacles() {
        if (this.gamePaused) return;
        
        if (this.frameCountInternal % this.obstacleSpawnRate === 0) {
            this.spawnObstacle();
        }
        
        for (let i = this.obstacles.length - 1; i >= 0; i--) {
            const obstacle = this.obstacles[i];
            obstacle.x -= this.obstacleSpeed;
            
            if (obstacle.x + obstacle.width < 0) {
                this.obstacles.splice(i, 1);
                this.score += 10;
                this.updateScore();
            }
        }
        
        // Increase difficulty over time
        if (this.frameCountInternal % 600 === 0) {
            this.obstacleSpeed += 0.2;
            this.obstacleSpawnRate = Math.max(60, this.obstacleSpawnRate - 3);
        }
    }
    
    checkCollisions() {
        for (const obstacle of this.obstacles) {
            const ballLeft = this.ball.x - this.ball.radius;
            const ballRight = this.ball.x + this.ball.radius;
            const ballTop = this.ball.y - this.ball.radius;
            const ballBottom = this.ball.y + this.ball.radius;
            
            if (ballRight > obstacle.x && 
                ballLeft < obstacle.x + obstacle.width &&
                ballBottom > obstacle.y &&
                ballTop < obstacle.y + obstacle.height) {
                this.gameOver();
                return;
            }
        }
    }
    
    gameOver() {
        this.gameRunning = false;
        this.gameTime = Math.floor((Date.now() - this.gameStartTime) / 1000);
        
        // Update statistics
        this.gamesPlayed = parseInt(this.gamesPlayed) + 1;
        localStorage.setItem('superBallGamesPlayed', this.gamesPlayed);
        
        if (this.currentLevel > this.bestLevel) {
            this.bestLevel = this.currentLevel;
            localStorage.setItem('superBallBestLevel', this.bestLevel);
        }
        
        if (this.score > this.highScore) {
            this.highScore = this.score;
            localStorage.setItem('superBallHighScore', this.highScore);
        }
        
        // Show game over modal
        this.finalScoreElement.textContent = this.score;
        this.timePlayedElement.textContent = this.gameTime;
        this.levelReachedElement.textContent = this.currentLevel;
        this.gameOverElement.style.display = 'block';
        
        if (this.settings.soundEnabled) {
            console.log('Game over sound!');
        }
    }
    
    updateScore() {
        this.scoreElement.textContent = this.score;
    }
    
    updateFPS(currentTime) {
        if (currentTime - this.lastTime >= 1000) {
            this.fps = Math.round(this.frameCount * 1000 / (currentTime - this.lastTime));
            this.fpsElement.textContent = this.fps;
            this.frameCount = 0;
            this.lastTime = currentTime;
        }
        this.frameCount++;
    }
    
    // Drawing Functions
    drawBall() {
        // Draw shadow first
        this.drawBallShadow();
        
        // Main ball body with multiple gradients for depth
        const mainGradient = this.ctx.createRadialGradient(
            this.ball.x - this.ball.radius * 0.3, 
            this.ball.y - this.ball.radius * 0.3, 
            0,
            this.ball.x, this.ball.y, this.ball.radius
        );
        mainGradient.addColorStop(0, this.lightenColor(this.ball.color, 40));
        mainGradient.addColorStop(0.3, this.lightenColor(this.ball.color, 20));
        mainGradient.addColorStop(0.7, this.ball.color);
        mainGradient.addColorStop(1, this.darkenColor(this.ball.color, 30));
        
        this.ctx.fillStyle = mainGradient;
        this.ctx.beginPath();
        this.ctx.arc(this.ball.x, this.ball.y, this.ball.radius, 0, Math.PI * 2);
        this.ctx.fill();
        
        // Add rim lighting effect
        this.ctx.strokeStyle = this.lightenColor(this.ball.color, 50);
        this.ctx.lineWidth = 2;
        this.ctx.globalAlpha = 0.6;
        this.ctx.beginPath();
        this.ctx.arc(this.ball.x, this.ball.y, this.ball.radius - 1, 0, Math.PI * 2);
        this.ctx.stroke();
        this.ctx.globalAlpha = 1;
        
        // Main highlight
        const highlightGradient = this.ctx.createRadialGradient(
            this.ball.x - this.ball.radius * 0.4,
            this.ball.y - this.ball.radius * 0.4,
            0,
            this.ball.x - this.ball.radius * 0.4,
            this.ball.y - this.ball.radius * 0.4,
            this.ball.radius * 0.5
        );
        highlightGradient.addColorStop(0, 'rgba(255, 255, 255, 0.8)');
        highlightGradient.addColorStop(0.5, 'rgba(255, 255, 255, 0.4)');
        highlightGradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
        
        this.ctx.fillStyle = highlightGradient;
        this.ctx.beginPath();
        this.ctx.arc(
            this.ball.x - this.ball.radius * 0.4, 
            this.ball.y - this.ball.radius * 0.4, 
            this.ball.radius * 0.4, 
            0, Math.PI * 2
        );
        this.ctx.fill();
        
        // Secondary smaller highlight
        this.ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
        this.ctx.beginPath();
        this.ctx.arc(
            this.ball.x - this.ball.radius * 0.5,
            this.ball.y - this.ball.radius * 0.5,
            this.ball.radius * 0.15,
            0, Math.PI * 2
        );
        this.ctx.fill();
        
        // Add texture pattern
        this.drawBallTexture();
        
        // Add motion blur effect if ball is moving fast
        if (Math.abs(this.ball.velocityY) > 5) {
            this.drawMotionBlur();
        }
    }
    
    drawBallShadow() {
        // Only draw shadow when ball is above ground
        if (this.ball.y < this.groundY - this.ball.radius) {
            const shadowY = this.groundY - 2;
            const shadowDistance = (this.groundY - this.ball.radius) - this.ball.y;
            const shadowScale = Math.max(0.3, 1 - (shadowDistance / 200));
            const shadowAlpha = Math.max(0.1, 0.4 - (shadowDistance / 300));
            
            this.ctx.save();
            this.ctx.globalAlpha = shadowAlpha;
            
            const shadowGradient = this.ctx.createRadialGradient(
                this.ball.x, shadowY, 0,
                this.ball.x, shadowY, this.ball.radius * shadowScale
            );
            shadowGradient.addColorStop(0, 'rgba(0, 0, 0, 0.6)');
            shadowGradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
            
            this.ctx.fillStyle = shadowGradient;
            this.ctx.beginPath();
            this.ctx.ellipse(
                this.ball.x, shadowY,
                this.ball.radius * shadowScale,
                this.ball.radius * shadowScale * 0.5,
                0, 0, Math.PI * 2
            );
            this.ctx.fill();
            this.ctx.restore();
        }
    }
    
    drawBallTexture() {
        // Add subtle texture lines for more realism
        this.ctx.save();
        this.ctx.globalAlpha = 0.2;
        this.ctx.strokeStyle = this.darkenColor(this.ball.color, 10);
        this.ctx.lineWidth = 1;
        
        // Curved texture lines
        for (let i = 0; i < 3; i++) {
            const angle = (i * Math.PI * 2) / 3;
            const startX = this.ball.x + Math.cos(angle) * this.ball.radius * 0.7;
            const startY = this.ball.y + Math.sin(angle) * this.ball.radius * 0.7;
            const endX = this.ball.x + Math.cos(angle + Math.PI) * this.ball.radius * 0.7;
            const endY = this.ball.y + Math.sin(angle + Math.PI) * this.ball.radius * 0.7;
            
            this.ctx.beginPath();
            this.ctx.arc(this.ball.x, this.ball.y, this.ball.radius * 0.7, angle - 0.3, angle + 0.3);
            this.ctx.stroke();
        }
        this.ctx.restore();
    }
    
    drawMotionBlur() {
        // Create motion blur effect for fast movement
        this.ctx.save();
        this.ctx.globalAlpha = 0.3;
        
        const blurTrails = 3;
        for (let i = 1; i <= blurTrails; i++) {
            const trailY = this.ball.y + (this.ball.velocityY * i * 0.5);
            const alpha = 0.3 / i;
            
            this.ctx.globalAlpha = alpha;
            this.ctx.fillStyle = this.ball.color;
            this.ctx.beginPath();
            this.ctx.arc(this.ball.x, trailY, this.ball.radius * (1 - i * 0.1), 0, Math.PI * 2);
            this.ctx.fill();
        }
        this.ctx.restore();
    }
    
    createLandingParticles() {
        const particleCount = 8;
        for (let i = 0; i < particleCount; i++) {
            this.particles.push({
                x: this.ball.x + (Math.random() - 0.5) * this.ball.radius,
                y: this.groundY,
                velocityX: (Math.random() - 0.5) * 6,
                velocityY: -Math.random() * 3 - 2,
                size: Math.random() * 3 + 1,
                life: 1,
                decay: Math.random() * 0.02 + 0.01,
                color: '#8B4513'
            });
        }
    }
    
    updateParticles() {
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const particle = this.particles[i];
            
            particle.x += particle.velocityX;
            particle.y += particle.velocityY;
            particle.velocityY += 0.2; // gravity
            particle.life -= particle.decay;
            
            if (particle.life <= 0 || particle.y > this.groundY) {
                this.particles.splice(i, 1);
            }
        }
    }
    
    drawParticles() {
        this.ctx.save();
        for (const particle of this.particles) {
            this.ctx.globalAlpha = particle.life;
            this.ctx.fillStyle = particle.color;
            this.ctx.beginPath();
            this.ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
            this.ctx.fill();
        }
        this.ctx.restore();
    }
    
    lightenColor(color, percent) {
        const num = parseInt(color.replace("#", ""), 16);
        const amt = Math.round(2.55 * percent);
        const R = (num >> 16) + amt;
        const G = (num >> 8 & 0x00FF) + amt;
        const B = (num & 0x0000FF) + amt;
        return "#" + (0x1000000 + (R < 255 ? R < 1 ? 0 : R : 255) * 0x10000 +
            (G < 255 ? G < 1 ? 0 : G : 255) * 0x100 +
            (B < 255 ? B < 1 ? 0 : B : 255)).toString(16).slice(1);
    }
    
    darkenColor(color, percent) {
        const num = parseInt(color.replace("#", ""), 16);
        const amt = Math.round(2.55 * percent);
        const R = (num >> 16) - amt;
        const G = (num >> 8 & 0x00FF) - amt;
        const B = (num & 0x0000FF) - amt;
        return "#" + (0x1000000 + (R > 0 ? R : 0) * 0x10000 +
            (G > 0 ? G : 0) * 0x100 +
            (B > 0 ? B : 0)).toString(16).slice(1);
    }
    
    drawObstacles() {
        this.ctx.fillStyle = '#8B4513';
        for (const obstacle of this.obstacles) {
            this.ctx.fillRect(obstacle.x, obstacle.y, obstacle.width, obstacle.height);
            
            this.ctx.fillStyle = '#654321';
            this.ctx.fillRect(obstacle.x + 2, obstacle.y + 2, obstacle.width - 4, obstacle.height - 4);
            this.ctx.fillStyle = '#8B4513';
        }
    }
    
    drawGround() {
        // Main dirt ground with gradient
        const groundGradient = this.ctx.createLinearGradient(0, this.groundY, 0, this.canvas.height);
        groundGradient.addColorStop(0, '#8B4513'); // Surface dirt
        groundGradient.addColorStop(0.3, '#654321'); // Deeper dirt
        groundGradient.addColorStop(0.7, '#4A2C17'); // Subsoil
        groundGradient.addColorStop(1, '#2F1B14'); // Deep earth
        
        this.ctx.fillStyle = groundGradient;
        this.ctx.fillRect(0, this.groundY, this.canvas.width, this.canvas.height - this.groundY);
        
        // Surface texture with rocks and debris
        this.ctx.save();
        for (let x = 0; x < this.canvas.width; x += 8) {
            // Random dirt particles
            if (Math.random() > 0.7) {
                this.ctx.fillStyle = `rgba(${139 + Math.random() * 20}, ${69 + Math.random() * 20}, ${19 + Math.random() * 10}, 0.8)`;
                this.ctx.beginPath();
                this.ctx.arc(x + Math.random() * 8, this.groundY + Math.random() * 10, Math.random() * 2 + 1, 0, Math.PI * 2);
                this.ctx.fill();
            }
            
            // Small rocks
            if (Math.random() > 0.9) {
                this.ctx.fillStyle = `rgba(${100 + Math.random() * 50}, ${100 + Math.random() * 50}, ${100 + Math.random() * 50}, 0.9)`;
                this.ctx.fillRect(x + Math.random() * 8, this.groundY + Math.random() * 8, 2 + Math.random() * 3, 2 + Math.random() * 3);
            }
        }
        
        // Grass patches on surface
        this.ctx.strokeStyle = '#228B22';
        this.ctx.lineWidth = 1;
        for (let x = 0; x < this.canvas.width; x += 15) {
            if (Math.random() > 0.6) {
                const grassHeight = 3 + Math.random() * 8;
                this.ctx.beginPath();
                this.ctx.moveTo(x + Math.random() * 10, this.groundY);
                this.ctx.lineTo(x + Math.random() * 10 + (Math.random() - 0.5) * 3, this.groundY - grassHeight);
                this.ctx.stroke();
                
                // Additional grass blades
                if (Math.random() > 0.5) {
                    this.ctx.beginPath();
                    this.ctx.moveTo(x + Math.random() * 10 + 2, this.groundY);
                    this.ctx.lineTo(x + Math.random() * 10 + 2 + (Math.random() - 0.5) * 2, this.groundY - grassHeight * 0.7);
                    this.ctx.stroke();
                }
            }
        }
        
        // Surface highlight line
        this.ctx.strokeStyle = '#A0522D';
        this.ctx.lineWidth = 1;
        this.ctx.globalAlpha = 0.6;
        this.ctx.beginPath();
        this.ctx.moveTo(0, this.groundY);
        for (let x = 0; x < this.canvas.width; x += 10) {
            this.ctx.lineTo(x, this.groundY + Math.sin(x * 0.1) * 1);
        }
        this.ctx.stroke();
        this.ctx.restore();
    }
    
    drawBackground() {
        // Enhanced sky gradient with more realistic colors
        const skyGradient = this.ctx.createLinearGradient(0, 0, 0, this.groundY);
        skyGradient.addColorStop(0, '#4A90E2'); // Deep sky blue
        skyGradient.addColorStop(0.2, '#6BB6FF'); // Mid sky
        skyGradient.addColorStop(0.6, '#87CEEB'); // Light sky
        skyGradient.addColorStop(0.9, '#B0E0E6'); // Horizon
        skyGradient.addColorStop(1, '#E6F3FF'); // Near horizon
        
        this.ctx.fillStyle = skyGradient;
        this.ctx.fillRect(0, 0, this.canvas.width, this.groundY);
        
        // Atmospheric haze near horizon
        const hazeGradient = this.ctx.createLinearGradient(0, this.groundY - 80, 0, this.groundY);
        hazeGradient.addColorStop(0, 'rgba(255, 255, 255, 0)');
        hazeGradient.addColorStop(1, 'rgba(255, 255, 255, 0.3)');
        this.ctx.fillStyle = hazeGradient;
        this.ctx.fillRect(0, this.groundY - 80, this.canvas.width, 80);
        
        // Multiple cloud layers for depth
        this.drawCloudLayers();
        
        // Sun effect
        this.drawSun();
    }
    
    drawCloudLayers() {
        // Background clouds (slower, larger)
        this.ctx.save();
        this.ctx.globalAlpha = 0.4;
        this.ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
        const bgCloudOffset = (this.frameCountInternal * 0.1) % (this.canvas.width + 200);
        this.drawCloud(150 - bgCloudOffset, 40, 1.5);
        this.drawCloud(450 - bgCloudOffset, 70, 1.3);
        this.drawCloud(750 - bgCloudOffset, 50, 1.4);
        this.ctx.restore();
        
        // Midground clouds
        this.ctx.save();
        this.ctx.globalAlpha = 0.6;
        this.ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
        const midCloudOffset = (this.frameCountInternal * 0.15) % (this.canvas.width + 150);
        this.drawCloud(200 - midCloudOffset, 90, 1.2);
        this.drawCloud(500 - midCloudOffset, 110, 1.1);
        this.ctx.restore();
        
        // Foreground clouds (faster, smaller)
        this.ctx.save();
        this.ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
        const cloudOffset = (this.frameCountInternal * 0.3) % (this.canvas.width + 100);
        this.drawCloud(100 - cloudOffset, 80, 1.0);
        this.drawCloud(300 - cloudOffset, 120, 0.9);
        this.drawCloud(500 - cloudOffset, 60, 1.1);
        this.ctx.restore();
    }
    
    drawCloud(x, y, scale = 1) {
        this.ctx.save();
        this.ctx.scale(scale, scale);
        const adjustedX = x / scale;
        const adjustedY = y / scale;
        
        // Cloud shadow for depth
        this.ctx.fillStyle = 'rgba(200, 200, 200, 0.3)';
        this.ctx.beginPath();
        this.ctx.arc(adjustedX + 2, adjustedY + 2, 20, 0, Math.PI * 2);
        this.ctx.arc(adjustedX + 27, adjustedY + 2, 35, 0, Math.PI * 2);
        this.ctx.arc(adjustedX + 52, adjustedY + 2, 20, 0, Math.PI * 2);
        this.ctx.fill();
        
        // Main cloud body
        this.ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
        this.ctx.beginPath();
        this.ctx.arc(adjustedX, adjustedY, 20, 0, Math.PI * 2);
        this.ctx.arc(adjustedX + 25, adjustedY, 35, 0, Math.PI * 2);
        this.ctx.arc(adjustedX + 50, adjustedY, 20, 0, Math.PI * 2);
        this.ctx.arc(adjustedX + 12, adjustedY - 15, 18, 0, Math.PI * 2);
        this.ctx.arc(adjustedX + 35, adjustedY - 12, 25, 0, Math.PI * 2);
        this.ctx.fill();
        
        this.ctx.restore();
    }
    
    drawSun() {
        this.ctx.save();
        const sunX = this.canvas.width - 100;
        const sunY = 80;
        
        // Sun glow
        const sunGlow = this.ctx.createRadialGradient(sunX, sunY, 0, sunX, sunY, 60);
        sunGlow.addColorStop(0, 'rgba(255, 255, 0, 0.3)');
        sunGlow.addColorStop(0.5, 'rgba(255, 255, 0, 0.1)');
        sunGlow.addColorStop(1, 'rgba(255, 255, 0, 0)');
        this.ctx.fillStyle = sunGlow;
        this.ctx.beginPath();
        this.ctx.arc(sunX, sunY, 60, 0, Math.PI * 2);
        this.ctx.fill();
        
        // Sun body
        const sunGradient = this.ctx.createRadialGradient(sunX - 5, sunY - 5, 0, sunX, sunY, 25);
        sunGradient.addColorStop(0, '#FFF700');
        sunGradient.addColorStop(0.7, '#FFD700');
        sunGradient.addColorStop(1, '#FFA500');
        this.ctx.fillStyle = sunGradient;
        this.ctx.beginPath();
        this.ctx.arc(sunX, sunY, 25, 0, Math.PI * 2);
        this.ctx.fill();
        
        this.ctx.restore();
    }
    
    render() {
        // Clear only necessary areas for better performance
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Cache background drawing to reduce computation
        if (!this.backgroundCache || this.frameCountInternal % 180 === 0) {
            this.drawBackground();
            this.drawGround();
        }
        
        this.drawObstacles();
        this.drawParticles();
        this.drawBall();
        
        // Draw pause overlay
        if (this.gamePaused) {
            this.ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
            this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
            
            this.ctx.fillStyle = 'white';
            this.ctx.font = '48px Arial';
            this.ctx.textAlign = 'center';
            this.ctx.fillText('PAUSED', this.canvas.width / 2, this.canvas.height / 2);
        }
    }
    
    gameLoop(currentTime) {
        if (!currentTime) currentTime = performance.now();
        
        this.updateFPS(currentTime);
        
        if (this.gameRunning && !this.gamePaused) {
            this.frameCountInternal++;
            this.updateBall();
            this.updateObstacles();
            this.updateParticles();
            this.checkCollisions();
        }
        
        if (this.currentPage === 'game') {
            this.render();
        }
        
        if (!this.gameLoopStarted) {
            this.gameLoopStarted = true;
            requestAnimationFrame((time) => this.gameLoop(time));
        } else {
            requestAnimationFrame((time) => this.gameLoop(time));
        }
    }
}

// Initialize the game when the page loads
window.addEventListener('load', () => {
    const game = new SuperBallGame();
    // Start the game loop
    game.gameLoop(performance.now());
});
