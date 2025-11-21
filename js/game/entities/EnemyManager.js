// Enemy Manager
import { Enemy } from './Enemy.js';

export class EnemyManager {
    constructor(canvasWidth, canvasHeight, levelData, floorY = 0) {
        this.canvasWidth = canvasWidth;
        this.canvasHeight = canvasHeight;
        this.levelData = levelData;
        this.floorY = floorY; // Y position where floor starts (wall ends)
        this.enemies = [];
        this.enemyProjectiles = [];
        this.spawnTimer = 0;
        this.spawnedCount = 0;
        this.spawnInterval = levelData?.spawnRate || 2000;
    }
    
    spawnEnemies() {
        if (this.spawnedCount >= this.levelData.enemyCount) {
            return; // All enemies spawned
        }
        
        this.spawnTimer += 16; // Assuming ~60 FPS
        
        if (this.spawnTimer >= this.spawnInterval) {
            this.spawnTimer = 0;
            
            // Get random enemy type from level data
            const enemyTypes = this.levelData.enemyTypes || ['white'];
            const enemyType = enemyTypes[Math.floor(Math.random() * enemyTypes.length)];
            
            // Determine enemy class (70% ranged, 30% melee)
            const enemyClass = Math.random() < 0.7 ? 'ranged' : 'melee';
            
            // Spawn enemy at random edge position
            this.spawnEnemy(enemyType, enemyClass);
            this.spawnedCount++;
        }
    }
    
    spawnEnemy(type = 'white', enemyClass = 'ranged') {
        // Spawn at random edge, but only on floor area (not on wall)
        // Floor starts at floorY, so enemies spawn only from floorY to canvasHeight
        const side = Math.floor(Math.random() * 4);
        let x, y;
        
        switch (side) {
            case 0: // Top edge of floor (not wall)
                x = Math.random() * this.canvasWidth;
                y = this.floorY - 20; // Spawn just above floor
                break;
            case 1: // Right edge (only on floor)
                x = this.canvasWidth + 20;
                y = this.floorY + Math.random() * (this.canvasHeight - this.floorY);
                break;
            case 2: // Bottom edge
                x = Math.random() * this.canvasWidth;
                y = this.canvasHeight + 20;
                break;
            case 3: // Left edge (only on floor)
                x = -20;
                y = this.floorY + Math.random() * (this.canvasHeight - this.floorY);
                break;
        }
        
        this.enemies.push(new Enemy(x, y, type, enemyClass));
    }
    
    update(deltaTime, target, projectileManager) {
        // Create a floor-constrained target position for enemies
        // Enemies should only move towards player if player is on floor
        const floorTarget = {
            x: target.x,
            y: Math.max(this.floorY + target.radius, target.y) // Keep target Y at floor level minimum
        };
        
        // Update all enemies
        this.enemies.forEach(enemy => {
            // Use floor-constrained target for movement
            enemy.update(deltaTime, floorTarget, projectileManager);
            
            // Force enemies to stay on floor - clamp Y position
            enemy.y = Math.max(this.floorY + enemy.radius, Math.min(this.canvasHeight - enemy.radius, enemy.y));
            
            // Keep enemies within canvas bounds horizontally
            enemy.x = Math.max(enemy.radius, Math.min(this.canvasWidth - enemy.radius, enemy.x));
        });
        
        // Remove dead enemies
        this.enemies = this.enemies.filter(enemy => enemy.health > 0);
    }
    
    getEnemyProjectiles() {
        // Get all enemy projectiles from projectile manager
        return this.enemyProjectiles || [];
    }
    
    setEnemyProjectiles(projectiles) {
        this.enemyProjectiles = projectiles;
    }
    
    getTotalEnemies() {
        return this.enemies.length;
    }
    
    getSpawnedCount() {
        return this.spawnedCount;
    }
    
    removeEnemy(enemy) {
        const index = this.enemies.indexOf(enemy);
        if (index > -1) {
            this.enemies.splice(index, 1);
        }
    }
    
    render(ctx) {
        this.enemies.forEach(enemy => {
            enemy.render(ctx);
        });
    }
}

