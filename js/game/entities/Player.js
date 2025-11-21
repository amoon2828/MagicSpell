// Player Entity
export class Player {
    constructor(x, y, skin) {
        this.x = x;
        this.y = y;
        this.radius = 15;
        this.speed = 0.25; // pixels per millisecond (increased speed)
        this.maxHealth = 100;
        this.health = this.maxHealth;
        this.skinColors = {
            body: '#4a9eff',
            inner: '#6bb5ff',
            accent: '#ffffff'
        };
        if (skin) {
            this.applySkin(skin);
        }
        
        // Load player sprite image
        this.sprite = new Image();
        this.spriteLoaded = false;
        this.sprite.src = './assets/images/player.png'; // Default path - can be changed
        this.sprite.onload = () => {
            this.spriteLoaded = true;
            console.log('✅ Player sprite loaded successfully!');
        };
        this.sprite.onerror = (e) => {
            console.warn('⚠️ Player sprite not found, using default circle rendering');
            this.spriteLoaded = false;
        };
        
        // Direction for sprite flipping (only left/right, default: right)
        // true = facing right (normal), false = facing left (flipped)
        this.facingRight = true; // Default: facing right
    }
    
    move(dx, dy) {
        this.x += dx;
        this.y += dy;
        
        // Update facing direction based on horizontal movement only (left/right)
        if (dx !== 0) {
            // If moving left (dx < 0), face left (flip)
            // If moving right (dx > 0), face right (normal)
            this.facingRight = dx > 0;
        }
        // If only vertical movement, keep last horizontal direction
    }
    
    setDirection(dx, dy) {
        // Set facing direction from horizontal movement only (left/right)
        if (dx !== 0) {
            this.facingRight = dx > 0;
        }
        // If only vertical movement, keep last horizontal direction
    }
    
    takeDamage(amount) {
        this.health -= amount;
        this.health = Math.max(0, this.health);
    }
    
    update(deltaTime) {
        // Player-specific updates if needed
    }
    
    applySkin(skin) {
        if (!skin || !skin.colors) return;
        this.skinColors = {
            body: skin.colors.body || '#4a9eff',
            inner: skin.colors.inner || '#6bb5ff',
            accent: skin.colors.accent || '#ffffff'
        };
    }
    
    render(ctx) {
        ctx.save();
        
        // If sprite is loaded, draw sprite image with horizontal flip
        if (this.spriteLoaded && this.sprite.complete) {
            const spriteSize = this.radius * 5; // Increased sprite size
            
            // Translate to player position
            ctx.translate(this.x, this.y);
            
            // Flip horizontally if facing left
            if (!this.facingRight) {
                ctx.scale(-1, 1);
            }
            
            // Draw sprite centered at origin (after translation)
            ctx.drawImage(
                this.sprite,
                -spriteSize / 2,
                -spriteSize / 2,
                spriteSize,
                spriteSize
            );
        } else {
            // Fallback: Draw player circle (if sprite not loaded)
            ctx.fillStyle = this.skinColors.body;
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
            ctx.fill();
            
            // Draw inner glow
            ctx.fillStyle = this.skinColors.inner;
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.radius * 0.6, 0, Math.PI * 2);
            ctx.fill();
            
            // Draw direction indicator (small triangle)
            ctx.fillStyle = this.skinColors.accent;
            ctx.beginPath();
            ctx.moveTo(this.x, this.y - this.radius - 5);
            ctx.lineTo(this.x - 3, this.y - this.radius - 10);
            ctx.lineTo(this.x + 3, this.y - this.radius - 10);
            ctx.closePath();
            ctx.fill();
        }
        
        ctx.restore();
    }
}

