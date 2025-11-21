// UI Manager
export class UIManager {
    constructor(settingsManager) {
        this.settingsManager = settingsManager;
        this.healthFill = document.getElementById('health-fill');
        this.healthText = document.getElementById('health-text');
        this.currencyValue = document.getElementById('currency-value');
        this.rewardNotifications = document.getElementById('reward-notifications');
        this.gameOver = document.getElementById('game-over');
        this.finalScore = document.getElementById('final-score');
        this.finalLevel = document.getElementById('final-level');
        
        // New UI elements
        this.missionCurrencyValue = document.getElementById('mission-currency-value');
        this.enemyCountValue = document.getElementById('enemy-count-value');
        this.currentWeaponName = document.getElementById('current-weapon-name');
        this.shopButton = document.getElementById('shop-button');
        this.shopMenu = document.getElementById('shop-menu');
        this.shopClose = document.getElementById('shop-close');
        this.shopCurrencyValue = document.getElementById('shop-currency-value');
        this.shopMessage = document.getElementById('shop-message');
        this.skinsContainer = document.getElementById('skins-container');
        this.achievementsButton = document.getElementById('achievements-button');
        this.achievementsMenu = document.getElementById('achievements-menu');
        this.achievementsClose = document.getElementById('achievements-close');
        this.achievementsContainer = document.getElementById('achievements-container');
        this.totalKillsDisplay = document.getElementById('total-kills-display');
        this.mainMenu = document.getElementById('main-menu');
        this.playButton = document.getElementById('play-button');
        this.levelMenu = document.getElementById('level-menu');
        this.levelsContainer = document.getElementById('levels-container');
        
        this.skinShopConfig = null;
        this.lastLevelList = null;
        this.lastLevelOptions = null;
        this.lastLevelSelect = null;
        
        if (this.shopButton) {
            this.shopButton.addEventListener('click', () => this.toggleShopMenu(true));
        }
        if (this.shopClose) {
            this.shopClose.addEventListener('click', () => this.toggleShopMenu(false));
        }
        if (this.achievementsButton) {
            this.achievementsButton.addEventListener('click', () => this.toggleAchievementsMenu(true));
        }
        if (this.achievementsClose) {
            this.achievementsClose.addEventListener('click', () => this.toggleAchievementsMenu(false));
        }
        
        window.addEventListener('magicSettingsChanged', () => {
            if (this.levelMenu && !this.levelMenu.classList.contains('hidden') && this.lastLevelList) {
                this.showLevelMenu(this.lastLevelList, this.lastLevelSelect, this.lastLevelOptions || {});
            }
        });
    }
    
    updateHealth(current, max) {
        const percent = (current / max) * 100;
        this.healthFill.style.width = `${percent}%`;
        this.healthText.textContent = `${Math.ceil(current)}/${max}`;
        
        // Change color based on health
        if (percent > 60) {
            this.healthFill.style.background = 'linear-gradient(90deg, #00ff00, #44ff44)';
        } else if (percent > 30) {
            this.healthFill.style.background = 'linear-gradient(90deg, #ffaa00, #ffcc44)';
        } else {
            this.healthFill.style.background = 'linear-gradient(90deg, #ff0000, #ff4444)';
        }
    }
    
    updateCurrency(currency) {
        this.currencyValue.textContent = currency.toLocaleString();
        if (this.shopCurrencyValue) {
            this.shopCurrencyValue.textContent = currency.toLocaleString();
        }
    }
    
    updateMissionCurrency(currency) {
        if (this.missionCurrencyValue) {
            this.missionCurrencyValue.textContent = currency.toLocaleString();
        }
    }
    
    updateEnemyCount(current, total) {
        if (this.enemyCountValue) {
            // Show only current alive enemies count (without slash)
            this.enemyCountValue.textContent = current;
        }
    }
    
    updateCurrentWeapon(weapon) {
        if (this.currentWeaponName && weapon) {
            this.currentWeaponName.textContent = weapon.name;
        }
    }
    
