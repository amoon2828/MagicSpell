// Level Manager - Manages game levels and missions
export class LevelManager {
    constructor() {
        this.currentLevel = 1;
        this.levels = this.initializeLevels();
        this.currentLevelData = null;
    }
    
    initializeLevels() {
        return [
            {
                id: 1,
                name: "Темний коридор",
                description: "Перша місія в старому замку",
                enemyCount: 10,
                enemyTypes: ['white', 'white'],
                spawnRate: 2000,
                theme: 'castle',
                background: '#1a0a1a'
            },
            {
                id: 2,
                name: "Забуті руїни",
                description: "Руїни старого замку",
                enemyCount: 15,
                enemyTypes: ['white', 'blue'],
                spawnRate: 1800,
                theme: 'ruins',
                background: '#0f0a0f'
            }
            // Add more levels as needed
        ];
    }
    
    getLevel(levelId) {
        return this.levels.find(l => l.id === levelId) || this.levels[0];
    }
    
    startLevel(levelId) {
        this.currentLevel = levelId;
        this.currentLevelData = this.getLevel(levelId);
        return this.currentLevelData;
    }
    
    isLevelComplete(enemyCount) {
        return enemyCount === 0 && this.currentLevelData && 
               this.currentLevelData.enemyCount <= 0;
    }
    
    getNextLevel() {
        return this.levels.find(l => l.id === this.currentLevel + 1);
    }
}


