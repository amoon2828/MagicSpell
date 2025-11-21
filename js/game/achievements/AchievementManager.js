// Achievement Manager - Handles achievements system
export class AchievementManager {
    constructor() {
        this.storageKey = 'magicSpellAchievements';
        this.totalKills = 0;
        this.unlockedAchievements = new Set();
        this.achievements = this.initializeAchievements();
        this.loadState();
    }

    initializeAchievements() {
        return [
            { 
                id: 1, 
                kills: 50, 
                name: { uk: 'Перші кроки', en: 'First Steps' }, 
                description: { uk: 'Вбито 50 привидів', en: 'Killed 50 ghosts' } 
            },
            { 
                id: 2, 
                kills: 100, 
                name: { uk: 'Мисливець', en: 'Hunter' }, 
                description: { uk: 'Вбито 100 привидів', en: 'Killed 100 ghosts' } 
            },
            { 
                id: 3, 
                kills: 150, 
                name: { uk: 'Ветеран', en: 'Veteran' }, 
                description: { uk: 'Вбито 150 привидів', en: 'Killed 150 ghosts' } 
            },
            { 
                id: 4, 
                kills: 200, 
                name: { uk: 'Експерт', en: 'Expert' }, 
                description: { uk: 'Вбито 200 привидів', en: 'Killed 200 ghosts' } 
            },
            { 
                id: 5, 
                kills: 250, 
                name: { uk: 'Майстер', en: 'Master' }, 
                description: { uk: 'Вбито 250 привидів', en: 'Killed 250 ghosts' } 
            },
            { 
                id: 6, 
                kills: 300, 
                name: { uk: 'Легенда', en: 'Legend' }, 
                description: { uk: 'Вбито 300 привидів', en: 'Killed 300 ghosts' } 
            },
            { 
                id: 7, 
                kills: 350, 
                name: { uk: 'Міф', en: 'Myth' }, 
                description: { uk: 'Вбито 350 привидів', en: 'Killed 350 ghosts' } 
            },
            { 
                id: 8, 
                kills: 400, 
                name: { uk: 'Бог', en: 'God' }, 
                description: { uk: 'Вбито 400 привидів', en: 'Killed 400 ghosts' } 
            },
            { 
                id: 9, 
                kills: 450, 
                name: { uk: 'Титан', en: 'Titan' }, 
                description: { uk: 'Вбито 450 привидів', en: 'Killed 450 ghosts' } 
            },
            { 
                id: 10, 
                kills: 500, 
                name: { uk: 'Безсмертний', en: 'Immortal' }, 
                description: { uk: 'Вбито 500 привидів', en: 'Killed 500 ghosts' } 
            }
        ];
    }
    
    getAchievements(language = 'uk') {
        return this.achievements.map(achievement => ({
            id: achievement.id,
            kills: achievement.kills,
            name: achievement.name[language] || achievement.name.uk,
            description: achievement.description[language] || achievement.description.uk
        }));
    }

    loadState() {
        const saved = localStorage.getItem(this.storageKey);
        if (saved) {
            try {
                const data = JSON.parse(saved);
                this.totalKills = data.totalKills || 0;
                this.unlockedAchievements = new Set(data.unlockedAchievements || []);
            } catch (err) {
                console.warn('Failed to load achievements state', err);
            }
        }
        this.saveState();
    }

    saveState() {
        localStorage.setItem(this.storageKey, JSON.stringify({
            totalKills: this.totalKills,
            unlockedAchievements: Array.from(this.unlockedAchievements)
        }));
    }

    addKill() {
        this.totalKills++;
        this.saveState();
        return this.checkAchievements();
    }

    checkAchievements() {
        const newlyUnlocked = [];
        
        this.achievements.forEach(achievement => {
            if (!this.unlockedAchievements.has(achievement.id) && 
                this.totalKills >= achievement.kills) {
                this.unlockedAchievements.add(achievement.id);
                newlyUnlocked.push(achievement);
            }
        });

        if (newlyUnlocked.length > 0) {
            this.saveState();
        }

        return newlyUnlocked;
    }

    getTotalKills() {
        return this.totalKills;
    }

    getUnlockedAchievements() {
        return Array.from(this.unlockedAchievements);
    }

    isUnlocked(achievementId) {
        return this.unlockedAchievements.has(achievementId);
    }

}

