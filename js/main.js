// Magic Spell - Main Game Entry Point
import { Game } from './game/Game.js';
import { UIManager } from './ui/UIManager.js';
import { SettingsManager } from './ui/SettingsManager.js';

// Initialize game when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    const canvas = document.getElementById('game-canvas');
    if (!canvas) {
        console.error('Canvas not found!');
        return;
    }
    
    const settingsManager = new SettingsManager();
    const uiManager = new UIManager(settingsManager);
    
    // Set canvas size
    function resizeCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }
    
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    
    // Initialize game
    const game = new Game(canvas, uiManager, settingsManager);
    game.start();
    
    // Make game instance globally accessible for pause/resume
    window.gameInstance = game;
    
    // Settings button handler (in-game)
    const settingsButton = document.getElementById('settings-button');
    if (settingsButton) {
        settingsButton.addEventListener('click', () => {
            settingsManager.toggleSettings();
        });
    }
    
    // Settings button on main menu
    const mainMenuSettingsButton = document.getElementById('main-menu-settings-button');
    if (mainMenuSettingsButton) {
        mainMenuSettingsButton.addEventListener('click', () => {
            settingsManager.toggleSettings();
        });
    }
    
    // Restart button handler
    const restartButton = document.getElementById('restart-button');
    if (restartButton) {
        restartButton.addEventListener('click', () => {
            game.restart();
        });
    }
    
    // Return to main menu button handler (in settings)
    const settingsMainMenuButton = document.getElementById('settings-main-menu');
    if (settingsMainMenuButton) {
        settingsMainMenuButton.addEventListener('click', () => {
            // Close settings menu
            settingsManager.toggleSettings();
            // Return to main menu
            game.returnToMainMenu();
        });
    }
});


