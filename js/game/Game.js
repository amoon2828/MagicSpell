// Main Game Class
import { Player } from './entities/Player.js';
import { EnemyManager } from './entities/EnemyManager.js';
import { ProjectileManager } from './combat/ProjectileManager.js';
import { FogRenderer } from './rendering/FogRenderer.js';
import { LevelManager } from './LevelManager.js';
import { WeaponSystem } from './combat/WeaponSystem.js';
import { SkinManager } from './cosmetics/SkinManager.js';
import { AchievementManager } from './achievements/AchievementManager.js';
import { SoundManager } from '../audio/SoundManager.js';

export class Game {
    constructor(canvas, uiManager, settingsManager) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.uiManager = uiManager;
        this.settingsManager = settingsManager;
        
        // Game state
        this.isRunning = false;
        this.isPaused = false;
        this.inMenu = true;
        this.inLevel = false;
        this.levelComplete = false;
        this.lastTime = 0;
        
        // Game entities
        this.player = null;
        this.enemyManager = null;
        this.projectileManager = null;
        this.fogRenderer = null;
        this.levelManager = new LevelManager();
        this.weaponSystem = new WeaponSystem();
        this.skinManager = new SkinManager();
        this.achievementManager = new AchievementManager();
        this.soundManager = new SoundManager(settingsManager);
        this.floorTexture = null;
        
        // Torch animation
        this.torchFlickerTime = 0;
        this.torchPositions = []; // Will be set based on canvas size
        this.floorPattern = null;
        this.floorLoaded = false;
        this.completedLevels = new Set();
        this.currentLevelId = null;
        this.controlScheme = 'wasd';
        // Floor texture
        this.floorTexture = new Image();
        this.floorTextureLoaded = false;
        this.scaledFloorTexture = null; // Cached scaled version
        this.floorTexture.src = './assets/images/floor-texture.png';
        this.floorTexture.onload = () => {
            this.floorTextureLoaded = true;
            // Create scaled version for smaller tiles (4x more tiles - even smaller)
            const tileScale = 0.25; // Reduced from 0.5 to make tiles smaller
            const tempCanvas = document.createElement('canvas');
            tempCanvas.width = this.floorTexture.width * tileScale;
            tempCanvas.height = this.floorTexture.height * tileScale;
            const tempCtx = tempCanvas.getContext('2d');
            tempCtx.drawImage(this.floorTexture, 0, 0, tempCanvas.width, tempCanvas.height);
            this.scaledFloorTexture = tempCanvas;
            console.log('✅ Floor texture loaded and scaled successfully!');
        };
        this.floorTexture.onerror = (e) => {
            console.error('❌ Failed to load floor texture:', e);
            this.floorTextureLoaded = false;
        };
        
        // Wall texture
        this.wallTexture = new Image();
        this.wallTextureLoaded = false;
        this.scaledWallTexture = null; // Cached scaled version
        this.wallTexture.src = './assets/images/Firefly_Gemini Flash_стіна всередні замку в піксельному форматі 648438.png';
        this.wallTexture.onload = () => {
            this.wallTextureLoaded = true;
            // Scale wall texture smaller for more repetitions
            const wallScale = 0.4; // Smaller scale for more repetitions
            const tempCanvas = document.createElement('canvas');
            tempCanvas.width = this.wallTexture.width * wallScale;
            tempCanvas.height = this.wallTexture.height * wallScale;
            const tempCtx = tempCanvas.getContext('2d');
            tempCtx.drawImage(this.wallTexture, 0, 0, tempCanvas.width, tempCanvas.height);
            this.scaledWallTexture = tempCanvas;
            console.log('✅ Wall texture loaded and scaled successfully!');
        };
        this.wallTexture.onerror = (e) => {
            console.error('❌ Failed to load wall texture:', e);
            this.wallTextureLoaded = false;
        };
        
        // Game stats
        this.score = 0;
        this.level = 1;
        this.currency = 0;
        this.missionCurrency = 0; // Currency earned in current mission
        
        // Player movement direction for shooting
        this.lastMoveDirection = { dx: 0, dy: -1 }; // Default: up
        this.currentMoveDirection = { dx: 0, dy: 0 };
        
        // Mouse position for cursor display
        this.mouseX = 0;
        this.mouseY = 0;
        