    showRewardNotification(text, x, y) {
        const notification = document.createElement('div');
        notification.className = 'reward-notification';
        
        // Create structure with number and text centered
        notification.innerHTML = `
            <div class="reward-number">+1</div>
            <div class="reward-text">монетка</div>
        `;
        
        notification.style.left = `${x}px`;
        notification.style.top = `${y}px`;
        
        this.rewardNotifications.appendChild(notification);
        
        // Remove after animation
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 2000);
    }
    
    showAchievementNotification(achievement) {
        const notification = document.createElement('div');
        notification.className = 'achievement-notification';
        
        // Create trophy image
        const trophyImg = document.createElement('img');
        trophyImg.src = './assets/images/trof.png';
        trophyImg.className = 'achievement-trophy';
        trophyImg.alt = 'Trophy';
        
        notification.appendChild(trophyImg);
        
        document.body.appendChild(notification);
        
        // Trigger show animation
        setTimeout(() => {
            notification.classList.add('show');
        }, 10);
        
        // Hide after 2 seconds
        setTimeout(() => {
            notification.classList.remove('show');
            notification.classList.add('hide');
            
            // Remove after hide animation completes
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 500); // Match animation duration
        }, 2000); // Show for 2 seconds
    }
    
    showMainMenu(onPlay) {
        if (!this.mainMenu) {
            console.error('Main menu element not found!');
            return;
        }
        // Hide UI overlay when showing main menu
        const uiOverlay = document.getElementById('ui-overlay');
        if (uiOverlay) {
            uiOverlay.style.display = 'none';
        }
        
        // Hide settings button (in-game) - this is the round button
        const settingsButton = document.getElementById('settings-button');
        if (settingsButton) {
            settingsButton.style.display = 'none';
        }
        
        // Show main menu settings button (inside main menu)
        const mainMenuSettingsButton = document.getElementById('main-menu-settings-button');
        if (mainMenuSettingsButton) {
            mainMenuSettingsButton.style.display = 'flex';
        }
        
        // Show shop button on main menu
        const shopButton = document.getElementById('shop-button');
        if (shopButton) {
            shopButton.style.display = '';
        }
        
        // Show achievements button on main menu
        const achievementsButton = document.getElementById('achievements-button');
        if (achievementsButton) {
            achievementsButton.style.display = '';
        }
        
        this.mainMenu.classList.remove('hidden');
        if (this.playButton) {
            // Remove all existing event listeners by cloning the button
            const newPlayButton = this.playButton.cloneNode(true);
            this.playButton.parentNode.replaceChild(newPlayButton, this.playButton);
            this.playButton = newPlayButton;
            
            // Ensure button is clickable
            this.playButton.style.pointerEvents = 'auto';
            this.playButton.style.cursor = 'pointer';
            
            // Add new handler with multiple event types for better compatibility
            const handlePlay = (e) => {
                e.preventDefault();
                e.stopPropagation();
                console.log('Play button clicked, onPlay type:', typeof onPlay);
                if (typeof onPlay === 'function') {
                    try {
                        onPlay();
                    } catch (error) {
                        console.error('Error executing onPlay callback:', error);
                    }
                } else {
                    console.error('onPlay callback is not a function:', onPlay);
                }
            };
            
            this.playButton.addEventListener('click', handlePlay, { once: true });
            this.playButton.addEventListener('touchend', handlePlay, { once: true, passive: false });
        } else {
            console.error('Play button not found!');
        }
    }

    hideMainMenu() {
        if (this.mainMenu) {
            this.mainMenu.classList.add('hidden');
        }
        // Show UI overlay when hiding main menu
        const uiOverlay = document.getElementById('ui-overlay');
        if (uiOverlay) {
            uiOverlay.style.display = '';
        }
        
        // Hide main menu settings button (inside main menu)
        const mainMenuSettingsButton = document.getElementById('main-menu-settings-button');
        if (mainMenuSettingsButton) {
            mainMenuSettingsButton.style.display = 'none';
        }
        
        // Show settings button (in-game) - this is the round button
        const settingsButton = document.getElementById('settings-button');
        if (settingsButton) {
            settingsButton.style.display = '';
        }
        
        // Show shop button
        const shopButton = document.getElementById('shop-button');
        if (shopButton) {
            shopButton.style.display = '';
        }
    }

    showLevelMenu(levels, onLevelSelect, options = {}) {
        if (!this.levelMenu || !this.levelsContainer) return;
        
        // Hide UI overlay when showing level menu
        const uiOverlay = document.getElementById('ui-overlay');
        if (uiOverlay) {
            uiOverlay.style.display = 'none';
        }
        
        // Hide settings button (in-game)
        const settingsButton = document.getElementById('settings-button');
        if (settingsButton) {
            settingsButton.style.display = 'none';
        }
        
        // Hide shop button
        const shopButton = document.getElementById('shop-button');
        if (shopButton) {
            shopButton.style.display = 'none';
        }
        
        const completed = options.completedLevels instanceof Set
            ? options.completedLevels
            : new Set(options.completedLevels || []);
        this.lastLevelList = Array.isArray(levels) ? [...levels] : levels;
        this.lastLevelSelect = onLevelSelect;
        this.lastLevelOptions = options;
        
        this.levelMenu.classList.remove('hidden');
        this.levelsContainer.innerHTML = '';
        
        levels.forEach(level => {
            const isFirstLevel = level.id === levels[0]?.id;
            const isCompleted = completed.has(level.id);
            const previousCompleted = completed.has(level.id - 1);
            const isUnlocked = isFirstLevel || isCompleted || previousCompleted;
            const statusKey = isCompleted
                ? 'levelStatusCompleted'
                : isUnlocked
                    ? 'levelStatusAvailable'
                    : 'levelStatusLocked';
            const statusText = this.settingsManager?.translate?.(statusKey) || statusKey;
            
            const levelButton = document.createElement('button');
            levelButton.className = 'level-button';
            if (!isUnlocked) {
                levelButton.classList.add('locked');
                levelButton.disabled = true;
            }
            levelButton.innerHTML = `
                <h3>${level.name}</h3>
                <p>${level.description}</p>
                <span class="level-info">Ворогів: ${level.enemyCount}</span>
                <span class="level-status">${statusText}</span>
            `;
            
            if (isUnlocked) {
                levelButton.addEventListener('click', () => {
                    if (typeof onLevelSelect === 'function') {
                        onLevelSelect(level.id);
                    }
                });
            }
            
            this.levelsContainer.appendChild(levelButton);
        });
    }
    
    hideLevelMenu() {
        if (this.levelMenu) {
            this.levelMenu.classList.add('hidden');
        }
        // Show UI overlay when hiding level menu (game starts)
        const uiOverlay = document.getElementById('ui-overlay');
        if (uiOverlay) {
            uiOverlay.style.display = '';
        }
        
        // Show settings button (in-game)
        const settingsButton = document.getElementById('settings-button');
        if (settingsButton) {
            settingsButton.style.display = '';
        }
        
        // Show shop button
        const shopButton = document.getElementById('shop-button');
        if (shopButton) {
            shopButton.style.display = '';
        }
    }

    setupSkinShop(config) {
        this.skinShopConfig = config;
        this.renderSkinCards();
    }

    toggleShopMenu(forceOpen) {
        if (!this.shopMenu) return;
        if (forceOpen) {
            this.shopMenu.classList.remove('hidden');
            this.renderSkinCards();
            // Pause game
            if (window.gameInstance) {
                window.gameInstance.isPaused = true;
            }
        } else {
            this.shopMenu.classList.add('hidden');
            // Resume game
            if (window.gameInstance) {
                window.gameInstance.isPaused = false;
            }
        }
    }
    
    toggleAchievementsMenu(forceOpen) {
        if (!this.achievementsMenu) return;
        if (forceOpen) {
            this.achievementsMenu.classList.remove('hidden');
            this.renderAchievements();
            // Pause game
            if (window.gameInstance) {
                window.gameInstance.isPaused = true;
            }
        } else {
            this.achievementsMenu.classList.add('hidden');
            // Resume game
            if (window.gameInstance) {
                window.gameInstance.isPaused = false;
            }
        }
    }
    
    renderAchievements() {
        if (!this.achievementsContainer || !window.gameInstance) return;
        
        const achievementManager = window.gameInstance.achievementManager;
        const language = this.settingsManager?.currentSettings?.language || 'uk';
        const achievements = achievementManager.getAchievements(language);
        const unlocked = new Set(achievementManager.getUnlockedAchievements());
        const totalKills = achievementManager.getTotalKills();
        
        if (this.totalKillsDisplay) {
            this.totalKillsDisplay.textContent = totalKills;
        }
        
        this.achievementsContainer.innerHTML = '';
        
        achievements.forEach(achievement => {
            const card = document.createElement('div');
            card.className = 'achievement-card';
            if (unlocked.has(achievement.id)) {
                card.classList.add('unlocked');
            }
            
            const iconContainer = document.createElement('div');
            iconContainer.className = 'achievement-icon-small';
            
            if (unlocked.has(achievement.id)) {
                const iconImg = document.createElement('img');
                iconImg.src = './assets/images/trof.png';
                iconImg.alt = 'Achievement';
                iconImg.className = 'achievement-icon-img';
                iconImg.style.width = '64px';
                iconImg.style.height = '64px';
                iconImg.style.objectFit = 'contain';
                iconImg.style.imageRendering = 'pixelated';
                iconContainer.appendChild(iconImg);
            } else {
                iconContainer.textContent = '🔒';
            }
            
            card.appendChild(iconContainer);
            
            const infoDiv = document.createElement('div');
            infoDiv.className = 'achievement-info';
            infoDiv.innerHTML = `
                <h3>${achievement.name}</h3>
                <p>${achievement.description}</p>
                <div class="achievement-progress">
                    <div class="progress-bar">
                        <div class="progress-fill" style="width: ${Math.min(100, (totalKills / achievement.kills) * 100)}%"></div>
                    </div>
                    <span>${totalKills}/${achievement.kills}</span>
                </div>
            `;
            card.appendChild(infoDiv);
            
            this.achievementsContainer.appendChild(card);
        });
    }

    renderSkinCards() {
        if (!this.skinShopConfig || !this.skinsContainer) return;
        const { skins, getState, onPurchase, onEquip } = this.skinShopConfig;
        const state = getState();
        const owned = state.owned instanceof Set ? state.owned : new Set(state.owned);
        const selected = state.selected;
        const currency = state.currency || 0;

        this.skinsContainer.innerHTML = '';

        skins.forEach(skin => {
            const card = document.createElement('div');
            card.className = 'skin-card';
            if (owned.has(skin.id)) card.classList.add('owned');
            if (selected === skin.id) card.classList.add('selected');

            const rarityClass = skin.rarity || 'common';

            card.innerHTML = `
                <div class="skin-preview">
                    <canvas width="80" height="80"></canvas>
                </div>
                <div class="skin-info">
                    <div class="badge ${rarityClass}">${this.getRarityLabel(rarityClass)}</div>
                    <h3>${skin.name}</h3>
                    <p>${skin.description}</p>
                </div>
                <div class="skin-price">${skin.price} <img src="./assets/images/2312.png" alt="coin" style="width: 20px; height: 20px; vertical-align: middle; display: inline-block;"></div>
            `;

            const previewCanvas = card.querySelector('canvas');
            if (previewCanvas) {
                const ctx = previewCanvas.getContext('2d');
                // Draw fire preview using fireColor
                const fireColor = skin.fireColor || '#00ffff';
                
                // Draw fire effect (glowing circle)
                ctx.fillStyle = fireColor;
                ctx.globalAlpha = 0.6;
                ctx.beginPath();
                ctx.arc(40, 40, 30, 0, Math.PI * 2);
                ctx.fill();
                
                ctx.globalAlpha = 0.8;
                ctx.beginPath();
                ctx.arc(40, 40, 20, 0, Math.PI * 2);
                ctx.fill();
                
                ctx.globalAlpha = 1;
                ctx.beginPath();
                ctx.arc(40, 40, 12, 0, Math.PI * 2);
                ctx.fill();
            }

            const button = document.createElement('button');
            if (!owned.has(skin.id)) {
                button.classList.add('buy');
                button.textContent = `Купити (${skin.price})`;
                if (currency < skin.price) {
                    button.disabled = true;
                }
                button.addEventListener('click', () => {
                    onPurchase(skin.id);
                });
            } else {
                button.classList.add('equip');
                button.textContent = selected === skin.id ? 'Активний' : 'Застосувати';
                button.disabled = selected === skin.id;
                button.addEventListener('click', () => {
                    onEquip(skin.id);
                });
            }

            card.appendChild(button);
            this.skinsContainer.appendChild(card);
        });
    }

    getRarityLabel(rarity) {
        switch (rarity) {
            case 'rare':
                return 'Рідкісний';
            case 'epic':
                return 'Епічний';
            case 'legendary':
                return 'Легендарний';
            default:
                return 'Звичайний';
        }
    }

    refreshSkinShopState() {
        if (this.shopMenu && !this.shopMenu.classList.contains('hidden')) {
            this.renderSkinCards();
        }
    }

    showShopMessage(message, type = 'info') {
        if (!this.shopMessage) return;
        this.shopMessage.textContent = message;
        this.shopMessage.classList.remove('hidden', 'success', 'error');
        if (type === 'success') {
            this.shopMessage.classList.add('success');
        } else if (type === 'error') {
            this.shopMessage.classList.add('error');
        }
        setTimeout(() => {
            if (this.shopMessage) {
                this.shopMessage.classList.add('hidden');
            }
        }, 2000);
    }
    
    showRewardScreen(currency, levelData, onContinue) {
        const rewardScreen = document.getElementById('reward-screen');
        if (!rewardScreen) return;
        
        rewardScreen.classList.remove('hidden');
        const rewardAmount = document.getElementById('reward-amount');
        const rewardLevelName = document.getElementById('reward-level-name');
        const rewardChest = document.getElementById('reward-chest');
        const continueButton = document.getElementById('reward-continue');
        
        if (rewardAmount) rewardAmount.textContent = currency;
        if (rewardLevelName) rewardLevelName.textContent = levelData.name;
        
        // Animate coins flying to chest
        this.animateCoinsToChest(currency, rewardChest);
        
        if (continueButton) {
            continueButton.onclick = () => {
                rewardScreen.classList.add('hidden');
                if (onContinue) onContinue();
            };
        }
    }
    
    animateCoinsToChest(coinCount, chestElement) {
        if (!chestElement) return;
        
        const container = document.getElementById('reward-screen');
        const coins = [];
        
        // Create coins
        for (let i = 0; i < Math.min(coinCount, 20); i++) {
            const coin = document.createElement('div');
            coin.className = 'flying-coin';
            coin.style.position = 'absolute';
            coin.style.left = `${50 + Math.random() * 20}%`;
            coin.style.top = `${30 + Math.random() * 20}%`;
            coin.style.pointerEvents = 'none';
            
            // Use 2312.png sprite instead of emoji
            const coinImg = document.createElement('img');
            coinImg.src = './assets/images/2312.png';
            coinImg.style.width = '24px';
            coinImg.style.height = '24px';
            coinImg.style.display = 'block';
            coin.appendChild(coinImg);
            
            container.appendChild(coin);
            coins.push(coin);
        }
        
        // Animate coins to chest
        setTimeout(() => {
            const chestRect = chestElement.getBoundingClientRect();
            const containerRect = container.getBoundingClientRect();
            const targetX = chestRect.left - containerRect.left + chestRect.width / 2;
            const targetY = chestRect.top - containerRect.top + chestRect.height / 2;
            
            coins.forEach((coin, index) => {
                const coinRect = coin.getBoundingClientRect();
                const startX = coinRect.left - containerRect.left;
                const startY = coinRect.top - containerRect.top;
                
                coin.style.transition = `all 1s ease-out ${index * 0.05}s`;
                coin.style.transform = `translate(${targetX - startX}px, ${targetY - startY}px) scale(0)`;
                
                setTimeout(() => {
                    coin.remove();
                }, 1000 + index * 50);
            });
        }, 100);
    }
    
    showGameOver(score, level) {
        // Pause the game
        if (window.gameInstance) {
            window.gameInstance.isPaused = true;
        }
        this.gameOver.classList.remove('hidden');
        // Update translations
        this.settingsManager.updateTranslations();
    }
    
    hideGameOver() {
        this.gameOver.classList.add('hidden');
    }
}
