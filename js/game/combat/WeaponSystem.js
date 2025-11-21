// Weapon System - Manages player weapons
export class WeaponSystem {
    constructor() {
        this.weapons = [];
        this.currentWeaponIndex = 0;
        this.weaponCooldowns = {};
        this.initializeWeapons();
    }
    
    initializeWeapons() {
        this.weapons = [
            {
                id: 'basic_magic',
                name: 'Базове закляття',
                damage: 30,
                speed: 0.4,
                cooldown: 500,
                color: '#00ffff',
                projectileSize: 6
            },
            {
                id: 'fire_bolt',
                name: 'Вогняна стріла',
                damage: 50,
                speed: 0.5,
                cooldown: 600,
                color: '#ff4400',
                projectileSize: 8
            },
            {
                id: 'ice_shard',
                name: 'Крижаний осколок',
                damage: 40,
                speed: 0.35,
                cooldown: 450,
                color: '#00aaff',
                projectileSize: 7
            },
            {
                id: 'lightning',
                name: 'Блискавка',
                damage: 60,
                speed: 0.6,
                cooldown: 700,
                color: '#ffff00',
                projectileSize: 9
            }
        ];
        
        // Initialize cooldowns
        this.weapons.forEach(weapon => {
            this.weaponCooldowns[weapon.id] = 0;
        });
    }
    
    addWeapon(weapon) {
        // Check if weapon already exists
        if (!this.weapons.find(w => w.id === weapon.id)) {
            this.weapons.push(weapon);
            this.weaponCooldowns[weapon.id] = 0;
        }
    }
    
    switchWeapon() {
        this.currentWeaponIndex = (this.currentWeaponIndex + 1) % this.weapons.length;
        return this.getCurrentWeapon();
    }
    
    getCurrentWeapon() {
        return this.weapons[this.currentWeaponIndex];
    }
    
    canShoot(deltaTime) {
        const weapon = this.getCurrentWeapon();
        const cooldown = this.weaponCooldowns[weapon.id];
        
        if (cooldown > 0) {
            this.weaponCooldowns[weapon.id] = Math.max(0, cooldown - deltaTime);
            return false;
        }
        
        return true;
    }
    
    shoot() {
        const weapon = this.getCurrentWeapon();
        this.weaponCooldowns[weapon.id] = weapon.cooldown;
        return weapon;
    }
    
    update(deltaTime) {
        // Update all cooldowns
        Object.keys(this.weaponCooldowns).forEach(weaponId => {
            if (this.weaponCooldowns[weaponId] > 0) {
                this.weaponCooldowns[weaponId] = Math.max(0, 
                    this.weaponCooldowns[weaponId] - deltaTime
                );
            }
        });
    }
}


