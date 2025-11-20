import { Player } from './Player.js';
import { Platform } from './Platform.js';
import { Coin } from './Coin.js';
import { Enemy } from './Enemy.js';
import { InputHandler } from './InputHandler.js';
import { CollisionSystem } from './Collision.js';
import { Attack } from './Attack.js';

export class Game {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.width = canvas.width;
        this.height = canvas.height;
        
        this.collisionSystem = CollisionSystem;
        this.inputHandler = new InputHandler();
        
        this.player = null;
        this.platforms = [];
        this.coins = [];
        this.enemies = [];
        this.attacks = [];
        
        this.score = 0;
        this.level = 1;
        this.lives = 3;
        this.gameState = 'start';
        this.lastTime = 0;
        this.deltaTime = 0;
        
        // Флаги для подсказок
        this.showTutorial = true;
        this.tutorialStep = 0;
        this.tutorialCompleted = false;
        this.showLevelGoal = true;
        this.levelGoalTime = 0;
        
        this.gravity = 0.3;
        this.friction = 0.88;
        
        this.setupEventListeners();
        this.initGame();
        this.gameLoop(0);
    }
    
    setupEventListeners() {
        document.getElementById('start-button').addEventListener('click', () => {
            this.startGame();
        });
        
        document.getElementById('restart-button').addEventListener('click', () => {
            this.restartGame();
        });
        
        document.getElementById('restart-button-pause').addEventListener('click', () => {
            this.restartGame();
        });
        
        document.getElementById('resume-button').addEventListener('click', () => {
            this.resumeGame();
        });
        
        document.getElementById('next-level-button').addEventListener('click', () => {
            this.nextLevel();
        });
        
        // Обработка паузы по P и Escape
        this.inputHandler.onKeyPress('KeyP', () => {
            this.togglePause();
        });
        
        this.inputHandler.onKeyPress('Escape', () => {
            this.togglePause();
        });
        
        // Кнопка пропуска обучения
        document.getElementById('skip-tutorial').addEventListener('click', () => {
            this.skipTutorial();
        });
        
        // Кнопка следующего шага обучения
        document.getElementById('next-tutorial').addEventListener('click', () => {
            this.nextTutorialStep();
        });
    }
    
    togglePause() {
        if (this.gameState === 'playing') {
            this.pauseGame();
        } else if (this.gameState === 'paused') {
            this.resumeGame();
        }
    }
    
    initGame() {
        this.player = new Player(this);
        this.generateLevel();
        this.loadProgress();
    }
    
    startGame() {
        this.gameState = 'playing';
        document.getElementById('start-screen').style.display = 'none';
        
        // Показываем обучение только для первого уровня
        if (this.level === 1 && !this.tutorialCompleted) {
            this.showTutorial = true;
            this.tutorialStep = 0;
            this.showTutorialStep();
        } else {
            this.showLevelGoal = true;
            this.levelGoalTime = Date.now();
        }
    }
    
    showTutorialStep() {
        const tutorialElement = document.getElementById('tutorial-screen');
        const tutorialTitle = document.getElementById('tutorial-title');
        const tutorialText = document.getElementById('tutorial-text');
        const tutorialProgress = document.getElementById('tutorial-progress');
        
        const steps = [
            {
                title: "Добро пожаловать в игру!",
                text: "Используй клавиши A/D или стрелки для движения. Попробуй пройтись влево и вправо."
            },
            {
                title: "Прыжки",
                text: "Нажми ПРОБЕЛ, W или стрелку вверх чтобы прыгнуть. Попробуй запрыгнуть на платформу!"
            },
            {
                title: "Атака",
                text: "Нажми F или J для атаки. Ты можешь уничтожать врагов атакой или прыгая на них сверху."
            },
            {
                title: "Цели уровня",
                text: "Собери все монеты и уничтожь всех врагов чтобы пройти уровень! Удачи!"
            }
        ];
        
        if (this.tutorialStep < steps.length) {
            tutorialTitle.textContent = steps[this.tutorialStep].title;
            tutorialText.textContent = steps[this.tutorialStep].text;
            tutorialProgress.textContent = `${this.tutorialStep + 1}/${steps.length}`;
            tutorialElement.style.display = 'flex';
        } else {
            this.completeTutorial();
        }
    }
    
    nextTutorialStep() {
        this.tutorialStep++;
        this.showTutorialStep();
    }
    
    skipTutorial() {
        this.completeTutorial();
    }
    
    completeTutorial() {
        this.showTutorial = false;
        this.tutorialCompleted = true;
        document.getElementById('tutorial-screen').style.display = 'none';
        this.showLevelGoal = true;
        this.levelGoalTime = Date.now();
    }
    
    pauseGame() {
        this.gameState = 'paused';
        document.getElementById('pause-screen').style.display = 'flex';
    }
    
    resumeGame() {
        this.gameState = 'playing';
        document.getElementById('pause-screen').style.display = 'none';
    }
    
    restartGame() {
        this.score = 0;
        this.level = 1;
        this.lives = 3;
        this.showTutorial = true;
        this.tutorialStep = 0;
        this.tutorialCompleted = false;
        this.player = new Player(this);
        this.platforms = [];
        this.coins = [];
        this.enemies = [];
        this.attacks = [];
        this.generateLevel();
        this.gameState = 'playing';
        document.getElementById('game-over-screen').style.display = 'none';
        document.getElementById('pause-screen').style.display = 'none';
        document.getElementById('level-complete-screen').style.display = 'none';
        this.updateUI();
    }
    
    nextLevel() {
        this.level++;
        this.player = new Player(this);
        this.platforms = [];
        this.coins = [];
        this.enemies = [];
        this.attacks = [];
        this.generateLevel();
        this.gameState = 'playing';
        this.showLevelGoal = true;
        this.levelGoalTime = Date.now();
        document.getElementById('level-complete-screen').style.display = 'none';
        this.updateUI();
    }
    
    generateLevel() {
        // Всегда добавляем землю
        this.platforms = [
            new Platform(this, -100, this.height - 40, this.width + 200, 100),
        ];
        
        // Для уровней 1-3 используем предопределенные платформы
        // Для уровней > 3 генерируем случайные уровни
        const levelPlatforms = this.level <= 3 ? this.getLevelPlatforms() : this.generateRandomPlatforms();
        this.platforms.push(...levelPlatforms);
        
        this.coins = this.level <= 3 ? this.getLevelCoins() : this.generateRandomCoins();
        this.enemies = this.level <= 3 ? this.getLevelEnemies() : this.generateRandomEnemies();
    }
    
    getLevelPlatforms() {
        const platforms = [];
        
        switch(this.level) {
            case 1:
                platforms.push(
                    new Platform(this, 200, 400, 120, 20),
                    new Platform(this, 400, 350, 120, 20),
                    new Platform(this, 150, 300, 120, 20),
                    new Platform(this, 350, 250, 120, 20),
                    new Platform(this, 500, 200, 120, 20),
                    new Platform(this, 200, 150, 120, 20)
                );
                break;
                
            case 2:
                platforms.push(
                    new Platform(this, 150, 400, 100, 20),
                    new Platform(this, 350, 380, 100, 20),
                    new Platform(this, 550, 360, 100, 20),
                    new Platform(this, 200, 300, 100, 20),
                    new Platform(this, 450, 280, 100, 20),
                    new Platform(this, 300, 220, 100, 20),
                    new Platform(this, 500, 180, 100, 20),
                    new Platform(this, 150, 140, 100, 20)
                );
                break;
                
            case 3:
                platforms.push(
                    new Platform(this, 100, 400, 100, 20),
                    new Platform(this, 300, 370, 100, 20),
                    new Platform(this, 500, 340, 100, 20),
                    new Platform(this, 200, 300, 100, 20),
                    new Platform(this, 400, 270, 100, 20),
                    new Platform(this, 600, 240, 100, 20),
                    new Platform(this, 150, 200, 100, 20),
                    new Platform(this, 350, 170, 100, 20),
                    new Platform(this, 550, 140, 100, 20),
                    new Platform(this, 250, 100, 100, 20)
                );
                break;
        }
        
        return platforms;
    }
    
    generateRandomPlatforms() {
        const platforms = [];
        const platformCount = 10 + this.level; // Увеличиваем количество платформ с уровнем
        
        // Создаем платформы с разной высотой и положением
        for (let i = 0; i < platformCount; i++) {
            const width = 80 + Math.random() * 80; // Случайная ширина от 80 до 160
            const x = Math.random() * (this.width - width);
            const y = 100 + Math.random() * (this.height - 200); // Случайная высота
            
            // Проверяем, чтобы платформы не пересекались слишком сильно
            let validPosition = true;
            for (const platform of platforms) {
                if (Math.abs(platform.y - y) < 40 && 
                    ((x < platform.x + platform.width && x + width > platform.x) ||
                     (platform.x < x + width && platform.x + platform.width > x))) {
                    validPosition = false;
                    break;
                }
            }
            
            if (validPosition) {
                platforms.push(new Platform(this, x, y, width, 20));
            }
        }
        
        return platforms;
    }
    
    getLevelCoins() {
        const coins = [];
        let coinCount = 8 + (this.level * 2);
        
        for (let i = 0; i < coinCount; i++) {
            const x = 100 + (i * 60) % 600;
            const y = 100 + Math.floor(i / 6) * 80;
            coins.push(new Coin(this, x, y));
        }
        
        return coins;
    }
    
    generateRandomCoins() {
        const coins = [];
        const coinCount = 10 + this.level * 2; // Увеличиваем количество монет с уровнем
        
        for (let i = 0; i < coinCount; i++) {
            // Размещаем монеты на платформах или рядом с ними
            const platform = this.platforms[Math.floor(Math.random() * this.platforms.length)];
            const x = platform.x + Math.random() * (platform.width - 20);
            const y = platform.y - 30;
            coins.push(new Coin(this, x, y));
        }
        
        return coins;
    }
    
    getLevelEnemies() {
        const enemies = [];
        let enemyCount = 1 + this.level;
        
        for (let i = 0; i < enemyCount; i++) {
            const x = 200 + (i * 150);
            const y = this.height - 120 - (i * 30);
            enemies.push(new Enemy(this, x, y));
        }
        
        return enemies;
    }
    
    generateRandomEnemies() {
        const enemies = [];
        const enemyCount = 2 + this.level; // Увеличиваем количество врагов с уровнем
        
        for (let i = 0; i < enemyCount; i++) {
            // Размещаем врагов на платформах
            const platform = this.platforms[Math.floor(Math.random() * this.platforms.length)];
            const x = platform.x + Math.random() * (platform.width - 30);
            const y = platform.y - 30;
            enemies.push(new Enemy(this, x, y));
        }
        
        return enemies;
    }
    
    addAttack(x, y, direction) {
        this.attacks.push(new Attack(this, x, y, direction));
    }
    
    update(deltaTime) {
        if (this.gameState !== 'playing') return;
        
        // Скрываем подсказку уровня через 3 секунды
        if (this.showLevelGoal && Date.now() - this.levelGoalTime > 3000) {
            this.showLevelGoal = false;
        }
        
        this.player.update(deltaTime);
        
        // Обновление врагов
        this.enemies.forEach(enemy => {
            if (enemy.active) {
                enemy.update(deltaTime);
            }
        });
        
        // Обновление монет (анимация)
        this.coins.forEach(coin => {
            coin.update(deltaTime);
        });
        
        // Обновление атак
        this.attacks.forEach(attack => {
            attack.update();
        });
        
        // Удаляем неактивные атаки
        this.attacks = this.attacks.filter(attack => attack.active);
        
        // Проверка столкновений атак с врагами
        this.attacks.forEach(attack => {
            this.enemies.forEach(enemy => {
                if (enemy.active && this.collisionSystem.checkCollision(attack, enemy)) {
                    enemy.active = false;
                    attack.active = false;
                    this.score += 25;
                    this.updateUI();
                    
                    // Визуальный эффект при убийстве врага
                    this.createEnemyDeathEffect(enemy.x + enemy.width/2, enemy.y + enemy.height/2);
                }
            });
        });
        
        // Проверка столкновений с монетами
        for (let i = this.coins.length - 1; i >= 0; i--) {
            if (this.collisionSystem.checkCollision(this.player, this.coins[i])) {
                this.score += 10;
                this.coins.splice(i, 1);
                this.updateUI();
            }
        }
        
        // Проверка столкновений с врагами
        this.enemies.forEach(enemy => {
            if (enemy.active && this.collisionSystem.checkCollision(this.player, enemy)) {
                if (this.player.velocityY > 0 && 
                    this.player.y + this.player.height < enemy.y + enemy.height * 0.7) {
                    // Уничтожение врага прыжком сверху
                    enemy.active = false;
                    this.player.velocityY = -12;
                    this.score += 25;
                    this.updateUI();
                    this.createEnemyDeathEffect(enemy.x + enemy.width/2, enemy.y + enemy.height/2);
                } else {
                    // Получение урона
                    this.lives--;
                    this.updateUI();
                    
                    if (this.lives <= 0) {
                        this.gameOver();
                    } else {
                        this.player.respawn();
                        // Очищаем атаки при респавне
                        this.attacks = [];
                    }
                }
            }
        });
        
        // Проверка завершения уровня
        const activeEnemies = this.enemies.filter(enemy => enemy.active);
        if (this.coins.length === 0 && activeEnemies.length === 0) {
            this.completeLevel();
        }
    }
    
    createEnemyDeathEffect(x, y) {
        // Простой визуальный эффект при убийстве врага
        const ctx = this.ctx;
        
        // Вспышка
        ctx.fillStyle = 'rgba(255, 255, 100, 0.7)';
        ctx.beginPath();
        ctx.arc(x, y, 20, 0, Math.PI * 2);
        ctx.fill();
        
        // Частицы
        ctx.fillStyle = 'rgba(255, 100, 50, 0.8)';
        for (let i = 0; i < 8; i++) {
            const angle = (i / 8) * Math.PI * 2;
            const distance = 15;
            ctx.fillRect(
                x + Math.cos(angle) * distance - 2,
                y + Math.sin(angle) * distance - 2,
                4, 4
            );
        }
    }
    
    completeLevel() {
        this.gameState = 'levelComplete';
        document.getElementById('level-score').textContent = this.score;
        document.getElementById('level-complete-screen').style.display = 'flex';
        this.saveProgress();
    }
    
    gameOver() {
        this.gameState = 'gameOver';
        document.getElementById('final-score').textContent = this.score;
        document.getElementById('game-over-screen').style.display = 'flex';
    }
    
    updateUI() {
        document.getElementById('score').textContent = this.score;
        document.getElementById('level').textContent = this.level;
        document.getElementById('lives').textContent = this.lives;
    }
    
    saveProgress() {
        const bestScore = localStorage.getItem('platformerBestScore') || 0;
        if (this.score > bestScore) {
            localStorage.setItem('platformerBestScore', this.score);
        }
        localStorage.setItem('platformerCurrentLevel', this.level);
    }
    
    loadProgress() {
        const bestScore = localStorage.getItem('platformerBestScore');
        const currentLevel = localStorage.getItem('platformerCurrentLevel');
        
        if (bestScore) {
            // Можно отображать лучший счет в UI
        }
        
        if (currentLevel) {
            this.level = parseInt(currentLevel);
        }
    }
    
    render() {
        // Очистка холста
        this.ctx.fillStyle = '#1a1a2e';
        this.ctx.fillRect(0, 0, this.width, this.height);
        
        // Фоновые элементы
        this.drawBackground();
        
        // Отрисовка игровых объектов
        this.platforms.forEach(platform => platform.draw());
        this.coins.forEach(coin => coin.draw());
        this.enemies.forEach(enemy => {
            if (enemy.active) enemy.draw();
        });
        
        // Отрисовка атак ПЕРЕД игроком (чтобы были видны)
        this.attacks.forEach(attack => {
            attack.draw();
        });
        
        // Отрисовка игрока
        this.player.draw();
        
        // Эффекты уровня
        this.drawLevelEffects();
        
        // Подсказка целей уровня в начале
        if (this.showLevelGoal) {
            this.drawLevelGoal();
        }
    }
    
    drawBackground() {
        // Простой звездный фон
        this.ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
        for (let i = 0; i < 20; i++) {
            const x = (i * 47) % this.width;
            const y = (i * 31) % 100;
            const size = Math.sin(Date.now() * 0.001 + i) * 1 + 1;
            this.ctx.fillRect(x, y, size, size);
        }
    }
    
    drawLevelEffects() {
        // Индикатор уровня в углу
        this.ctx.fillStyle = 'rgba(233, 69, 96, 0.3)';
        this.ctx.font = '16px Arial';
        this.ctx.fillText(`Уровень ${this.level}`, 10, this.height - 10);
    }
    
    drawLevelGoal() {
        // Подсказка целей уровня в центре экрана
        const progress = Math.min(1, (Date.now() - this.levelGoalTime) / 3000);
        const alpha = 1 - progress;
        
        this.ctx.fillStyle = `rgba(0, 0, 0, 0.7)`;
        this.ctx.fillRect(this.width/2 - 200, this.height/2 - 50, 400, 100);
        
        this.ctx.fillStyle = `rgba(255, 215, 102, ${alpha})`;
        this.ctx.font = 'bold 24px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.fillText('Цели уровня:', this.width/2, this.height/2 - 15);
        
        this.ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
        this.ctx.font = '18px Arial';
        this.ctx.fillText('Собери все монеты и уничтожь всех врагов', this.width/2, this.height/2 + 15);
        this.ctx.textAlign = 'left';
    }
    
    gameLoop(timestamp) {
        this.deltaTime = timestamp - this.lastTime;
        this.lastTime = timestamp;
        
        this.update(this.deltaTime);
        this.render();
        
        requestAnimationFrame((time) => this.gameLoop(time));
    }
}