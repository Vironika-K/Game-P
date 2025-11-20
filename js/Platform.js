export class Platform {
    constructor(game, x, y, width, height, type = 'normal') {
        this.game = game;
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
        this.type = type;
    }
    
    draw() {
        const ctx = this.game.ctx;
        
        const gradient = ctx.createLinearGradient(this.x, this.y, this.x, this.y + this.height);
        gradient.addColorStop(0, '#1a936f');
        gradient.addColorStop(1, '#114b5f');
        ctx.fillStyle = gradient;
        ctx.fillRect(this.x, this.y, this.width, this.height);
        
        ctx.fillStyle = '#0d3b2a';
        for (let i = 0; i < this.width; i += 25) {
            ctx.fillRect(this.x + i, this.y, 15, 4);
        }
        
        ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
        ctx.fillRect(this.x, this.y, 3, this.height);
        ctx.fillRect(this.x + this.width - 3, this.y, 3, this.height);
    }
}