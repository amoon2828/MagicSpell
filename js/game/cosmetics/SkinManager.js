// SkinManager - handles ownership and selection of player skins
export class SkinManager {
    constructor() {
        this.storageKey = 'magicSpellSkinState';
        this.skins = this.initializeSkins();
        this.state = {
            owned: ['default_fire'],
            selected: 'default_fire'
        };
        this.loadState();
    }

    initializeSkins() {
        return [
            {
                id: 'default_fire',
                name: 'Стандартний вогонь',
                description: 'Класичний вогонь з базовим кольором',
                price: 0,
                rarity: 'common',
                fireColor: '#00ffff' // Базовий ціановий колір
            },
            {
                id: 'yellow_fire',
                name: 'Жовтий вогонь',
                description: 'Яскравий жовтий вогонь',
                price: 50,
                rarity: 'common',
                fireColor: '#ffff00'
            },
            {
                id: 'purple_fire',
                name: 'Фіолетовий вогонь',
                description: 'Таємничий фіолетовий вогонь',
                price: 100,
                rarity: 'rare',
                fireColor: '#ba68c8'
            },
            {
                id: 'green_fire',
                name: 'Зелений вогонь',
                description: 'Природний зелений вогонь',
                price: 150,
                rarity: 'rare',
                fireColor: '#66bb6a'
            },
            {
                id: 'blue_fire',
                name: 'Синій вогонь',
                description: 'Холодний синій вогонь',
                price: 200,
                rarity: 'epic',
                fireColor: '#4a9eff'
            }
        ];
    }

    loadState() {
        const saved = localStorage.getItem(this.storageKey);
        if (saved) {
            try {
                const data = JSON.parse(saved);
                if (Array.isArray(data.owned)) {
                    this.state.owned = Array.from(new Set(['default_fire', ...data.owned]));
                }
                if (data.selected && this.getSkinById(data.selected)) {
                    this.state.selected = data.selected;
                }
            } catch (err) {
                console.warn('Failed to load skin state', err);
            }
        }
        this.saveState();
    }

    saveState() {
        localStorage.setItem(this.storageKey, JSON.stringify(this.state));
    }

    getSkins() {
        return this.skins;
    }

    getSkinById(id) {
        return this.skins.find(skin => skin.id === id);
    }

    getOwnedSkinIds() {
        return new Set(this.state.owned);
    }

    getSelectedSkinId() {
        return this.state.selected;
    }

    getSelectedSkin() {
        return this.getSkinById(this.state.selected) || this.skins[0];
    }

    isOwned(id) {
        return this.state.owned.includes(id);
    }

    purchaseSkin(id, currency) {
        const skin = this.getSkinById(id);
        if (!skin) {
            return { success: false, message: 'Скін не знайдено' };
        }
        if (this.isOwned(id)) {
            return { success: false, message: 'Скін уже придбано' };
        }
        if (currency < skin.price) {
            return { success: false, message: 'Недостатньо монет' };
        }

        this.state.owned.push(id);
        this.saveState();
        return { success: true, cost: skin.price, skin };
    }

    selectSkin(id) {
        if (!this.isOwned(id)) {
            return { success: false, message: 'Спочатку придбайте цей скін' };
        }
        if (this.state.selected === id) {
            return { success: false, message: 'Скін уже активний' };
        }

        this.state.selected = id;
        this.saveState();
        return { success: true, skin: this.getSkinById(id) };
    }
}


