// Weapon Pickup - Weapon that can be picked up on levels
export class WeaponPickup {
    constructor(x, y, weapon) {
        this.x = x;
        this.y = y;
        this.weapon = weapon;
        this.radius = 20;
        this.collected = false;
        this.pulseTime = 0;
    }
    
    update(deltaTime, player) {
        if (this.collected) return;
        
        this.pulseTime += deltaTime;
        
        // Check if player picks it up
        const dx = player.x - this.x;
        const dy = player.y - this.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        if (distance < this.radius + player.radius) {
            this.collected = true;
            return true; // Signal that weapon was collected
        }
        
        return false;
    }
    
    render(ctx) {
        if (this.collected) return;
        
        ctx.save();
        
        // Pulsing glow effect
        const pulse = Math.sin(this.pulseTime / 200) * 0.3 + 0.7;
        ctx.globalAlpha = pulse;
        
        // Outer glow
        ctx.fillStyle = this.weapon.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius + 5, 0, Math.PI * 2);
        ctx.fill();
        
        // Main circle
        ctx.globalAlpha = 1;
        ctx.fillStyle = this.weapon.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.restore();
    }
}


