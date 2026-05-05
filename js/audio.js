// ============ ENHANCED AUDIO MANAGEMENT ============

class AudioManager {
    constructor() {
        this.bgMusic = document.getElementById('bg-music');
        this.sfxHover = document.getElementById('sfx-hover');
        this.sfxClick = document.getElementById('sfx-click');
        this.sfxNight = document.getElementById('sfx-night');
        this.sfxVote = document.getElementById('sfx-vote');
        
        this.volume = 50;
        this.sfxVolume = 70;
        this.isMuted = false;
        this.currentTrack = null;
        this.audioContext = null;
        this.activeOscillators = [];
        this.bgMusicInterval = null;
        
        // Load settings from localStorage
        this.loadSettings();
        
        // Initialize audio context
        this.initAudioContext();
    }

    initAudioContext() {
        try {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
        } catch (e) {
            console.log('Web Audio API not supported');
        }
    }

    // ============ ADVANCED BACKGROUND MUSIC SYSTEM ============
    playTrack(trackName) {
        if (this.isMuted) return;
        
        // Stop current background music
        this.stopBGMusic();
        
        this.currentTrack = trackName;
        
        // Play atmospheric background based on context
        switch(trackName) {
            case 'profile':
                this.playMysteriousAmbient();
                break;
            case 'menu':
                this.playDarkAtmospheric();
                break;
            case 'night':
                this.playNightAmbient();
                break;
            case 'discussion':
                this.playTensionTheme();
                break;
            case 'voting':
                this.playSuspenseTheme();
                break;
            case 'ghost':
                this.playGhostTheme();
                break;
            case 'spectre':
                this.playSpectreTheme();
                break;
            case 'prophet':
                this.playProphetTheme();
                break;
            case 'guardian_angel':
                this.playGuardianTheme();
                break;
            case 'protector':
                this.playProtectorTheme();
                break;
            case 'village_chief':
                this.playChiefTheme();
                break;
            case 'villager':
                this.playVillagerTheme();
                break;
            case 'victory':
                this.playVictoryFanfare();
                break;
            case 'defeat':
                this.playDefeatDirge();
                break;
        }
    }

    stopBGMusic() {
        if (this.bgMusicInterval) {
            clearInterval(this.bgMusicInterval);
            this.bgMusicInterval = null;
        }
        this.activeOscillators.forEach(osc => {
            try { osc.stop(); } catch(e) {}
        });
        this.activeOscillators = [];
    }

    // ============ ATMOSPHERIC THEMES ============
    playMysteriousAmbient() {
        // Gentle, mysterious ambient for profile screen
        const ctx = this.audioContext;
        if (!ctx) return;
        
        const playLayer = (freq, vol, delay) => {
            setTimeout(() => {
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                const filter = ctx.createBiquadFilter();
                
                osc.type = 'sine';
                osc.frequency.value = freq;
                filter.type = 'lowpass';
                filter.frequency.value = 300;
                gain.gain.value = vol * (this.volume / 100) * 0.08;
                
                osc.connect(filter);
                filter.connect(gain);
                gain.connect(ctx.destination);
                
                osc.start();
                this.activeOscillators.push(osc);
                
                // Gentle fade in
                gain.gain.setValueAtTime(0, ctx.currentTime);
                gain.gain.linearRampToValueAtTime(vol * (this.volume / 100) * 0.08, ctx.currentTime + 1);
                
                // Add subtle LFO for movement
                const lfo = ctx.createOscillator();
                const lfoGain = ctx.createGain();
                lfo.frequency.value = 0.1;
                lfoGain.gain.value = 2;
                lfo.connect(lfoGain);
                lfoGain.connect(osc.frequency);
                lfo.start();
                this.activeOscillators.push(lfo);
            }, delay);
        };
        
        // Layered atmospheric pads
        playLayer(130.81, 0.6, 0);    // C3
        playLayer(164.81, 0.4, 500);  // E3
        playLayer(196.00, 0.3, 1000); // G3
        playLayer(261.63, 0.2, 1500); // C4
        
        // Regenerate after 8 seconds
        this.bgMusicInterval = setInterval(() => {
            this.stopBGMusic();
            if (this.currentTrack === 'profile') {
                this.playMysteriousAmbient();
            }
        }, 8000);
    }

