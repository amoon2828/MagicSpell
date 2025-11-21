// Fog Renderer
export class FogRenderer {
    constructor(canvasWidth, canvasHeight) {
        this.canvasWidth = canvasWidth;
        this.canvasHeight = canvasHeight;
        this.fogParticles = [];
        this.initFog();
    }
    
    initFog() {
        // Create fog particles for atmospheric effect
        for (let i = 0; i < 50; i++) {
            this.fogParticles.push({
                x: Math.random() * this.canvasWidth,
                y: Math.random() * this.canvasHeight,
                radius: Math.random() * 100 + 50,
                opacity: Math.random() * 0.3 + 0.1,
                speed: Math.random() * 0.02 + 0.01
            });
        }
    }
    
    update(deltaTime) {
        // Animate fog particles (optional - slow drift)
        this.fogParticles.forEach(particle => {
            particle.x += (Math.random() - 0.5) * particle.speed * deltaTime;
            particle.y += (Math.random() - 0.5) * particle.speed * deltaTime;
            
            // Wrap around edges
            if (particle.x < 0) particle.x = this.canvasWidth;
            if (particle.x > this.canvasWidth) particle.x = 0;
            if (particle.y < 0) particle.y = this.canvasHeight;
            if (particle.y > this.canvasHeight) particle.y = 0;
        });
    }
    
    render(ctx) {
        ctx.save();
        
        // Draw subtle fog particles (reduced opacity to not obscure background)
        this.fogParticles.forEach(particle => {
            ctx.fillStyle = `rgba(200, 200, 255, ${particle.opacity * 0.2})`;
            ctx.beginPath();
            ctx.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
            ctx.fill();
        });
        
        // Add very subtle fog overlay (reduced opacity)
        ctx.fillStyle = 'rgba(26, 26, 46, 0.1)';
        ctx.fillRect(0, 0, this.canvasWidth, this.canvasHeight);
        
        ctx.restore();
    }
}


