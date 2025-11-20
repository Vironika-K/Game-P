import { Game } from './Game.js';

class PlatformerGame {
    constructor() {
        this.canvas = document.getElementById('game-canvas');
        this.game = null;
        this.init();
    }

    init() {
        // Ждем полной загрузки DOM перед инициализацией игры
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => this.startGame());
        } else {
            this.startGame();
        }
    }

    startGame() {
        this.game = new Game(this.canvas);
    }
}

// Запуск игры
new PlatformerGame();