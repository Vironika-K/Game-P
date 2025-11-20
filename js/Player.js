export class Player {
    constructor(game) {
        this.game = game;
        this.width = 32;
        this.height = 48;
        this.x = 50;
        this.y = 300;
        this.velocityX = 0;
        this.velocityY = 0;
        this.jumping = false;
        this.facingRight = true;
        this.respawnX = 50;
        this.respawnY = 300;
        
        this.walkCycle = 0;
        this.isMoving = false;
        this.jumpStartTime = 0;
        
        // Атака
        this.isAttacking = false;
        this.attackCooldown = 0;
        this.attackCooldownTime = 400;
        this.attackAnimationTime = 0;
    }
    
    update(deltaTime) {
        // Обновляем кулдаун атаки
        if (this.attackCooldown > 0) {
            this.attackCooldown -= deltaTime;
        }
        
        // Обновляем анимацию атаки
        if (this.isAttacking) {
            this.attackAnimationTime += deltaTime;
            if (this.attackAnimationTime > 200) {
                this.isAttacking = false;
                this.attackAnimationTime = 0;
            }
        }
        
        // Применение гравитации
        this.velocityY += this.game.gravity;
        
        // Обработка ввода
        this.handleInput();
        
        // Обновление позиции
        this.x += this.velocityX;
        this.y += this.velocityY;
        
        // Ограничение движения по горизонтали
        if (this.x < 0) this.x = 0;
        if (this.x + this.width > this.game.width) this.x = this.game.width - this.width;
        
        // Проверка столкновений с платформами
        this.handlePlatformCollisions();
        
        // Проверка выхода за нижнюю границу
        if (this.y > this.game.height) {
            this.handleFallDeath();
        }
        
        // Обновление анимации
        this.updateAnimation(deltaTime);
    }
    
    handleInput() {
        const { inputHandler } = this.game;
        this.isMoving = false;
        
        if (inputHandler.keys['ArrowLeft'] || inputHandler.keys['KeyA']) {
            this.velocityX = -4;
            this.facingRight = false;
            this.isMoving = true;
        } else if (inputHandler.keys['ArrowRight'] || inputHandler.keys['KeyD']) {
            this.velocityX = 4;
            this.facingRight = true;
            this.isMoving = true;
        } else {
            this.velocityX *= this.game.friction;
        }
        
        // Прыжок
        const jumpPressed = inputHandler.keys['Space'] || inputHandler.keys['KeyW'] || inputHandler.keys['ArrowUp'];
        if (jumpPressed && !this.jumping) {
            this.velocityY = -11;
            this.jumping = true;
            this.jumpStartTime = Date.now();
        }
        
        // Атака (F или J)
        const attackPressed = inputHandler.keys['KeyF'] || inputHandler.keys['KeyJ'];
        if (attackPressed && this.attackCooldown <= 0 && !this.isAttacking) {
            this.attack();
        }
    }
    
    attack() {
        this.isAttacking = true;
        this.attackCooldown = this.attackCooldownTime;
        this.attackAnimationTime = 0;
        
        // Создаем атаку
        this.game.addAttack(this.x, this.y, this.facingRight ? 1 : -1);
    }
    
    handlePlatformCollisions() {
        this.jumping = true;
        this.game.platforms.forEach(platform => {
            if (this.velocityY > 0 &&
                this.game.collisionSystem.checkCollision(this, platform) &&
                this.y + this.height > platform.y &&
                this.y + this.height < platform.y + platform.height) {
                
                this.y = platform.y - this.height;
                this.velocityY = 0;
                this.jumping = false;
            }
        });
    }
    
    handleFallDeath() {
        this.game.lives--;
        this.game.updateUI();
        
        if (this.game.lives <= 0) {
            this.game.gameOver();
        } else {
            this.respawn();
        }
    }
    
    updateAnimation(deltaTime) {
        if (this.isMoving) {
            this.walkCycle += deltaTime * 0.01;
        }
    }
    
    respawn() {
        this.x = this.respawnX;
        this.y = this.respawnY;
        this.velocityX = 0;
        this.velocityY = 0;
        this.jumping = false;
        this.isAttacking = false;
        this.attackCooldown = 0;
    }
    
    draw() {
        const ctx = this.game.ctx;
        
        // Тень
        ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
        ctx.fillRect(this.x - 5, this.y + this.height + 2, this.width + 10, 8);
        
        // Тело игрока (меняем цвет при атаке)
        const bodyColor = this.isAttacking ? '#ff8c00' : '#e94560';
        ctx.fillStyle = bodyColor;
        ctx.fillRect(this.x, this.y, this.width, this.height);
        
        // Анимация ходьбы
        let legOffset = 0;
        if (this.isMoving) {
            legOffset = Math.sin(this.walkCycle * 5) * 4;
        }
        
        // Ноги
        ctx.fillStyle = this.isAttacking ? '#d2691e' : '#b03050';
        ctx.fillRect(this.x + 6, this.y + this.height - 12, 8, 12 + legOffset);
        ctx.fillRect(this.x + this.width - 14, this.y + this.height - 12, 8, 12 - legOffset);
        
        // Глаза
        ctx.fillStyle = 'white';
        const eyeX = this.facingRight ? this.x + this.width - 12 : this.x + 4;
        ctx.fillRect(eyeX, this.y + 12, 6, 6);
        
        // Дополнительные детали
        ctx.fillStyle = this.isAttacking ? '#ffaa00' : '#ff6b81';
        ctx.fillRect(this.x + 8, this.y + 25, this.width - 16, 8);
        
        // Анимация атаки - выдвигающаяся рука
        if (this.isAttacking) {
            const attackProgress = this.attackAnimationTime / 200;
            const armLength = 25 * attackProgress;
            
            ctx.fillStyle = '#ffaa00';
            const armX = this.facingRight ? 
                this.x + this.width - 5 + armLength : 
                this.x - 20 - armLength;
            ctx.fillRect(armX, this.y + 15, 20, 10);
            
            // Эффект энергии на руке
            ctx.fillStyle = `rgba(255, 255, 100, ${0.7 * (1 - attackProgress)})`;
            ctx.fillRect(
                this.facingRight ? armX - 5 : armX + 20,
                this.y + 12,
                10,
                16
            );
        }
        
        // Эффект прыжка
        if (this.jumping) {
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(this.x + this.width/2, this.y + this.height/2, 25, 0, Math.PI * 2);
            ctx.stroke();
        }
        
        // Индикатор кулдауна атаки
        if (this.attackCooldown > 0) {
            const cooldownPercent = this.attackCooldown / this.attackCooldownTime;
            ctx.fillStyle = 'rgba(255, 0, 0, 0.5)';
            ctx.fillRect(this.x, this.y - 8, this.width * (1 - cooldownPercent), 4);
        }
    }
}