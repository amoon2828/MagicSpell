// Enemy Entity
export class Enemy {
    // Static sprite for all enemies (shared across all instances)
    static ghostSprite = null;
    static ghostSpriteLoaded = false;
    
    constructor(x, y, type = 'white', enemyClass = 'ranged') {
        this.x = x;
        this.y = y;
        this.type = type;
        this.enemyClass = enemyClass; // 'ranged' or 'melee'
        
        // Enemy properties based on type
        const types = {
            white: {
                radius: 18, // Increased from 14
                health: 20,
                maxHealth: 20,
                speed: 0.08,
                damage: 5,
                color: '#ffffff',
                glowColor: '#cccccc',
                currencyValue: 1,
                attackRange: 300,
                attackCooldown: 2000
            },
            blue: {
                radius: 20, // Increased from 16
                health: 40,
                maxHealth: 40,
                speed: 0.09,
                damage: 10,
                color: '#4a9eff',
                glowColor: '#6bb5ff',
                currencyValue: 3,
                attackRange: 350,
                attackCooldown: 1800
            },
            yellow: {
                radius: 23, // Increased from 18
                health: 80,
                maxHealth: 80,
                speed: 0.10,
                damage: 20,
                color: '#ffd700',
                glowColor: '#ffed4e',
                currencyValue: 7,
                attackRange: 400,
                attackCooldown: 1500
            },
            orange: {
                radius: 27, // Increased from 21
                health: 150,
                maxHealth: 150,
                speed: 0.11,
                damage: 35,
                color: '#ff8c00',
                glowColor: '#ffa500',
                currencyValue: 15,
                attackRange: 450,
                attackCooldown: 1200
            },
            red: {
                radius: 36, // Increased from 29
                health: 300,
                maxHealth: 300,
                speed: 0.12,
                damage: 50,
                color: '#ff4444',
                glowColor: '#ff6666',
                currencyValue: 40,
                attackRange: 500,
                attackCooldown: 1000
            }
        };
        
        const props = types[type] || types.white;
        this.radius = props.radius;
        this.health = props.health;
        this.maxHealth = props.maxHealth;
        this.speed = props.speed;
        this.damage = props.damage;
        this.color = props.color;
        this.glowColor = props.glowColor;
        this.currencyValue = props.currencyValue;
        this.attackRange = props.attackRange;
        this.attackCooldown = props.attackCooldown;
        this.currentCooldown = 0;
        this.lastAttackTime = 0;
        
        // Direction for sprite flipping (only left/right, default: right)
        // true = facing right (normal), false = facing left (flipped)
        this.facingRight = true; // Default: facing right
        
        // Fireball color variations for ranged enemies
        this.fireballColors = [
            '#ff4400', // Red fire
            '#ff8800', // Orange fire
            '#ffff00', // Yellow fire
            '#ff0088', // Magenta fire
            '#8800ff'  // Purple fire
        ];
        this.fireballColor = this.fireballColors[Math.floor(Math.random() * this.fireballColors.length)];
        
        // Load ghost sprite (only once, shared across all enemies)
        // Note: Canvas doesn't support animated GIFs directly, so we'll use an img element approach
        if (!Enemy.ghostSprite) {
            // Create img element for animated GIF (Canvas can't animate GIFs)
            Enemy.ghostSprite = document.createElement('img');
            Enemy.ghostSpriteLoaded = false;
            Enemy.ghostSprite.src = './assets/images/ghost.gif';
            Enemy.ghostSprite.style.display = 'none'; // Hide the img element
            Enemy.ghostSprite.onload = () => {
                Enemy.ghostSpriteLoaded = true;
                // Store original dimensions to maintain aspect ratio
                Enemy.ghostSpriteWidth = Enemy.ghostSprite.naturalWidth || Enemy.ghostSprite.width;
                Enemy.ghostSpriteHeight = Enemy.ghostSprite.naturalHeight || Enemy.ghostSprite.height;
                console.log('✅ Enemy ghost sprite (ghost.gif) loaded successfully!', 
                    `Size: ${Enemy.ghostSpriteWidth}x${Enemy.ghostSpriteHeight}`);
            };
            Enemy.ghostSprite.onerror = (e) => {
                console.warn('⚠️ Enemy ghost sprite (ghost.gif) not found, using default rendering');
                Enemy.ghostSpriteLoaded = false;
            };
            // Append to body so GIF can animate (hidden)
            document.body.appendChild(Enemy.ghostSprite);
        }
    }
    
