// Sound Manager
export class SoundManager {
    constructor(settingsManager) {
        this.settingsManager = settingsManager;
        this.sounds = {};
        this.volume = 0.5; // Default volume (0-1)
        this.enabled = true;
        
        // Load settings
        this.updateSettings();
        
        // Listen for settings changes
        window.addEventListener('magicSettingsChanged', (event) => {
            this.updateSettings();
        });
    }
    
    updateSettings() {
        const settings = this.settingsManager.getSettings();
        this.enabled = settings.soundEnabled !== false;
        this.volume = (settings.volume || 50) / 100; // Convert 0-100 to 0-1
    }
    
    /**
     * Load a sound file
     * @param {string} name - Name identifier for the sound
     * @param {string} path - Path to the sound file
     */
    loadSound(name, path) {
        const audio = new Audio(path);
        audio.volume = this.volume;
        audio.preload = 'auto';
        
        // Handle loading errors
        audio.addEventListener('error', (e) => {
            console.warn(`Failed to load sound: ${name} from ${path}`, e);
        });
        
        this.sounds[name] = audio;
        return audio;
    }
    
    /**
     * Play a sound effect
     * @param {string} name - Name of the sound to play
     * @param {object} options - Options: volume (0-1), loop (boolean)
     */
    play(name, options = {}) {
        if (!this.enabled) return;
        
        const sound = this.sounds[name];
        if (!sound) {
            console.warn(`Sound not found: ${name}`);
            return;
        }
        
        // Clone the audio to allow overlapping sounds
        const audio = sound.cloneNode();
        audio.volume = (options.volume !== undefined ? options.volume : this.volume);
        audio.loop = options.loop || false;
        
        // Play the sound
        audio.play().catch(error => {
            // Handle autoplay restrictions
            if (error.name === 'NotAllowedError') {
                console.warn('Audio playback blocked. User interaction required.');
            } else {
                console.warn(`Error playing sound ${name}:`, error);
            }
        });
        
        return audio;
    }
    
    /**
     * Stop a specific sound
     * @param {string} name - Name of the sound to stop
     */
    stop(name) {
        const sound = this.sounds[name];
        if (sound) {
            sound.pause();
            sound.currentTime = 0;
        }
    }
    
    /**
     * Stop all sounds
     */
    stopAll() {
        Object.values(this.sounds).forEach(sound => {
            sound.pause();
            sound.currentTime = 0;
        });
    }
    
    /**
     * Set master volume
     * @param {number} volume - Volume level (0-1)
     */
    setVolume(volume) {
        this.volume = Math.max(0, Math.min(1, volume));
        Object.values(this.sounds).forEach(sound => {
            sound.volume = this.volume;
        });
    }
    
    /**
     * Enable/disable sounds
     * @param {boolean} enabled - Whether sounds should be enabled
     */
    setEnabled(enabled) {
        this.enabled = enabled;
        if (!enabled) {
            this.stopAll();
        }
    }
}