    playDarkAtmospheric() {
        // Dark, foreboding atmosphere for menu
        const ctx = this.audioContext;
        if (!ctx) return;
        
        const playDrone = (freq, vol, panValue) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            const panner = ctx.createStereoPanner();
            
            osc.type = 'sawtooth';
            osc.frequency.value = freq;
            osc.detune.value = Math.random() * 10;
            panner.pan.value = panValue;
            
            gain.gain.value = vol * (this.volume / 100) * 0.04;
            
            osc.connect(gain);
            gain.connect(panner);
            panner.connect(ctx.destination);
            
            osc.start();
            this.activeOscillators.push(osc);
        };
        
        // Drone layers creating dark atmosphere
        playDrone(55, 0.8, -0.5);     // A1 left
        playDrone(110, 0.6, 0.3);     // A2 right
        playDrone(165, 0.4, 0);       // E3 center
        playDrone(220, 0.3, -0.2);    // A3 slight left
        
        this.bgMusicInterval = setInterval(() => {
            this.stopBGMusic();
            if (this.currentTrack === 'menu') {
                this.playDarkAtmospheric();
            }
        }, 6000);
    }

    playNightAmbient() {
        // Eerie night atmosphere with wind and whispers
        const ctx = this.audioContext;
        if (!ctx) return;
        
        // Wind effect
        const windOsc = ctx.createOscillator();
        const windGain = ctx.createGain();
        const windFilter = ctx.createBiquadFilter();
        
        windOsc.type = 'sawtooth';
        windOsc.frequency.value = 100;
        windFilter.type = 'bandpass';
        windFilter.frequency.value = 200;
        windFilter.Q.value = 0.5;
        
        windGain.gain.value = 0;
        windGain.gain.linearRampToValueAtTime(this.volume / 100 * 0.05, ctx.currentTime + 0.5);
        
        windOsc.connect(windFilter);
        windFilter.connect(windGain);
        windGain.connect(ctx.destination);
        
        windOsc.start();
        this.activeOscillators.push(windOsc);
        
        // Subtle heartbeat
        const heartOsc = ctx.createOscillator();
        const heartGain = ctx.createGain();
        heartOsc.type = 'sine';
        heartOsc.frequency.value = 40;
        heartGain.gain.value = 0;
        
        heartOsc.connect(heartGain);
        heartGain.connect(ctx.destination);
        heartOsc.start();
        this.activeOscillators.push(heartOsc);
        
        // Heartbeat pattern
        let beatCount = 0;
        const heartbeatInterval = setInterval(() => {
            if (this.currentTrack !== 'night') {
                clearInterval(heartbeatInterval);
                return;
            }
            const now = ctx.currentTime;
            heartGain.gain.setValueAtTime(0, now);
            heartGain.gain.linearRampToValueAtTime(this.volume / 100 * 0.04, now + 0.05);
            heartGain.gain.linearRampToValueAtTime(0, now + 0.15);
            beatCount++;
        }, 2000);
        
        this.bgMusicInterval = setInterval(() => {}, 1000);
    }

    playTensionTheme() {
        // Rising tension for discussion phase
        const ctx = this.audioContext;
        if (!ctx) return;
        
        const notes = [196, 220, 246.94, 261.63]; // G3, A3, B3, C4
        let noteIndex = 0;
        
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        gain.gain.value = this.volume / 100 * 0.03;
        
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        this.activeOscillators.push(osc);
        
        const noteInterval = setInterval(() => {
            if (this.currentTrack !== 'discussion') {
                clearInterval(noteInterval);
                return;
            }
            osc.frequency.setValueAtTime(notes[noteIndex], ctx.currentTime);
            noteIndex = (noteIndex + 1) % notes.length;
        }, 4000);
        
        this.bgMusicInterval = noteInterval;
    }

    playSuspenseTheme() {
        // Suspenseful music for voting
        const ctx = this.audioContext;
        if (!ctx) return;
        
        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        const gain = ctx.createGain();
        
        osc1.type = 'sine';
        osc2.type = 'sine';
        osc1.frequency.value = 196;
        osc2.frequency.value = 196.5; // Slight detune for tension
        gain.gain.value = this.volume / 100 * 0.04;
        
        osc1.connect(gain);
        osc2.connect(gain);
        gain.connect(ctx.destination);
        
        osc1.start();
        osc2.start();
        this.activeOscillators.push(osc1, osc2);
        
        // Slow rise in pitch for increasing tension
        let time = 0;
        const tensionInterval = setInterval(() => {
            if (this.currentTrack !== 'voting') {
                clearInterval(tensionInterval);
                return;
            }
            time += 0.5;
            osc1.frequency.setValueAtTime(196 + time, ctx.currentTime);
            osc2.frequency.setValueAtTime(196.5 + time, ctx.currentTime);
        }, 500);
        
        this.bgMusicInterval = tensionInterval;
    }

    // ============ CHARACTER THEMES ============
    playGhostTheme() {
        this.playEerieAmbient([220, 277.18, 329.63], 0.04);
    }

    playSpectreTheme() {
        this.playEerieAmbient([110, 138.59, 164.81], 0.05);
    }

    playProphetTheme() {
        this.playMysticalAmbient([392, 493.88, 587.33], 0.03);
    }

    playGuardianTheme() {
        this.playEtherealAmbient([523.25, 659.25, 783.99], 0.03);
    }

    playProtectorTheme() {
        this.playHeroicAmbient([349.23, 440, 523.25], 0.04);
    }

    playChiefTheme() {
        this.playNobleAmbient([261.63, 329.63, 392], 0.04);
    }

    playVillagerTheme() {
        this.playSimpleAmbient([293.66, 349.23, 440], 0.02);
    }

    playVictoryFanfare() {
        const ctx = this.audioContext;
        if (!ctx) return;
        
        const notes = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6
        notes.forEach((freq, i) => {
            setTimeout(() => {
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                osc.type = 'sine';
                osc.frequency.value = freq;
                gain.gain.setValueAtTime(this.volume / 100 * 0.1, ctx.currentTime);
                gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.5);
                osc.connect(gain);
                gain.connect(ctx.destination);
                osc.start();
                osc.stop(ctx.currentTime + 1.5);
            }, i * 300);
        });
    }

    playDefeatDirge() {
        const ctx = this.audioContext;
        if (!ctx) return;
        
        const notes = [261.63, 246.94, 220, 196]; // C4, B3, A3, G3 descending
        notes.forEach((freq, i) => {
            setTimeout(() => {
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                osc.type = 'triangle';
                osc.frequency.value = freq;
                gain.gain.setValueAtTime(this.volume / 100 * 0.08, ctx.currentTime);
                gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 2);
                osc.connect(gain);
                gain.connect(ctx.destination);
                osc.start();
                osc.stop(ctx.currentTime + 2);
            }, i * 500);
        });
    }

    // Helper functions
    playEerieAmbient(frequencies, volume) {
        const ctx = this.audioContext;
        if (!ctx) return;
        
        frequencies.forEach((freq, i) => {
            setTimeout(() => {
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                osc.type = 'sawtooth';
                osc.frequency.value = freq;
                gain.gain.value = volume * (this.volume / 100);
                osc.connect(gain);
                gain.connect(ctx.destination);
                osc.start();
                this.activeOscillators.push(osc);
            }, i * 500);
        });
    }

    playMysticalAmbient(frequencies, volume) {
        const ctx = this.audioContext;
        if (!ctx) return;
        
        frequencies.forEach((freq) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'sine';
            osc.frequency.value = freq;
            gain.gain.value = volume * (this.volume / 100) * 0.5;
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start();
            this.activeOscillators.push(osc);
        });
    }

    playEtherealAmbient(frequencies, volume) {
        this.playMysticalAmbient(frequencies, volume * 0.7);
    }

    playHeroicAmbient(frequencies, volume) {
        const ctx = this.audioContext;
        if (!ctx) return;
        
        frequencies.forEach((freq) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'triangle';
            osc.frequency.value = freq;
            gain.gain.value = volume * (this.volume / 100);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start();
            this.activeOscillators.push(osc);
        });
    }

    playNobleAmbient(frequencies, volume) {
        this.playHeroicAmbient(frequencies, volume * 0.8);
    }

    playSimpleAmbient(frequencies, volume) {
        this.playMysticalAmbient(frequencies, volume * 0.3);
    }

    // ============ SKILL SOUND EFFECTS ============
    playSkillSound(skillType) {
        if (this.isMuted) return;
        const ctx = this.audioContext;
        if (!ctx) return;
        
        const playTone = (freq, type, vol, start, duration) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = type;
            osc.frequency.value = freq;
            gain.gain.setValueAtTime(0, ctx.currentTime + start);
            gain.gain.linearRampToValueAtTime(vol * (this.sfxVolume / 100) * 0.3, ctx.currentTime + start + 0.05);
            gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + start + duration);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start(ctx.currentTime + start);
            osc.stop(ctx.currentTime + start + duration);
        };
        
        switch(skillType) {
            case 'ghost_haunt':
                // Deep, scary sound
                playTone(80, 'sawtooth', 0.8, 0, 1.5);
                playTone(120, 'square', 0.5, 0.3, 1.2);
                playTone(60, 'sine', 0.6, 0.5, 1);
                break;
                
            case 'spectre_infect':
                // Creepy, insidious sound
                playTone(150, 'sawtooth', 0.4, 0, 2);
                playTone(151, 'sawtooth', 0.4, 0, 2);
                playTone(100, 'triangle', 0.3, 0.5, 1.5);
                break;
                
            case 'prophet_vision':
                // Mystical revelation
                playTone(600, 'sine', 0.6, 0, 0.5);
                playTone(800, 'sine', 0.5, 0.2, 0.8);
                playTone(1200, 'sine', 0.3, 0.4, 1);
                break;
                
            case 'guardian_shield':
                // Protective, bright sound
                playTone(500, 'sine', 0.5, 0, 0.3);
                playTone(700, 'sine', 0.4, 0.1, 0.4);
                playTone(1000, 'sine', 0.3, 0.2, 0.5);
                break;
                
            case 'guardian_extralife':
                // Divine intervention
                playTone(400, 'sine', 0.4, 0, 0.5);
                playTone(600, 'sine', 0.5, 0.3, 0.7);
                playTone(800, 'sine', 0.6, 0.6, 0.8);
                break;
                
            case 'protector_defend':
                // Strong, reliable sound
                playTone(300, 'triangle', 0.6, 0, 0.4);
                playTone(450, 'square', 0.4, 0.2, 0.5);
                break;
                
            case 'chief_promote':
                // Ceremonial, important sound
                playTone(440, 'sine', 0.5, 0, 0.3);
                playTone(554, 'sine', 0.4, 0.2, 0.4);
                playTone(659, 'sine', 0.3, 0.4, 0.5);
                break;
        }
    }

    // ============ GENERAL SFX ============
    playSoundEffect(effectName) {
        if (this.isMuted) return;
        
        switch(effectName) {
            case 'click':
                this.playClickSound();
                break;
            case 'hover':
                this.playHoverSound();
                break;
            case 'night_transition':
                this.playNightTransition();
                break;
            case 'day_break':
                this.playDayBreak();
                break;
            case 'vote_cast':
                this.playVoteCast();
                break;
            case 'eliminate':
                this.playEliminateSound();
                break;
        }
    }

    playClickSound() {
        const ctx = this.audioContext;
        if (!ctx) return;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = 800;
        gain.gain.setValueAtTime(0.1, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.1);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.1);
    }

    playHoverSound() {
        const ctx = this.audioContext;
        if (!ctx) return;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = 600;
        gain.gain.setValueAtTime(0.03, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.05);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.05);
    }

    playNightTransition() {
        const ctx = this.audioContext;
        if (!ctx) return;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(300, ctx.currentTime);
        osc.frequency.linearRampToValueAtTime(80, ctx.currentTime + 2);
        gain.gain.setValueAtTime(0.08, ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0, ctx.currentTime + 2);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 2);
    }

    playDayBreak() {
        const ctx = this.audioContext;
        if (!ctx) return;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(200, ctx.currentTime);
        osc.frequency.linearRampToValueAtTime(500, ctx.currentTime + 1.5);
        gain.gain.setValueAtTime(0.06, ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0, ctx.currentTime + 1.5);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 1.5);
    }

    playVoteCast() {
        const ctx = this.audioContext;
        if (!ctx) return;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.value = 440;
        gain.gain.setValueAtTime(0.08, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.2);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.2);
    }

    playEliminateSound() {
        const ctx = this.audioContext;
        if (!ctx) return;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(400, ctx.currentTime);
        osc.frequency.linearRampToValueAtTime(100, ctx.currentTime + 1);
        gain.gain.setValueAtTime(0.1, ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0, ctx.currentTime + 1);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 1);
    }

    // ============ UTILITY ============
    setVolume(volume) {
        this.volume = Math.max(0, Math.min(100, volume));
        this.saveSettings();
    }

    getVolume() {
        return this.volume;
    }

    stopMusic() {
        this.stopBGMusic();
        this.currentTrack = null;
    }

    saveSettings() {
        localStorage.setItem('hauntedTown_volume', this.volume);
    }

    loadSettings() {
        const savedVolume = localStorage.getItem('hauntedTown_volume');
        if (savedVolume !== null) {
            this.volume = parseInt(savedVolume);
        }
    }
}

const audioManager = new AudioManager();