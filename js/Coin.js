export class Coin {
    constructor(game, x, y) {
        this.game = game;
        this.x = x;
        this.y = y;
        this.width = 16;
        this.height = 16;
        this.collected = false;
        this.animationTime = 0;
    }
    
    update(deltaTime) {
        if (this.collected) return;
        this.animationTime += deltaTime * 0.005;
    }
    
    draw() {
        if (this.collected) return;
        
        this.update(16);
        
        const ctx = this.game.ctx;
        const centerX = this.x + this.width / 2;
        const centerY = this.y + this.height / 2;
        const bobOffset = Math.sin(this.animationTime) * 3;
        const scale = 1 + Math.sin(this.animationTime * 1,5) * 0.1;
        
        ctx.fillStyle = '#ffd166';
        ctx.beginPath();
        ctx.arc(centerX, centerY + bobOffset, (this.width / 2) * scale, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.fillStyle = '#ffb142';
        ctx.beginPath();
        ctx.arc(centerX, centerY + bobOffset, (this.width / 3) * scale, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
        ctx.beginPath();
        ctx.arc(centerX - 3, centerY + bobOffset - 3, 2, 0, Math.PI * 2);
        ctx.fill();
        
        const rotation = this.animationTime * 2;
        ctx.strokeStyle = '#e6ac00';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(centerX, centerY + bobOffset, this.width / 2 - 2, rotation, rotation + Math.PI);
        ctx.stroke();
    }
}