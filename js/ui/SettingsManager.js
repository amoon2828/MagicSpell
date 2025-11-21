// Settings Manager
export class SettingsManager {
    constructor() {
        this.settingsMenu = document.getElementById('settings-menu');
        this.languageSelect = document.getElementById('language-select');
        this.soundToggle = document.getElementById('sound-toggle');
        this.volumeSlider = document.getElementById('volume-slider');
        this.volumeValue = document.getElementById('volume-value');
        this.settingsClose = document.getElementById('settings-close');
        this.controlInputs = document.querySelectorAll('input[name="control-scheme"]');
        this.soundToggleLabel = document.getElementById('sound-toggle-label');
        
        this.currentSettings = {
            language: 'uk',
            soundEnabled: true,
            volume: 50,
            controlScheme: 'wasd'
        };
        
        this.translations = {
            uk: {
                title: 'Magic Spell',
                tagline: 'Вступи у володіння стародавньої магії!',
                play: 'Грати',
                codex: 'Codex',
                lore: 'Лор',
                levelTitle: '⚡ Magic Spell',
                levelSubtitle: 'Виберіть рівень',
                settingsTitle: 'Налаштування',
                languageLabel: 'Мова',
                soundLabel: 'Звук',
                soundOn: 'Увімкнути звук',
                controlsLabel: 'Керування',
                controlsWasd: 'WASD',
                controlsArrows: 'Стрілки',
                volumeLabel: 'Гучність',
                close: 'Закрити',
                returnToMainMenu: 'Повернути на головне меню',
                levelStatusCompleted: 'Пройдено',
                levelStatusLocked: 'Заблоковано',
                levelStatusAvailable: 'Доступно',
                achievementsTitle: 'Досягнення',
                totalKillsLabel: 'Всього вбито привидів:',
                gameOverTitle: 'Нічого страшного!',
                gameOverMessage: 'Спробуй ще раз!',
                tryAgain: 'Спробуй ще раз',
                currencyLabel: 'Валюта:',
                killedEnemiesLabel: 'Вбитих ворогів:',
                enemiesLabel: 'Живих ворогів:',
                weaponLabel: 'Зброя:',
                basicSpell: 'Базове закляття',
                shopTitle: 'Магазин вогню',
                coinsLabel: 'Монети:',
                missionComplete: 'Місію завершено!',
                earnedLabel: 'Зароблено:',
                continue: 'Продовжити',
                coin: 'монетка',
                shopTooltip: 'Магазин скінів',
                achievementsTooltip: 'Досягнення',
                settingsTooltip: 'Налаштування'
            },
            en: {
                title: 'Magic Spell',
                tagline: 'Step into the dominion of ancient magic!',
                play: 'Play',
                codex: 'Codex',
                lore: 'Lore',
                levelTitle: '⚡ Magic Spell',
                levelSubtitle: 'Choose a level',
                settingsTitle: 'Settings',
                languageLabel: 'Language',
                soundLabel: 'Sound',
                soundOn: 'Enable sound',
                controlsLabel: 'Controls',
                controlsWasd: 'WASD',
                controlsArrows: 'Arrows',
                volumeLabel: 'Volume',
                close: 'Close',
                returnToMainMenu: 'Return to Main Menu',
                levelStatusCompleted: 'Completed',
                levelStatusLocked: 'Locked',
                levelStatusAvailable: 'Available',
                achievementsTitle: 'Achievements',
                totalKillsLabel: 'Total ghosts killed:',
                gameOverTitle: 'No worries!',
                gameOverMessage: 'Try again!',
                tryAgain: 'Try again',
                currencyLabel: 'Currency:',
                killedEnemiesLabel: 'Killed enemies:',
                enemiesLabel: 'Alive enemies:',
                weaponLabel: 'Weapon:',
                basicSpell: 'Basic spell',
                shopTitle: 'Fire Shop',
                coinsLabel: 'Coins:',
                missionComplete: 'Mission complete!',
                earnedLabel: 'Earned:',
                continue: 'Continue',
                coin: 'coin',
                shopTooltip: 'Skin shop',
                achievementsTooltip: 'Achievements',
                settingsTooltip: 'Settings'
            }
        };
        
        this.loadSettings();
        this.applyLanguage();
        this.setupEventHandlers();
        this.notifyChange();
    }
    
    setupEventHandlers() {
        this.settingsClose.addEventListener('click', () => {
            this.toggleSettings();
        });
        
        this.languageSelect.addEventListener('change', (e) => {
            this.saveSettings();
        });
        
        this.soundToggle.addEventListener('change', (e) => {
            this.saveSettings();
        });
        
        this.volumeSlider.addEventListener('input', (e) => {
            this.volumeValue.textContent = `${e.target.value}%`;
            this.saveSettings();
        });
        
        this.controlInputs.forEach(input => {
            input.addEventListener('change', () => {
                this.saveSettings();
            });
        });
    }
    
    toggleSettings() {
        const isHidden = this.settingsMenu.classList.contains('hidden');
        this.settingsMenu.classList.toggle('hidden');
        
        // Pause/resume game
        if (window.gameInstance) {
            window.gameInstance.isPaused = !isHidden;
        }
    }
    
    loadSettings() {
        const saved = localStorage.getItem('magicSpellSettings');
        if (saved) {
            const settings = JSON.parse(saved);
            this.currentSettings = {
                ...this.currentSettings,
                ...settings
            };
        }
        
        this.languageSelect.value = this.currentSettings.language;
        this.soundToggle.checked = this.currentSettings.soundEnabled;
        this.volumeSlider.value = this.currentSettings.volume;
        this.volumeValue.textContent = `${this.currentSettings.volume}%`;
        this.controlInputs.forEach(input => {
            input.checked = input.value === this.currentSettings.controlScheme;
        });
    }
    
    saveSettings() {
        this.currentSettings = {
            language: this.languageSelect.value,
            soundEnabled: this.soundToggle.checked,
            volume: parseInt(this.volumeSlider.value),
            controlScheme: this.getSelectedControlScheme()
        };
        localStorage.setItem('magicSpellSettings', JSON.stringify(this.currentSettings));
        this.applyLanguage();
        this.notifyChange();
    }
    
    getSelectedControlScheme() {
        const checked = Array.from(this.controlInputs).find(input => input.checked);
        return checked ? checked.value : 'wasd';
    }
    
    getSettings() {
        return { ...this.currentSettings };
    }
    
    notifyChange() {
        window.dispatchEvent(new CustomEvent('magicSettingsChanged', {
            detail: this.getSettings()
        }));
    }
    
    translate(key) {
        const lang = this.currentSettings.language || 'uk';
        return this.translations[lang]?.[key] || this.translations.uk[key] || key;
    }
    
    applyLanguage() {
        const lang = this.currentSettings.language || 'uk';
        const strings = this.translations[lang] || this.translations.uk;
        document.documentElement.setAttribute('lang', lang);
        document.querySelectorAll('[data-i18n-key]').forEach(node => {
            const key = node.dataset.i18nKey;
            if (key && strings[key]) {
                node.textContent = strings[key];
            }
        });
        if (this.soundToggleLabel) {
            this.soundToggleLabel.textContent = strings.soundOn;
        }
    }
}


