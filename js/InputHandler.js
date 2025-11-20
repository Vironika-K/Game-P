export class InputHandler {
    constructor() {
        this.keys = {};
        this.keyPressCallbacks = {};
        
        this.setupEventListeners();
    }
    
    setupEventListeners() {
        window.addEventListener('keydown', (e) => {
            this.keys[e.code] = true;
            
            if (this.keyPressCallbacks[e.code]) {
                this.keyPressCallbacks[e.code]();
            }
        });
        
        window.addEventListener('keyup', (e) => {
            this.keys[e.code] = false;
        });
        
        window.addEventListener('keydown', (e) => {
            if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'KeyW', 'KeyA', 'KeyS', 'KeyD', 'KeyP', 'KeyF', 'KeyJ', 'Escape'].includes(e.code)) {
                e.preventDefault();
            }
        });
    }
    
    onKeyPress(keyCode, callback) {
        this.keyPressCallbacks[keyCode] = callback;
    }
    
    isKeyPressed(keyCode) {
        return this.keys[keyCode] || false;
    }
}