export class Enemy {
    constructor(game, x, y) {
        this.game = game;
        this.x = x;
        this.y = y;
        this.width = 32;
        this.height = 32;
        this.velocityX = 1.0 + Math.random() * 0.8;  // было 1.5 + random * 1
        this.active = true;
        this.moveDistance = 0;
        this.maxMoveDistance = 150 + Math.random() * 100;
        this.startX = x;
        this.animationTime = 0;
    }
    
    update(deltaTime) {
        if (!this.active) return;
        
        this.animationTime += deltaTime * 0.01;
        this.x += this.velocityX;
        this.moveDistance += Math.abs(this.velocityX);
        
        if (this.moveDistance >= this.maxMoveDistance) {
            this.velocityX *= -1;
            this.moveDistance = 0;
        }
        
        this.checkPlatformEdges();
    }
    
    checkPlatformEdges() {
        let onPlatform = false;
        
        this.game.platforms.forEach(platform => {
            if (this.x >= platform.x && 
                this.x + this.width <= platform.x + platform.width &&
                Math.abs((this.y + this.height) - platform.y) < 5) {
                onPlatform = true;
            }
            
            const nextX = this.x + this.velocityX;
            if ((nextX <= platform.x || nextX + this.width >= platform.x + platform.width) &&
                Math.abs((this.y + this.height) - platform.y) < 5) {
                this.velocityX *= -1;
            }
        });
        
        if (!onPlatform) {
            this.velocityX *= -1;
        }
    }
    
    draw() {
        if (!this.active) return;
        
        const ctx = this.game.ctx;
        const spikeOffset = Math.sin(this.animationTime * 3) * 2;
        
        ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
        ctx.fillRect(this.x - 3, this.y + this.height + 2, this.width + 6, 6);
        
        ctx.fillStyle = '#6a0572';
        ctx.fillRect(this.x, this.y, this.width, this.height);
        
        ctx.fillStyle = '#4a0363';
        for (let i = 0; i < 4; i++) {
            ctx.fillRect(this.x + 4 + i * 8, this.y - 6 + spikeOffset, 6, 6);
        }
        
        ctx.fillStyle = 'white';
        if (this.velocityX > 0) {
            ctx.fillRect(this.x + 20, this.y + 8, 6, 6);
            ctx.fillRect(this.x + 20, this.y + 20, 6, 6);
        } else {
            ctx.fillRect(this.x + 6, this.y + 8, 6, 6);
            ctx.fillRect(this.x + 6, this.y + 20, 6, 6);
        }
        
        ctx.fillStyle = '#e94560';
        const pupilOffset = Math.sin(this.animationTime) * 1;
        if (this.velocityX > 0) {
            ctx.fillRect(this.x + 22 + pupilOffset, this.y + 10, 2, 2);
            ctx.fillRect(this.x + 22 + pupilOffset, this.y + 22, 2, 2);
        } else {
            ctx.fillRect(this.x + 8 + pupilOffset, this.y + 10, 2, 2);
            ctx.fillRect(this.x + 8 + pupilOffset, this.y + 22, 2, 2);
        }
        
        ctx.fillStyle = '#ff0000';
        ctx.fillRect(this.x + 12, this.y + 26, 8, 3);
    }
}