        // Input handling
        this.keys = {};
        this.setupInputHandlers();
    }
    
    setupInputHandlers() {
        // Use keyCode for layout-independent controls
        document.addEventListener('keydown', (e) => {
            this.keys[e.code] = true;
            
            // Pause on Escape
            if (e.code === 'Escape') {
                this.togglePause();
            }
            
            // Switch weapon on Q key (any layout)
            if (e.code === 'KeyQ' && this.inLevel) {
                this.weaponSystem.switchWeapon();
            }
            
            // Shoot on spacebar - shoot at mouse cursor
            if (e.code === 'Space' && this.inLevel && !this.isPaused) {
                e.preventDefault();
                this.shootAtMouse();
            }
        });
        
        document.addEventListener('keyup', (e) => {
            this.keys[e.code] = false;
        });
        
        // Mouse position tracking for cursor display
        this.canvas.addEventListener('mousemove', (e) => {
            const rect = this.canvas.getBoundingClientRect();
            this.mouseX = e.clientX - rect.left;
            this.mouseY = e.clientY - rect.top;
        });
        
        // Hide default cursor when over canvas
        this.canvas.style.cursor = 'none';
    }
    
    start() {
        // Load saved progress
        this.loadProgress();
        this.loadFloorTexture();
        this.initializeSkinShop();
        this.loadSounds();
        this.applySettings(this.settingsManager.getSettings());
        window.addEventListener('magicSettingsChanged', (event) => {
            this.applySettings(event.detail);
        });
        
        // Hide level menu and other overlays initially
        this.uiManager.hideLevelMenu();
        
        // Show main menu first
        this.uiManager.showMainMenu(() => {
            this.uiManager.hideMainMenu();
            this.showLevelMenu();
        });
        
        // Start game loop
        this.isRunning = true;
        this.gameLoop(0);
    }
    
    showLevelMenu() {
        this.inMenu = true;
        this.inLevel = false;
        this.uiManager.showLevelMenu(this.levelManager.levels, (levelId) => {
            this.startLevel(levelId);
        }, {
            completedLevels: this.completedLevels
        });
    }
    
    startLevel(levelId) {
        this.inMenu = false;
        this.inLevel = true;
        this.levelComplete = false;
        this.missionCurrency = 0;
        this.currentLevelId = levelId;
        
        const levelData = this.levelManager.startLevel(levelId);
        
        // Initialize game entities
        const centerX = this.canvas.width / 2;
        const centerY = this.canvas.height / 2;
        
        this.player = new Player(centerX, centerY, this.skinManager.getSelectedSkin());
        
        // Calculate floor area (floor starts at 35% of screen height)
        const wallHeight = this.canvas.height * 0.35;
        const floorY = wallHeight;
        
        // Initialize torch positions (5 torches evenly spaced on the wall, shifted right)
        // Evenly distributed across the wall width
        this.torchPositions = [
            { x: this.canvas.width * 0.15, y: wallHeight * 0.5 },   // 15% - left
            { x: this.canvas.width * 0.325, y: wallHeight * 0.5 }, // 32.5%
            { x: this.canvas.width * 0.55, y: wallHeight * 0.5 },   // 55% - center
            { x: this.canvas.width * 0.775, y: wallHeight * 0.5 }, // 77.5%
            { x: this.canvas.width * 0.95, y: wallHeight * 0.5 }   // 95% - right
        ];
        
        this.enemyManager = new EnemyManager(
            this.canvas.width, 
            this.canvas.height,
            levelData,
            floorY
        );
        this.projectileManager = new ProjectileManager();
        this.fogRenderer = new FogRenderer(this.canvas.width, this.canvas.height);
        
        // Set background image (keep the 232.png as base, level theme can override if needed)
        if (levelData.background && levelData.background !== '#1a0a1a') {
            document.body.style.background = levelData.background;
        } else {
            // Use the 232.png background image
            document.body.style.background = '#000 url("./assets/images/232.png") center center / cover no-repeat';
            document.body.style.backgroundAttachment = 'fixed';
        }
        
        this.loadFloorTexture();
        this.uiManager.hideLevelMenu();
    }
    
    gameLoop(timestamp) {
        if (!this.isRunning) return;
        
        const deltaTime = timestamp - this.lastTime;
        this.lastTime = timestamp;
        
        if (!this.isPaused) {
            this.update(deltaTime);
        }
        
        this.render();
        
        requestAnimationFrame((ts) => this.gameLoop(ts));
    }
    
    update(deltaTime) {
        if (!this.inLevel) return;
        
        // Update weapon system
        this.weaponSystem.update(deltaTime);
        
        // Update player movement
        this.updatePlayerMovement(deltaTime);
        
        // Update player
        this.player.update(deltaTime);
        
        // Update enemies
        this.enemyManager.update(deltaTime, this.player, this.projectileManager);
        
        // Update projectiles
        this.projectileManager.update(deltaTime);
        
        // Get enemy projectiles for collision detection
        const enemyProjectiles = this.projectileManager.projectiles.filter(p => p.isEnemyProjectile);
        this.enemyManager.setEnemyProjectiles(enemyProjectiles);
        
        // Update torch flicker animation
        this.torchFlickerTime += deltaTime;
        
        // Fog disabled - using simple black background
        // this.fogRenderer.update(deltaTime);
        
        
        // Check collisions
        this.checkCollisions();
        
        // Spawn enemies if level not complete
        if (!this.levelComplete) {
            this.enemyManager.spawnEnemies();
        }
        
        // Check if level is complete
        if (this.enemyManager.getTotalEnemies() === 0 && 
            this.enemyManager.getSpawnedCount() >= this.levelManager.currentLevelData.enemyCount) {
            this.completeLevel();
        }
        
        // Update UI
        this.updateUI();
    }
    
    shootAtMouse() {
        if (!this.weaponSystem.canShoot(16)) return; // Assuming ~60fps
        
        const weapon = this.weaponSystem.shoot();
        const dx = this.mouseX - this.player.x;
        const dy = this.mouseY - this.player.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        // Shoot towards mouse cursor
        if (distance > 0) {
            this.projectileManager.shoot(
                this.player.x,
                this.player.y,
                this.mouseX,
                this.mouseY,
                weapon.damage,
                weapon.speed,
                weapon.color, // Use original weapon color
                weapon.projectileSize
            );
            // Play shoot sound
            this.soundManager.play('shoot');
        }
    }
    
    completeLevel() {
        if (this.levelComplete) return;
        
        this.levelComplete = true;
        this.inLevel = false;
        if (this.levelManager.currentLevelData) {
            this.completedLevels.add(this.levelManager.currentLevelData.id);
            this.level = Math.max(this.level, this.levelManager.currentLevelData.id);
        }
        this.currency += this.missionCurrency;
        this.saveProgress();
        this.uiManager.updateCurrency(this.currency);
        this.uiManager.refreshSkinShopState();
        
        // Play level complete sound
        this.soundManager.play('levelComplete');
        
        // Show reward screen
        this.uiManager.showRewardScreen(
            this.missionCurrency,
            this.levelManager.currentLevelData,
            () => {
                // Continue button callback
                this.showLevelMenu();
            }
        );
    }
    
    updatePlayerMovement(deltaTime) {
        const speed = this.player.speed;
        let dx = 0;
        let dy = 0;
        
        // Use keyCode for layout-independent controls
        // WASD keys (works on any keyboard layout)
        if (this.keys['KeyW'] || this.keys['ArrowUp']) dy -= speed;
        if (this.keys['KeyS'] || this.keys['ArrowDown']) dy += speed;
        if (this.keys['KeyA'] || this.keys['ArrowLeft']) dx -= speed;
        if (this.keys['KeyD'] || this.keys['ArrowRight']) dx += speed;
        
        // Store movement direction for shooting (before normalization)
        this.currentMoveDirection = { dx, dy };
        
        // Update player direction before movement
        if (dx !== 0 || dy !== 0) {
            this.player.setDirection(dx, dy);
        }
        
        // Normalize diagonal movement
        if (dx !== 0 && dy !== 0) {
            dx *= 0.707; // 1/sqrt(2)
            dy *= 0.707;
        }
        
        this.player.move(dx * deltaTime, dy * deltaTime);
        
        // Calculate floor area (floor starts at 35% of screen height)
        const wallHeight = this.canvas.height * 0.35;
        const floorY = wallHeight;
        
        // Keep player in bounds and on floor only
        this.player.x = Math.max(this.player.radius, Math.min(this.canvas.width - this.player.radius, this.player.x));
        this.player.y = Math.max(floorY + this.player.radius, Math.min(this.canvas.height - this.player.radius, this.player.y));
    }
    
    checkCollisions() {
        // Player vs Enemies - all enemies damage player on contact
        this.enemyManager.enemies.forEach(enemy => {
            const dx = this.player.x - enemy.x;
            const dy = this.player.y - enemy.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            
            // All enemies deal -1 HP damage on contact
            if (distance < this.player.radius + enemy.radius) {
                if (enemy.canAttack()) {
                    this.player.takeDamage(1); // Fixed -1 HP damage
                    enemy.attack();
                    // Play player hit sound
                    this.soundManager.play('playerHit');
                    
                    if (this.player.health <= 0) {
                        this.gameOver();
                    }
                }
            }
        });
        
        // Player projectiles vs Enemies (only player projectiles damage enemies)
        this.projectileManager.projectiles.forEach(projectile => {
            // Skip enemy projectiles - they don't damage other enemies
            if (projectile.isEnemyProjectile) return;
            // Skip inactive projectiles
            if (!projectile.active) return;
            
            this.enemyManager.enemies.forEach(enemy => {
                // Skip dead enemies
                if (enemy.health <= 0) return;
                
                const dx = projectile.x - enemy.x;
                const dy = projectile.y - enemy.y;
                const distance = Math.sqrt(dx * dx + dy * dy);
                
                // Increased hitbox for enemies (2.5x radius for easier hits, especially on head)
                // Also add projectile radius to ensure we catch fast-moving projectiles
                const enemyHitboxRadius = enemy.radius * 2.5;
                const collisionDistance = projectile.radius + enemyHitboxRadius;
                
                if (distance < collisionDistance) {
                    enemy.takeDamage(projectile.damage);
                    projectile.active = false;
                    
                    // Play hit sound
                    this.soundManager.play('hit');
                    
                    if (enemy.health <= 0) {
                        // Enemy killed - give rewards
                        this.addRewards(enemy);
                        this.enemyManager.removeEnemy(enemy);
                        // Play enemy death sound
                        this.soundManager.play('enemyDeath');
                        
                        // Track kill for achievements
                        const newAchievements = this.achievementManager.addKill();
                        if (newAchievements.length > 0) {
                            newAchievements.forEach(achievement => {
                                this.uiManager.showAchievementNotification(achievement);
                            });
                        }
                    }
                    
                    // Break out of enemy loop since projectile is now inactive
                    return;
                }
            });
        });
        
        // Enemy projectiles vs Player
        this.enemyManager.enemyProjectiles.forEach(enemyProjectile => {
            const dx = this.player.x - enemyProjectile.x;
            const dy = this.player.y - enemyProjectile.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            
            if (distance < this.player.radius + enemyProjectile.radius) {
                this.player.takeDamage(enemyProjectile.damage);
                enemyProjectile.active = false;
                
                if (this.player.health <= 0) {
                    this.gameOver();
                }
            }
        });
    }
    
    autoAttack(deltaTime) {
        // Find nearest enemy
        let nearestEnemy = null;
        let nearestDistance = Infinity;
        
        this.enemyManager.enemies.forEach(enemy => {
            const dx = this.player.x - enemy.x;
            const dy = this.player.y - enemy.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            
            if (distance < nearestDistance) {
                nearestDistance = distance;
                nearestEnemy = enemy;
            }
        });
        
        // Shoot at nearest enemy if in range
        if (nearestEnemy && nearestDistance < 500) {
            this.projectileManager.shoot(
                this.player.x,
                this.player.y,
                nearestEnemy.x,
                nearestEnemy.y,
                50, // damage
                0.3 // speed (pixels per millisecond)
            );
        }
    }
    
    addRewards(enemy) {
        // Add currency for mission
        const currencyGain = enemy.currencyValue;
        this.missionCurrency += currencyGain;
        
        // Play coin sound
        this.soundManager.play('coin');
        
        // Show reward notification
        this.uiManager.showRewardNotification('+1 монетка', enemy.x, enemy.y);
    }
    
    updateUI() {
        if (!this.inLevel) return;
        
        this.uiManager.updateHealth(this.player.health, this.player.maxHealth);
        this.uiManager.updateCurrency(this.currency);
        // Show total kills instead of mission currency
        this.uiManager.updateMissionCurrency(this.achievementManager.getTotalKills());
        this.uiManager.updateEnemyCount(
            this.enemyManager.getTotalEnemies(),
            this.levelManager.currentLevelData.enemyCount
        );
        this.uiManager.updateCurrentWeapon(this.weaponSystem.getCurrentWeapon());
        this.uiManager.refreshSkinShopState();
    }

    initializeSkinShop() {
        this.uiManager.setupSkinShop({
            skins: this.skinManager.getSkins(),
            getState: () => ({
                owned: this.skinManager.getOwnedSkinIds(),
                selected: this.skinManager.getSelectedSkinId(),
                currency: this.currency
            }),
            onPurchase: (skinId) => this.handleSkinPurchase(skinId),
            onEquip: (skinId) => this.handleSkinEquip(skinId)
        });
    }
    
    loadSounds() {
        // Load shoot sound
        this.soundManager.loadSound('shoot', './js/audio/fireball-swing.mp3');
        // Load enemy death sound
        this.soundManager.loadSound('enemyDeath', './js/audio/woman39s-cry-before-falling-into-the-abyss.mp3');
    }

    handleSkinPurchase(skinId) {
        const result = this.skinManager.purchaseSkin(skinId, this.currency);
        if (!result.success) {
            this.uiManager.showShopMessage(result.message, 'error');
            return;
        }

        this.currency -= result.cost;
        this.saveProgress();
        this.uiManager.updateCurrency(this.currency);
        this.uiManager.showShopMessage('Скін придбано!', 'success');
        this.uiManager.refreshSkinShopState();
    }

    handleSkinEquip(skinId) {
        const result = this.skinManager.selectSkin(skinId);
        if (!result.success) {
            this.uiManager.showShopMessage(result.message, 'error');
            return;
        }

        // Fire skin is applied to projectiles, not player
        // The color will be used when shooting
        this.uiManager.showShopMessage('Скін вогню застосовано!', 'success');
        this.uiManager.refreshSkinShopState();
    }
    
    render() {
        if (this.inMenu) {
            // Render menu (handled by UI)
            return;
        }
        
        if (!this.inLevel) {
            return;
        }
        
        // Calculate split: 35% wall (top), 65% floor (bottom)
        const wallHeight = this.canvas.height * 0.35;
        const floorY = wallHeight;
        const floorHeight = this.canvas.height * 0.65;
        
        // Draw wall (top 35%) with texture
        if (this.wallTextureLoaded && this.scaledWallTexture) {
            // Use pre-scaled texture for pattern
            const pattern = this.ctx.createPattern(this.scaledWallTexture, 'repeat');
            if (pattern) {
                this.ctx.fillStyle = pattern;
                this.ctx.fillRect(0, 0, this.canvas.width, wallHeight);
            } else {
                // Fallback if pattern creation fails
                this.ctx.fillStyle = '#0a0d12';
                this.ctx.fillRect(0, 0, this.canvas.width, wallHeight);
            }
        } else {
            // Fallback: dark wall background
            this.ctx.fillStyle = '#0a0d12';
            this.ctx.fillRect(0, 0, this.canvas.width, wallHeight);
        }
        
        // Draw floor (bottom 65%) with tiled texture
        if (this.floorTextureLoaded && this.scaledFloorTexture) {
            // Use pre-scaled texture for pattern
            const pattern = this.ctx.createPattern(this.scaledFloorTexture, 'repeat');
            if (pattern) {
                this.ctx.fillStyle = pattern;
                this.ctx.fillRect(0, floorY, this.canvas.width, floorHeight);
            } else {
                // Fallback if pattern creation fails
                this.ctx.fillStyle = '#0f0f0f';
                this.ctx.fillRect(0, floorY, this.canvas.width, floorHeight);
            }
        } else {
            // Fallback: dark gray floor
            this.ctx.fillStyle = '#0f0f0f';
            this.ctx.fillRect(0, floorY, this.canvas.width, floorHeight);
        }
        
        // Draw dividing line between wall and floor
        this.ctx.strokeStyle = '#1a1f26';
        this.ctx.lineWidth = 2;
        this.ctx.beginPath();
        this.ctx.moveTo(0, floorY);
        this.ctx.lineTo(this.canvas.width, floorY);
        this.ctx.stroke();
        
        // Render torch flicker effect (red glow)
        this.renderTorchFlicker();
        
        // Render game entities
        this.player.render(this.ctx);
        this.enemyManager.render(this.ctx);
        this.projectileManager.render(this.ctx);
        
        
        // Render mouse cursor
        this.renderCursor();
    }
    
    
    renderTorchFlicker() {
        if (!this.inLevel || this.torchPositions.length === 0) return;
        
        this.ctx.save();
        this.ctx.globalCompositeOperation = 'screen'; // Additive blending for glow effect
        
        // Draw orange flicker glow for each torch
        this.torchPositions.forEach((torch, index) => {
            // Multiple frequencies for natural flickering with per-torch variation
            const baseTime = this.torchFlickerTime * 0.003 + index * 0.5;
            const flicker1 = Math.sin(baseTime) * 0.5 + 0.5;
            const flicker2 = Math.sin(baseTime * 1.7) * 0.3 + 0.3;
            const flicker3 = Math.sin(baseTime * 2.3) * 0.2 + 0.2;
            const torchFlicker = (flicker1 + flicker2 + flicker3) / 3;
            
            // Orange intensity (0.15 to 0.5) - more orange, less red
            const torchOrangeIntensity = 0.15 + torchFlicker * 0.35;
            
            // Create radial gradient for torch glow - centered on torch position
            const gradient = this.ctx.createRadialGradient(
                torch.x, torch.y, 0,
                torch.x, torch.y, 120
            );
            
            // Orange glow with flickering intensity (more orange, less red)
            gradient.addColorStop(0, `rgba(255, 140, 0, ${torchOrangeIntensity})`);
            gradient.addColorStop(0.2, `rgba(255, 120, 0, ${torchOrangeIntensity * 0.8})`);
            gradient.addColorStop(0.4, `rgba(255, 100, 0, ${torchOrangeIntensity * 0.6})`);
            gradient.addColorStop(0.6, `rgba(255, 80, 0, ${torchOrangeIntensity * 0.4})`);
            gradient.addColorStop(0.8, `rgba(255, 60, 0, ${torchOrangeIntensity * 0.2})`);
            gradient.addColorStop(1, 'rgba(255, 0, 0, 0)');
            
            this.ctx.fillStyle = gradient;
            // Draw centered on torch position
            this.ctx.fillRect(torch.x - 120, torch.y - 120, 240, 240);
        });
        
        this.ctx.restore();
    }
    
    renderCursor() {
        if (!this.inLevel) return;
        
        this.ctx.save();
        
        // Draw cursor circle
        this.ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
        this.ctx.beginPath();
        this.ctx.arc(this.mouseX, this.mouseY, 3, 0, Math.PI * 2);
        this.ctx.fill();
        
        // Draw cursor outline
        this.ctx.strokeStyle = 'rgba(0, 0, 0, 0.8)';
        this.ctx.lineWidth = 1;
        this.ctx.beginPath();
        this.ctx.arc(this.mouseX, this.mouseY, 3, 0, Math.PI * 2);
        this.ctx.stroke();
        
        this.ctx.restore();
    }
    
    togglePause() {
        this.isPaused = !this.isPaused;
    }
    
    gameOver() {
        this.isRunning = false;
        this.saveProgress();
        this.uiManager.showGameOver(this.score, this.level);
    }
    
    restart() {
        // Hide game over screen
        this.uiManager.hideGameOver();
        
        // Return to level menu
        this.showLevelMenu();
    }
    
    returnToMainMenu() {
        // Stop the game if running
        this.isRunning = false;
        this.inLevel = false;
        this.isPaused = false;
        
        // Reset game state
        this.player = null;
        this.enemyManager = null;
        this.projectileManager = null;
        
        // Hide all overlays
        this.uiManager.hideGameOver();
        this.uiManager.hideLevelMenu();
        
        // Show main menu
        this.uiManager.showMainMenu(() => {
            this.uiManager.hideMainMenu();
            this.showLevelMenu();
        });
    }
    
    saveProgress() {
        const progress = {
            currency: this.currency,
            level: this.level,
            completedLevels: Array.from(this.completedLevels)
        };
        localStorage.setItem('magicSpellProgress', JSON.stringify(progress));
    }
    
    loadProgress() {
        const saved = localStorage.getItem('magicSpellProgress');
        if (saved) {
            const progress = JSON.parse(saved);
            this.currency = progress.currency || 0;
            this.level = progress.level || 1;
            this.completedLevels = new Set(progress.completedLevels || []);
        }
    }
    
    applySettings(settings = {}) {
        if (!settings) return;
        this.controlScheme = settings.controlScheme || 'wasd';
        this.soundEnabled = settings.soundEnabled !== false;
        this.volume = settings.volume ?? 50;
        this.language = settings.language || 'uk';
    }
    
    loadFloorTexture() {
        // Placeholder for floor texture loading
        // This will be implemented when floor texture is available
        if (!this.floorLoaded) {
            this.floorLoaded = true;
            // Future: Load floor texture image here
        }
    }
}

