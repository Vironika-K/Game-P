export class Attack {
    constructor(game, x, y, direction) {
        this.game = game;
        this.x = x;
        this.y = y;
        this.width = 50; // Увеличим ширину атаки
        this.height = 35; // Увеличим высоту атаки
        this.direction = direction;
        this.duration = 300;
        this.startTime = Date.now();
        this.active = true;
    }
    
    update() {
        // Позиция атаки следует за игроком, но на уровне врагов
        if (this.direction === 1) {
            this.x = this.game.player.x + this.game.player.width - 15;
        } else {
            this.x = this.game.player.x - this.width + 15;
        }
        
        // Позиционируем атаку на уровне середины игрока (где находятся враги)
        this.y = this.game.player.y + this.game.player.height / 2 - this.height / 2;
        
        // Деактивируем атаку после истечения времени
        if (Date.now() - this.startTime > this.duration) {
            this.active = false;
        }
    }
    
    draw() {
        if (!this.active) return;
        
        const ctx = this.game.ctx;
        const progress = (Date.now() - this.startTime) / this.duration;
        const alpha = 0.7 - progress * 0.5;
        
        // Основной эффект атаки
        ctx.fillStyle = `rgba(255, 255, 100, ${alpha})`;
        ctx.fillRect(this.x, this.y, this.width, this.height);
        
        // Граница атаки
        ctx.strokeStyle = `rgba(255, 200, 50, ${alpha})`;
        ctx.lineWidth = 2;
        ctx.strokeRect(this.x, this.y, this.width, this.height);
        
        // Эффект частиц
        ctx.fillStyle = `rgba(255, 200, 50, ${alpha * 0.7})`;
        for (let i = 0; i < 5; i++) {
            const offsetX = Math.random() * this.width;
            const offsetY = Math.random() * this.height;
            const size = Math.random() * 3 + 2;
            ctx.fillRect(this.x + offsetX, this.y + offsetY, size, size);
        }
        
        // Волновой эффект
        ctx.strokeStyle = `rgba(255, 150, 50, ${alpha * 0.4})`;
        ctx.lineWidth = 1;
        const waveOffset = progress * 10;
        ctx.beginPath();
        ctx.arc(
            this.direction === 1 ? this.x + this.width : this.x,
            this.y + this.height / 2,
            15 + waveOffset,
            0,
            Math.PI * 2
        );
        ctx.stroke();
    }
}