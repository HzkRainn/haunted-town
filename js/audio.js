// ============ ENHANCED DYNAMIC AUDIO SYSTEM - VOLUME FIX ============

class AudioManager {
    constructor() {
        this.ctx = null;
        this.volume = 50;
        this.sfxVolume = 70;
        this.isMuted = false;
        this.currentTrack = null;
        this.activeNodes = [];
        this.intervals = [];
        this.bgMusicInterval = null;
        
        this.loadSettings();
        this.initContext();
    }

    initContext() {
        try {
            this.ctx = new (window.AudioContext || window.webkitAudioContext)();
        } catch (e) {
            console.log('Web Audio API not supported');
        }
    }

    resumeContext() {
        if (this.ctx && this.ctx.state === 'suspended') {
            this.ctx.resume();
        }
    }

    // Helper: Create oscillator with gain and filter
    createOsc(type, freq) {
        if (!this.ctx) this.initContext();
        if (!this.ctx) return null;
        
        this.resumeContext();
        
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const filter = this.ctx.createBiquadFilter();

        osc.type = type;
        osc.frequency.value = freq;
        filter.type = 'lowpass';
        filter.frequency.value = 2000;

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.ctx.destination);

        this.activeNodes.push(osc, gain, filter);

        return { osc, gain, filter };
    }

    // Helper: Clean up
    cleanup() {
        this.activeNodes.forEach(node => {
            try { 
                if (node.stop) node.stop(); 
            } catch(e) {}
        });
        this.activeNodes = [];
        
        this.intervals.forEach(interval => clearInterval(interval));
        this.intervals = [];
        
        if (this.bgMusicInterval) {
            clearInterval(this.bgMusicInterval);
            this.bgMusicInterval = null;
        }
    }

    stopAll() {
        this.cleanup();
        this.currentTrack = null;
    }

    // ============ 1. PROFILE SETUP - ENERGETIC HORROR ============
    playProfileMusic() {
        this.cleanup();
        this.currentTrack = 'profile';
        if (this.isMuted) return;
        
        const vol = (this.volume / 100) * 0.18; // INCREASED VOLUME
        
        // Bass pulse
        const bassResult = this.createOsc('sawtooth', 110);
        if (!bassResult) return;
        const { osc: bass, gain: bassGain } = bassResult;
        bassGain.gain.setValueAtTime(vol * 0.6, this.ctx.currentTime);
        bass.start();
        
        // Synth pulse layer
        const pulseResult = this.createOsc('square', 220);
        if (pulseResult) {
            const { osc: pulse, gain: pulseGain } = pulseResult;
            pulseGain.gain.setValueAtTime(vol * 0.3, this.ctx.currentTime);
            pulse.start();
        }
        
        // Hi-hat tick for energy
        const tickInterval = setInterval(() => {
            const tickResult = this.createOsc('square', 8000);
            if (tickResult) {
                const { osc: tick, gain: tickGain } = tickResult;
                tickGain.gain.setValueAtTime(vol * 0.15, this.ctx.currentTime);
                tickGain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.05);
                tick.start();
                tick.stop(this.ctx.currentTime + 0.05);
            }
        }, 250);
        this.intervals.push(tickInterval);
        
        // Pulse effect on bass
        const pulseInterval = setInterval(() => {
            bassGain.gain.exponentialRampToValueAtTime(vol * 0.2, this.ctx.currentTime + 0.15);
            bassGain.gain.exponentialRampToValueAtTime(vol * 0.6, this.ctx.currentTime + 0.3);
        }, 400);
        this.intervals.push(pulseInterval);
        
        this.bgMusicInterval = setInterval(() => {}, 8000);
    }

    // ============ 2. MAIN MENU - CHILL HAUNTED ============
    playMenuMusic() {
        this.cleanup();
        this.currentTrack = 'menu';
        if (this.isMuted) return;
        
        const vol = (this.volume / 100) * 0.15; // INCREASED VOLUME
        
        // Deep ambient pad
        const padResult = this.createOsc('sine', 60);
        if (!padResult) return;
        const { osc: pad, gain: padGain, filter: padFilter } = padResult;
        padFilter.frequency.value = 300;
        padGain.gain.setValueAtTime(vol * 0.5, this.ctx.currentTime);
        pad.start();
        
        // Slow LFO for movement
        const lfoInterval = setInterval(() => {
            pad.frequency.setValueAtTime(55 + Math.random() * 15, this.ctx.currentTime);
            padFilter.frequency.setValueAtTime(200 + Math.random() * 200, this.ctx.currentTime);
        }, 2000);
        this.intervals.push(lfoInterval);
        
        // Gentle piano-like tones
        const notes = [130.81, 164.81, 196.00, 261.63];
        let noteIndex = 0;
        const pianoInterval = setInterval(() => {
            const noteResult = this.createOsc('triangle', notes[noteIndex]);
            if (noteResult) {
                const { osc: note, gain: noteGain } = noteResult;
                noteGain.gain.setValueAtTime(0, this.ctx.currentTime);
                noteGain.gain.linearRampToValueAtTime(vol * 0.3, this.ctx.currentTime + 0.8);
                noteGain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 3);
                note.start();
                note.stop(this.ctx.currentTime + 3);
            }
            noteIndex = (noteIndex + 1) % notes.length;
        }, 4000);
        this.intervals.push(pianoInterval);
        
        this.bgMusicInterval = setInterval(() => {}, 8000);
    }

    // ============ 3. ROLE THEMES ============
    playRoleTheme(role) {
        this.cleanup();
        this.currentTrack = role;
        if (this.isMuted) return;
        
        const roleThemes = {
            ghost: () => this.playGhostTheme(),
            spectre: () => this.playSpectreTheme(),
            guardian_angel: () => this.playAngelTheme(),
            protector: () => this.playProtectorTheme(),
            village_chief: () => this.playChiefTheme(),
            foreseer: () => this.playForeseerTheme(),
            villager: () => this.playVillagerTheme()
        };
        
        if (roleThemes[role]) {
            roleThemes[role]();
        }
    }

    playGhostTheme() {
        const vol = (this.volume / 100) * 0.25; // INCREASED
        
        const rumbleResult = this.createOsc('sawtooth', 35);
        if (!rumbleResult) return;
        const { osc: rumble, gain: rumbleGain } = rumbleResult;
        rumbleGain.gain.value = vol * 0.8;
        rumble.start();
        
        const whisperInterval = setInterval(() => {
            const whisperResult = this.createOsc('triangle', 200 + Math.random() * 100);
            if (whisperResult) {
                const { osc: whisper, gain: wGain } = whisperResult;
                wGain.gain.setValueAtTime(0, this.ctx.currentTime);
                wGain.gain.linearRampToValueAtTime(vol * 0.4, this.ctx.currentTime + 0.3);
                wGain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 1.5);
                whisper.start();
                whisper.stop(this.ctx.currentTime + 1.5);
            }
        }, 2000);
        this.intervals.push(whisperInterval);
        
        this.bgMusicInterval = setInterval(() => {}, 6000);
    }

    playSpectreTheme() {
        const vol = (this.volume / 100) * 0.25; // INCREASED
        
        const bassResult = this.createOsc('sawtooth', 150);
        if (!bassResult) return;
        const { osc: bass, gain: bassGain } = bassResult;
        bassGain.gain.value = vol * 0.6;
        bass.start();
        
        const glitchInterval = setInterval(() => {
            bass.frequency.setValueAtTime(100 + Math.random() * 300, this.ctx.currentTime);
            bassGain.gain.setValueAtTime(vol * 0.8, this.ctx.currentTime);
            bassGain.gain.exponentialRampToValueAtTime(vol * 0.2, this.ctx.currentTime + 0.1);
        }, 200);
        this.intervals.push(glitchInterval);
        
        this.bgMusicInterval = setInterval(() => {}, 5000);
    }

    playAngelTheme() {
        const vol = (this.volume / 100) * 0.16; // INCREASED
        
        const choirResult = this.createOsc('sine', 523.25);
        if (!choirResult) return;
        const { osc: choir, gain: choirGain } = choirResult;
        choirGain.gain.value = vol * 0.6;
        choir.start();
        
        const bellInterval = setInterval(() => {
            const bellResult = this.createOsc('sine', 1047);
            if (bellResult) {
                const { osc: bell, gain: bGain } = bellResult;
                bGain.gain.setValueAtTime(0, this.ctx.currentTime);
                bGain.gain.linearRampToValueAtTime(vol * 0.5, this.ctx.currentTime + 0.2);
                bGain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 3);
                bell.start();
                bell.stop(this.ctx.currentTime + 3);
            }
        }, 3000);
        this.intervals.push(bellInterval);
        
        this.bgMusicInterval = setInterval(() => {}, 8000);
    }

    playProtectorTheme() {
        const vol = (this.volume / 100) * 0.17; // INCREASED
        
        const drumResult = this.createOsc('triangle', 80);
        if (!drumResult) return;
        const { osc: drum, gain: drumGain } = drumResult;
        drumGain.gain.value = vol * 0.5;
        drum.start();
        
        const padResult = this.createOsc('square', 196);
        if (padResult) {
            const { osc: pad, gain: padGain } = padResult;
            padGain.gain.value = vol * 0.3;
            pad.start();
        }
        
        this.bgMusicInterval = setInterval(() => {}, 6000);
    }

    playChiefTheme() {
        const vol = (this.volume / 100) * 0.17; // INCREASED
        
        const orchResult = this.createOsc('triangle', 65.41);
        if (!orchResult) return;
        const { osc: orch, gain: orchGain } = orchResult;
        orchGain.gain.value = vol * 0.7;
        orch.start();
        
        this.bgMusicInterval = setInterval(() => {}, 6000);
    }

    playForeseerTheme() {
        const vol = (this.volume / 100) * 0.13; // INCREASED
        
        const sparkleResult = this.createOsc('sine', 1200);
        if (!sparkleResult) return;
        const { osc: sparkle, gain: sGain } = sparkleResult;
        sGain.gain.value = vol * 0.3;
        sparkle.start();
        
        const ambientResult = this.createOsc('triangle', 300);
        if (ambientResult) {
            const { osc: ambient, gain: aGain } = ambientResult;
            aGain.gain.value = vol * 0.4;
            ambient.start();
        }
        
        this.bgMusicInterval = setInterval(() => {}, 6000);
    }

    playVillagerTheme() {
        const vol = (this.volume / 100) * 0.11; // INCREASED
        
        const padResult = this.createOsc('sine', 261.63);
        if (!padResult) return;
        const { osc: pad, gain: padGain } = padResult;
        padGain.gain.value = vol * 0.5;
        pad.start();
        
        this.bgMusicInterval = setInterval(() => {}, 8000);
    }

    // ============ 4. DISCUSSION PHASE ============
    playDiscussionMusic(hasKill) {
        this.cleanup();
        this.currentTrack = hasKill ? 'discussion_kill' : 'discussion_normal';
        if (this.isMuted) return;
        
        if (hasKill) {
            this.playDiscussionKill();
        } else {
            this.playDiscussionNormal();
        }
    }

    playDiscussionNormal() {
        const vol = (this.volume / 100) * 0.10;
        
        const ambientResult = this.createOsc('sine', 100);
        if (!ambientResult) return;
        const { osc: ambient, gain: aGain } = ambientResult;
        aGain.gain.value = vol * 0.5;
        ambient.start();
        
        this.bgMusicInterval = setInterval(() => {}, 8000);
    }

    playDiscussionKill() {
        const vol = (this.volume / 100) * 0.20;
        
        const intenseResult = this.createOsc('sawtooth', 250);
        if (!intenseResult) return;
        const { osc: intense, gain: iGain } = intenseResult;
        iGain.gain.value = vol * 0.6;
        intense.start();
        
        const heartbeatInterval = setInterval(() => {
            iGain.gain.setValueAtTime(vol * 0.8, this.ctx.currentTime);
            iGain.gain.exponentialRampToValueAtTime(vol * 0.2, this.ctx.currentTime + 0.15);
            intense.frequency.setValueAtTime(200 + Math.random() * 200, this.ctx.currentTime);
        }, 500);
        this.intervals.push(heartbeatInterval);
        
        this.bgMusicInterval = setInterval(() => {}, 5000);
    }

    // ============ 5. ENDING ============
    playVictoryMusic() {
        this.cleanup();
        this.currentTrack = 'victory';
        if (this.isMuted) return;
        
        const vol = (this.volume / 100) * 0.18;
        
        const chordResult = this.createOsc('sine', 523.25);
        if (!chordResult) return;
        const { osc: chord, gain: cGain } = chordResult;
        cGain.gain.value = vol * 0.5;
        chord.start();
        
        const notes = [523.25, 659.25, 783.99, 1046.5];
        notes.forEach((freq, i) => {
            setTimeout(() => {
                const noteResult = this.createOsc('triangle', freq);
                if (noteResult) {
                    const { osc: note, gain: nGain } = noteResult;
                    nGain.gain.setValueAtTime(0, this.ctx.currentTime);
                    nGain.gain.linearRampToValueAtTime(vol * 0.6, this.ctx.currentTime + 0.3);
                    nGain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 2);
                    note.start();
                    note.stop(this.ctx.currentTime + 2);
                }
            }, i * 500);
        });
        
        this.bgMusicInterval = setInterval(() => {}, 6000);
    }

    playDefeatMusic() {
        this.cleanup();
        this.currentTrack = 'defeat';
        if (this.isMuted) return;
        
        const vol = (this.volume / 100) * 0.20;
        
        const droneResult = this.createOsc('sawtooth', 45);
        if (!droneResult) return;
        const { osc: drone, gain: dGain } = droneResult;
        dGain.gain.value = vol * 0.8;
        drone.start();
        
        const minorResult = this.createOsc('triangle', 110);
        if (minorResult) {
            const { osc: minor, gain: mGain } = minorResult;
            mGain.gain.value = vol * 0.4;
            minor.start();
        }
        
        this.bgMusicInterval = setInterval(() => {}, 5000);
    }

    // ============ SKILL SOUND EFFECTS ============
    playSkillSound(skillType) {
        if (this.isMuted) return;
        this.resumeContext();
        if (!this.ctx) return;
        
        const vol = (this.sfxVolume / 100) * 0.4;
        
        const playTone = (freq, type, duration, startVol = vol, delay = 0) => {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = type;
            osc.frequency.value = freq;
            gain.gain.setValueAtTime(0, this.ctx.currentTime + delay);
            gain.gain.linearRampToValueAtTime(startVol, this.ctx.currentTime + delay + 0.02);
            gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + delay + duration);
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start(this.ctx.currentTime + delay);
            osc.stop(this.ctx.currentTime + delay + duration);
        };
        
        switch(skillType) {
            case 'ghost_haunt':
                playTone(40, 'sawtooth', 1.5, vol * 1.2);
                playTone(80, 'square', 1.2, vol * 0.8, 0.3);
                playTone(120, 'triangle', 0.8, vol * 0.5, 0.5);
                break;
                
            case 'spectre_infect':
                playTone(180, 'sawtooth', 2, vol * 0.9);
                playTone(181, 'sawtooth', 2, vol * 0.9);
                playTone(90, 'square', 1.5, vol * 0.6, 0.5);
                break;
                
            case 'foreseer_vision':
                playTone(600, 'sine', 0.5, vol * 0.7);
                playTone(900, 'sine', 0.8, vol * 0.6, 0.2);
                playTone(1200, 'sine', 1, vol * 0.4, 0.4);
                break;
                
            case 'foreseer_instant':
                playTone(800, 'sine', 0.3, vol * 0.9);
                playTone(1000, 'sine', 0.3, vol * 0.8, 0.1);
                playTone(1200, 'sine', 0.4, vol * 0.6, 0.2);
                break;
                
            case 'guardian_shield':
                playTone(500, 'sine', 0.3, vol * 0.8);
                playTone(750, 'sine', 0.5, vol * 0.6, 0.1);
                playTone(1000, 'sine', 0.6, vol * 0.4, 0.2);
                break;
                
            case 'guardian_extralife':
                playTone(400, 'sine', 0.5, vol * 0.7);
                playTone(600, 'sine', 0.7, vol * 0.8, 0.3);
                playTone(800, 'sine', 0.8, vol * 0.9, 0.6);
                break;
                
            case 'protector_defend':
                playTone(300, 'triangle', 0.4, vol * 0.9);
                playTone(450, 'square', 0.5, vol * 0.6, 0.2);
                break;
                
            case 'chief_promote':
                playTone(440, 'sine', 0.3, vol * 0.8);
                playTone(554, 'sine', 0.4, vol * 0.7, 0.2);
                playTone(659, 'sine', 0.5, vol * 0.6, 0.4);
                break;
        }
    }

    // ============ SFX ============
    playSoundEffect(effectName) {
        if (this.isMuted) return;
        this.resumeContext();
        if (!this.ctx) return;
        
        const vol = (this.sfxVolume / 100) * 0.3;
        
        const quickTone = (freq, type, dur) => {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = type;
            osc.frequency.value = freq;
            gain.gain.setValueAtTime(vol, this.ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + dur);
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.start();
            osc.stop(this.ctx.currentTime + dur);
        };
        
        switch(effectName) {
            case 'click': quickTone(800, 'sine', 0.08); break;
            case 'hover': quickTone(600, 'sine', 0.04); break;
            case 'night_transition': quickTone(200, 'sawtooth', 1.5); quickTone(100, 'triangle', 1, 0.5); break;
            case 'day_break': quickTone(300, 'sine', 1); quickTone(500, 'sine', 0.8, 0.5); break;
            case 'vote_cast': quickTone(440, 'triangle', 0.15); break;
            case 'eliminate': quickTone(300, 'sawtooth', 0.8); quickTone(100, 'square', 0.6, 0.4); break;
        }
    }

    // ============ TRACK PLAYER ============
    playTrack(trackName) {
        if (this.isMuted) return;
        
        switch(trackName) {
            case 'profile': this.playProfileMusic(); break;
            case 'menu': this.playMenuMusic(); break;
            case 'night': this.playRoleTheme(gameState.player.role); break;
            case 'discussion':
                const hasKill = gameState.eliminatedTonight && gameState.eliminatedTonight.length > 0;
                this.playDiscussionMusic(hasKill);
                break;
            case 'voting': this.playDiscussionMusic(true); break;
            case 'victory': this.playVictoryMusic(); break;
            case 'defeat': this.playDefeatMusic(); break;
            default:
                if (ROLES[trackName]) {
                    this.playRoleTheme(trackName);
                }
        }
    }

    stopMusic() {
        this.cleanup();
        this.currentTrack = null;
    }

    setVolume(volume) {
        this.volume = Math.max(0, Math.min(100, volume));
        this.saveSettings();
    }

    getVolume() {
        return this.volume;
    }

    saveSettings() {
        localStorage.setItem('hauntedTown_volume', this.volume);
    }

    loadSettings() {
        const saved = localStorage.getItem('hauntedTown_volume');
        if (saved !== null) {
            this.volume = parseInt(saved);
        }
    }
}

const audioManager = new AudioManager();