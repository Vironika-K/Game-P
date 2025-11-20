export class CollisionSystem {
    static checkCollision(obj1, obj2) {
        const collision = 
            obj1.x < obj2.x + obj2.width &&
            obj1.x + obj1.width > obj2.x &&
            obj1.y < obj2.y + obj2.height &&
            obj1.y + obj1.height > obj2.y;
        
        // Отладочная информация (можно включить при необходимости)
        if (collision && obj1.constructor.name === 'Attack' && obj2.constructor.name === 'Enemy') {
            console.log('Attack hit!', {
                attack: { x: obj1.x, y: obj1.y, width: obj1.width, height: obj1.height },
                enemy: { x: obj2.x, y: obj2.y, width: obj2.width, height: obj2.height }
            });
        }
        
        return collision;
    }

    static checkPlatformCollision(player, platform) {
        return player.x < platform.x + platform.width &&
               player.x + player.width > platform.x &&
               player.y + player.height > platform.y &&
               player.y + player.height < platform.y + platform.height &&
               player.velocityY > 0;
    }
    
    static getCollisionSide(obj1, obj2) {
        const dx = (obj1.x + obj1.width / 2) - (obj2.x + obj2.width / 2);
        const dy = (obj1.y + obj1.height / 2) - (obj2.y + obj2.height / 2);
        const width = (obj1.width + obj2.width) / 2;
        const height = (obj1.height + obj2.height) / 2;
        const crossWidth = width * dy;
        const crossHeight = height * dx;
        
        if (Math.abs(dx) <= width && Math.abs(dy) <= height) {
            if (crossWidth > crossHeight) {
                return crossWidth > -crossHeight ? 'bottom' : 'left';
            } else {
                return crossWidth > -crossHeight ? 'right' : 'top';
            }
        }
        return null;
    }
    
    static isCollidingFromAbove(player, platform) {
        return player.velocityY > 0 && 
               player.y + player.height > platform.y &&
               player.y + player.height < platform.y + platform.height / 2 &&
               player.x + player.width > platform.x &&
               player.x < platform.x + platform.width;
    }
    
    static isCollidingFromBelow(player, platform) {
        return player.velocityY < 0 && 
               player.y < platform.y + platform.height &&
               player.y > platform.y + platform.height / 2 &&
               player.x + player.width > platform.x &&
               player.x < platform.x + platform.width;
    }
    
    static isCollidingFromLeft(player, platform) {
        return player.velocityX > 0 && 
               player.x + player.width > platform.x &&
               player.x + player.width < platform.x + platform.width / 2 &&
               player.y + player.height > platform.y &&
               player.y < platform.y + platform.height;
    }
    
    static isCollidingFromRight(player, platform) {
        return player.velocityX < 0 && 
               player.x < platform.x + platform.width &&
               player.x > platform.x + platform.width / 2 &&
               player.y + player.height > platform.y &&
               player.y < platform.y + platform.height;
    }
}