    update(deltaTime, target, projectileManager) {
        const dx = target.x - this.x;
        const dy = target.y - this.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        // Update cooldown
        if (this.currentCooldown > 0) {
            this.currentCooldown -= deltaTime;
        }
        
        if (this.enemyClass === 'melee') {
            // Melee enemies always move towards player
            if (distance > 0) {
                const moveX = (dx / distance) * this.speed * deltaTime;
                const moveY = (dy / distance) * this.speed * deltaTime;
                
                // Update facing direction based on horizontal movement (left/right only)
                if (moveX !== 0) {
                    this.facingRight = moveX > 0; // If moving right, face right, else face left
                }
                
                this.x += moveX;
                this.y += moveY;
            }
        } else {
            // Ranged enemies keep distance and shoot
            const preferredDistance = this.attackRange * 0.7;
            
            if (distance > preferredDistance + 20) {
                // Move closer
                const moveX = (dx / distance) * this.speed * deltaTime;
                const moveY = (dy / distance) * this.speed * deltaTime;
                
                // Update facing direction based on horizontal movement (left/right only)
                if (moveX !== 0) {
                    this.facingRight = moveX > 0; // If moving right, face right, else face left
                }
                
                this.x += moveX;
                this.y += moveY;
            } else if (distance < preferredDistance - 20) {
                // Move away
                const moveX = (-dx / distance) * this.speed * deltaTime * 0.5;
                const moveY = (-dy / distance) * this.speed * deltaTime * 0.5;
                
                // Update facing direction based on horizontal movement (left/right only)
                if (moveX !== 0) {
                    this.facingRight = moveX > 0; // If moving right, face right, else face left
                }
                
                this.x += moveX;
                this.y += moveY;
            }
            
            // Shoot fireball if in range and cooldown ready
            if (distance <= this.attackRange && this.currentCooldown <= 0) {
                this.shootFireball(target, projectileManager);
                this.currentCooldown = this.attackCooldown;
            }
        }
    }
    
    shootFireball(target, projectileManager) {
        if (projectileManager) {
            projectileManager.shoot(
                this.x,
                this.y,
                target.x,
                target.y,
                this.damage,
                0.25, // speed
                this.fireballColor,
                8, // size
                true // is enemy projectile
            );
        }
    }
    
    canAttack() {
        return this.currentCooldown <= 0;
    }
    
    attack() {
        this.currentCooldown = this.attackCooldown;
    }
    
    takeDamage(amount) {
        this.health -= amount;
        this.health = Math.max(0, this.health);
    }
    
    render(ctx) {
        ctx.save();
        
        // If ghost sprite is loaded, draw sprite image with horizontal flip
        if (Enemy.ghostSpriteLoaded && Enemy.ghostSprite.complete) {
            // Calculate size maintaining aspect ratio (4x larger)
            const baseSize = this.radius * 20; // 4x larger than player (radius * 5 * 4 = radius * 20)
            const aspectRatio = Enemy.ghostSpriteWidth / Enemy.ghostSpriteHeight;
            let spriteWidth, spriteHeight;
            
            if (aspectRatio > 1) {
                // Wider than tall
                spriteWidth = baseSize;
                spriteHeight = baseSize / aspectRatio;
            } else {
                // Taller than wide or square
                spriteHeight = baseSize;
                spriteWidth = baseSize * aspectRatio;
            }
            
            // Translate to enemy position
            ctx.translate(this.x, this.y);
            
            // Flip horizontally if facing left
            if (!this.facingRight) {
                ctx.scale(-1, 1);
            }
            
            // Draw ghost sprite centered at origin (after translation) with correct aspect ratio
            ctx.drawImage(
                Enemy.ghostSprite,
                -spriteWidth / 2,
                -spriteHeight / 2,
                spriteWidth,
                spriteHeight
            );
        } else {
            // Fallback: Draw enemy circle (if sprite not loaded)
            // Outer glow
            ctx.fillStyle = this.glowColor;
            ctx.globalAlpha = 0.3;
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.radius + 3, 0, Math.PI * 2);
            ctx.fill();
            
            // Main body
            ctx.globalAlpha = 1;
            ctx.fillStyle = this.color;
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
            ctx.fill();
            
            // Inner glow
            ctx.fillStyle = this.glowColor;
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.radius * 0.6, 0, Math.PI * 2);
            ctx.fill();
        }
        
        // Health bar (if damaged) - always show
        if (this.health < this.maxHealth) {
            const barWidth = this.radius * 2;
            const barHeight = 4;
            const barX = this.x - barWidth / 2;
            const barY = this.y - this.radius - 8;
            
            // Background
            ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
            ctx.fillRect(barX, barY, barWidth, barHeight);
            
            // Health fill
            const healthPercent = this.health / this.maxHealth;
            ctx.fillStyle = this.color;
            ctx.fillRect(barX, barY, barWidth * healthPercent, barHeight);
        }
        
        ctx.restore();
    }
}

