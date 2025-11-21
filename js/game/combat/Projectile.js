// Projectile Entity
export class Projectile {
    // Static sprite for player projectiles (shared across all instances)
    static playerSprite = null;
    static playerSpriteLoaded = false;
    
    constructor(x, y, targetX, targetY, damage, speed, color = '#00ffff', size = 5, isEnemyProjectile = false) {
        this.startX = x;
        this.startY = y;
        this.x = x;
        this.y = y;
        this.targetX = targetX;
        this.targetY = targetY;
        this.damage = damage;
        this.speed = speed; // pixels per millisecond
        this.radius = size;
        this.active = true;
        this.maxDistance = 800; // maximum travel distance
        this.traveledDistance = 0;
        this.isEnemyProjectile = isEnemyProjectile;
        
        // Calculate direction
        const dx = targetX - x;
        const dy = targetY - y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        if (distance > 0) {
            this.vx = (dx / distance) * speed;
            this.vy = (dy / distance) * speed;
            // Calculate angle for sprite rotation (360 degrees based on flight direction)
            // atan2 gives angle in radians from -PI to PI
            this.angle = Math.atan2(dy, dx);
        } else {
            this.vx = 0;
            this.vy = 0;
            this.angle = 0; // Default: facing right
        }
        
        this.color = color;
        
        // Load player projectile sprite (only for player projectiles)
        if (!isEnemyProjectile && !Projectile.playerSprite) {
            Projectile.playerSprite = new Image();
            Projectile.playerSpriteLoaded = false;
            Projectile.playerSprite.src = './assets/images/11.gif.png';
            Projectile.playerSprite.onload = () => {
                Projectile.playerSpriteLoaded = true;
                console.log('✅ Player projectile sprite (11.gif.png) loaded successfully!');
            };
            Projectile.playerSprite.onerror = (e) => {
                console.warn('⚠️ Player projectile sprite (11.gif.png) not found, using default rendering');
                Projectile.playerSpriteLoaded = false;
            };
        }
    }
    
    update(deltaTime) {
        if (!this.active) return;
        
        const moveX = this.vx * deltaTime;
        const moveY = this.vy * deltaTime;
        this.x += moveX;
        this.y += moveY;
        
        // Track traveled distance
        this.traveledDistance += Math.sqrt(moveX * moveX + moveY * moveY);
        
        // Deactivate if traveled too far
        if (this.traveledDistance > this.maxDistance) {
            this.active = false;
        }
    }
    
    render(ctx) {
        if (!this.active) return;
        
        ctx.save();
        
        // For player projectiles, use sprite if loaded
        if (!this.isEnemyProjectile && Projectile.playerSpriteLoaded && Projectile.playerSprite.complete) {
            const spriteSize = this.radius * 6.5; // Increased sprite size for fire
            
            // Translate to projectile position and rotate
            // Rotate so the right edge of the sprite points in the shooting direction
            ctx.translate(this.x, this.y);
            ctx.rotate(this.angle); // Right edge points in direction of travel
            
            // Draw sprite centered at origin (after translation and rotation)
            ctx.drawImage(
                Projectile.playerSprite,
                -spriteSize / 2,
                -spriteSize / 2,
                spriteSize,
                spriteSize
            );
        } else {
            // Fallback: Draw projectile circle (for enemy projectiles or if sprite not loaded)
            // Glow effect (stronger for fireballs)
            const glowSize = this.isEnemyProjectile ? this.radius + 4 : this.radius + 2;
            ctx.fillStyle = this.color;
            ctx.globalAlpha = this.isEnemyProjectile ? 0.7 : 0.5;
            ctx.beginPath();
            ctx.arc(this.x, this.y, glowSize, 0, Math.PI * 2);
            ctx.fill();
            
            // Main projectile
            ctx.globalAlpha = 1;
            ctx.fillStyle = this.color;
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
            ctx.fill();
            
            // Inner glow
            ctx.fillStyle = this.isEnemyProjectile ? '#ffffff' : '#ffffff';
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.radius * 0.5, 0, Math.PI * 2);
            ctx.fill();
        }
        
        ctx.restore();
    }
}

