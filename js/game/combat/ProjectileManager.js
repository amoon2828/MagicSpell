// Projectile Manager
import { Projectile } from './Projectile.js';

export class ProjectileManager {
    constructor() {
        this.projectiles = [];
        this.shootCooldown = 0;
        this.shootInterval = 500; // milliseconds
    }
    
    shoot(x, y, targetX, targetY, damage, speed, color = '#00ffff', size = 5, isEnemyProjectile = false) {
        // For enemy projectiles, no cooldown check
        if (!isEnemyProjectile) {
            if (this.shootCooldown > 0) return false;
            this.shootCooldown = this.shootInterval;
        }
        
        this.projectiles.push(new Projectile(x, y, targetX, targetY, damage, speed, color, size, isEnemyProjectile));
        return true;
    }
    
    update(deltaTime) {
        // Update cooldown
        if (this.shootCooldown > 0) {
            this.shootCooldown -= deltaTime;
            if (this.shootCooldown < 0) this.shootCooldown = 0;
        }
        
        // Update projectiles
        this.projectiles.forEach(projectile => {
            projectile.update(deltaTime);
        });
        
        // Remove inactive projectiles
        this.projectiles = this.projectiles.filter(p => p.active);
    }
    
    render(ctx) {
        this.projectiles.forEach(projectile => {
            projectile.render(ctx);
        });
    }
}

