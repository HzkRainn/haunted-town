// ============ ENHANCED DYNAMIC AUDIO SYSTEM ============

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

    // Helper: Create oscillator with gain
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
        
        const vol = (this.volume / 100) * 0.15;
        
        // Bass pulse
        const { osc: bass, gain: bassGain } = this.createOsc('sawtooth', 110);
        bassGain.gain.setValueAtTime(vol * 0.6, this.ctx.currentTime);
        bass.start();
        
        // Synth pulse layer
        const { osc: pulse, gain: pulseGain } = this.createOsc('square', 220);
        pulseGain.gain.setValueAtTime(vol * 0.3, this.ctx.currentTime);
        pulse.start();
        
        // Hi-hat tick for energy
        const tickInterval = setInterval(() => {
            const { osc: tick, gain: tickGain } = this.createOsc('square', 8000);
            tickGain.gain.setValueAtTime(vol * 0.15, this.ctx.currentTime);
            tickGain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.05);
            tick.start();
            tick.stop(this.ctx.currentTime + 0.05);
        }, 250);
        this.intervals.push(tickInterval);
        
        // Pulse effect on bass
        const pulseInterval = setInterval(() => {
            bassGain.gain.exponentialRampToValueAtTime(vol * 0.2, this.ctx.currentTime + 0.15);
            bassGain.gain.exponentialRampToValueAtTime(vol * 0.6, this.ctx.currentTime + 0.3);
        }, 400);
        this.intervals.push(pulseInterval);
        
        // Frequency wobble
        const wobbleInterval = setInterval(() => {
            bass.frequency.setValueAtTime(100 + Math.random() * 30, this.ctx.currentTime);
        }, 500);
        this.intervals.push(wobbleInterval);
        
        this.bgMusicInterval = setInterval(() => {}, 8000);
    }

    // ============ 2. MAIN MENU - CHILL HAUNTED ============
    playMenuMusic() {
        this.cleanup();
        this.currentTrack = 'menu';
        if (this.isMuted) return;
        
        const vol = (this.volume / 100) * 0.12;
        
        // Deep ambient pad
        const { osc: pad, gain: padGain, filter: padFilter } = this.createOsc('sine', 60);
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
            const { osc: note, gain: noteGain } = this.createOsc('triangle', notes[noteIndex]);
            noteGain.gain.setValueAtTime(0, this.ctx.currentTime);
            noteGain.gain.linearRampToValueAtTime(vol * 0.3, this.ctx.currentTime + 0.8);
            noteGain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 3);
            note.start();
            note.stop(this.ctx.currentTime + 3);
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
        const vol = (this.volume / 100) * 0.2;
        
        // Deep rumble
        const { osc: rumble, gain: rumbleGain } = this.createOsc('sawtooth', 35);
        rumbleGain.gain.value = vol * 0.8;
        rumble.start();
        
        // Whisper layer - reversed-like effect
        const whisperInterval = setInterval(() => {
            const { osc: whisper, gain: wGain } = this.createOsc('triangle', 200 + Math.random() * 100);
            wGain.gain.setValueAtTime(0, this.ctx.currentTime);
            wGain.gain.linearRampToValueAtTime(vol * 0.4, this.ctx.currentTime + 0.3);
            wGain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 1.5);
            whisper.start();
            whisper.stop(this.ctx.currentTime + 1.5);
        }, 2000);
        this.intervals.push(whisperInterval);
        
        // Echo bell
        const bellInterval = setInterval(() => {
            const { osc: bell, gain: bGain } = this.createOsc('sine', 880);
            bGain.gain.setValueAtTime(0, this.ctx.currentTime);
            bGain.gain.linearRampToValueAtTime(vol * 0.3, this.ctx.currentTime + 0.1);
            bGain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 2);
            bell.start();
            bell.stop(this.ctx.currentTime + 2);
        }, 5000);
        this.intervals.push(bellInterval);
        
        this.bgMusicInterval = setInterval(() => {}, 6000);
    }

    playSpectreTheme() {
        const vol = (this.volume / 100) * 0.2;
        
        // Aggressive bass
        const { osc: bass, gain: bassGain } = this.createOsc('sawtooth', 150);
        bassGain.gain.value = vol * 0.6;
        bass.start();
        
        // Glitch distortion
        const glitchInterval = setInterval(() => {
            bass.frequency.setValueAtTime(100 + Math.random() * 300, this.ctx.currentTime);
            bassGain.gain.setValueAtTime(vol * 0.8, this.ctx.currentTime);
            bassGain.gain.exponentialRampToValueAtTime(vol * 0.2, this.ctx.currentTime + 0.1);
        }, 200);
        this.intervals.push(glitchInterval);
        
        // High freq screech
        const screechInterval = setInterval(() => {
            const { osc: screech, gain: sGain } = this.createOsc('square', 3000 + Math.random() * 2000);
            sGain.gain.setValueAtTime(vol * 0.2, this.ctx.currentTime);
            sGain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.3);
            screech.start();
            screech.stop(this.ctx.currentTime + 0.3);
        }, 1000);
        this.intervals.push(screechInterval);
        
        this.bgMusicInterval = setInterval(() => {}, 5000);
    }

    playAngelTheme() {
        const vol = (this.volume / 100) * 0.12;
        
        // Choir-like pad
        const { osc: choir, gain: choirGain } = this.createOsc('sine', 523.25);
        choirGain.gain.value = vol * 0.6;
        choir.start();
        
        // Bell tones
        const bellInterval = setInterval(() => {
            const { osc: bell, gain: bGain } = this.createOsc('sine', 1047);
            bGain.gain.setValueAtTime(0, this.ctx.currentTime);
            bGain.gain.linearRampToValueAtTime(vol * 0.5, this.ctx.currentTime + 0.2);
            bGain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 3);
            bell.start();
            bell.stop(this.ctx.currentTime + 3);
        }, 3000);
        this.intervals.push(bellInterval);
        
        this.bgMusicInterval = setInterval(() => {}, 8000);
    }

    playProtectorTheme() {
        const vol = (this.volume / 100) * 0.13;
        
        // Steady drum-like pulse
        const { osc: drum, gain: drumGain } = this.createOsc('triangle', 80);
        drumGain.gain.value = vol * 0.5;
        drum.start();
        
        // Heroic pad
        const { osc: pad, gain: padGain } = this.createOsc('square', 196);
        padGain.gain.value = vol * 0.3;
        pad.start();
        
        // Rhythmic pulse
        const pulseInterval = setInterval(() => {
            drumGain.gain.setValueAtTime(vol * 0.7, this.ctx.currentTime);
            drumGain.gain.exponentialRampToValueAtTime(vol * 0.3, this.ctx.currentTime + 0.2);
        }, 1000);
        this.intervals.push(pulseInterval);
        
        this.bgMusicInterval = setInterval(() => {}, 6000);
    }

    playChiefTheme() {
        const vol = (this.volume / 100) * 0.13;
        
        // Deep orchestral
        const { osc: orch, gain: orchGain } = this.createOsc('triangle', 65.41);
        orchGain.gain.value = vol * 0.7;
        orch.start();
        
        // Authority brass-like
        const brassInterval = setInterval(() => {
            const { osc: brass, gain: bGain } = this.createOsc('square', 130.81);
            bGain.gain.setValueAtTime(0, this.ctx.currentTime);
            bGain.gain.linearRampToValueAtTime(vol * 0.4, this.ctx.currentTime + 0.5);
            bGain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 2);
            brass.start();
            brass.stop(this.ctx.currentTime + 2);
        }, 4000);
        this.intervals.push(brassInterval);
        
        this.bgMusicInterval = setInterval(() => {}, 6000);
    }

    playForeseerTheme() {
        const vol = (this.volume / 100) * 0.1;
        
        // High frequency sparkle
        const { osc: sparkle, gain: sGain } = this.createOsc('sine', 1200);
        sGain.gain.value = vol * 0.3;
        sparkle.start();
        
        // Mystical ambient
        const { osc: ambient, gain: aGain } = this.createOsc('triangle', 300);
        aGain.gain.value = vol * 0.4;
        ambient.start();
        
        // Sparkle movement
        const sparkleInterval = setInterval(() => {
            sparkle.frequency.setValueAtTime(800 + Math.random() * 800, this.ctx.currentTime);
            sGain.gain.setValueAtTime(vol * 0.4, this.ctx.currentTime);
            sGain.gain.exponentialRampToValueAtTime(vol * 0.1, this.ctx.currentTime + 0.5);
        }, 500);
        this.intervals.push(sparkleInterval);
        
        this.bgMusicInterval = setInterval(() => {}, 6000);
    }

    playVillagerTheme() {
        const vol = (this.volume / 100) * 0.08;
        
        // Soft, neutral pad
        const { osc: pad, gain: padGain } = this.createOsc('sine', 261.63);
        padGain.gain.value = vol * 0.5;
        pad.start();
        
        // Gentle movement
        const moveInterval = setInterval(() => {
            pad.frequency.setValueAtTime(240 + Math.random() * 40, this.ctx.currentTime);
        }, 3000);
        this.intervals.push(moveInterval);
        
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
        const vol = (this.volume / 100) * 0.08;
        
        // Low ambient
        const { osc: ambient, gain: aGain } = this.createOsc('sine', 100);
        aGain.gain.value = vol * 0.5;
        ambient.start();
        
        // Subtle ticking
        const tickInterval = setInterval(() => {
            const { osc: tick, gain: tGain } = this.createOsc('square', 440);
            tGain.gain.setValueAtTime(vol * 0.3, this.ctx.currentTime);
            tGain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.03);
            tick.start();
            tick.stop(this.ctx.currentTime + 0.03);
        }, 1500);
        this.intervals.push(tickInterval);
        
        this.bgMusicInterval = setInterval(() => {}, 8000);
    }

    playDiscussionKill() {
        const vol = (this.volume / 100) * 0.18;
        
        // Intense sawtooth
        const { osc: intense, gain: iGain } = this.createOsc('sawtooth', 250);
        iGain.gain.value = vol * 0.6;
        intense.start();
        
        // Heartbeat pulse
        const heartbeatInterval = setInterval(() => {
            iGain.gain.setValueAtTime(vol * 0.8, this.ctx.currentTime);
            iGain.gain.exponentialRampToValueAtTime(vol * 0.2, this.ctx.currentTime + 0.15);
            intense.frequency.setValueAtTime(200 + Math.random() * 200, this.ctx.currentTime);
        }, 500);
        this.intervals.push(heartbeatInterval);
        
        // Percussion hit
        const percInterval = setInterval(() => {
            const { osc: perc, gain: pGain } = this.createOsc('square', 60);
            pGain.gain.setValueAtTime(vol * 0.7, this.ctx.currentTime);
            pGain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.3);
            perc.start();
            perc.stop(this.ctx.currentTime + 0.3);
        }, 2000);
        this.intervals.push(percInterval);
        
        this.bgMusicInterval = setInterval(() => {}, 5000);
    }

    // ============ 5. ENDING ============
    playVictoryMusic() {
        this.cleanup();
        this.currentTrack = 'victory';
        if (this.isMuted) return;
        
        const vol = (this.volume / 100) * 0.15;
        
        // Relief chord - major
        const { osc: chord, gain: cGain } = this.createOsc('sine', 523.25);
        cGain.gain.value = vol * 0.5;
        chord.start();
        
        // Light piano notes
        const notes = [523.25, 659.25, 783.99, 1046.5];
        notes.forEach((freq, i) => {
            setTimeout(() => {
                const { osc: note, gain: nGain } = this.createOsc('triangle', freq);
                nGain.gain.setValueAtTime(0, this.ctx.currentTime);
                nGain.gain.linearRampToValueAtTime(vol * 0.6, this.ctx.currentTime + 0.3);
                nGain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 2);
                note.start();
                note.stop(this.ctx.currentTime + 2);
            }, i * 500);
        });
        
        this.bgMusicInterval = setInterval(() => {}, 6000);
    }

    playDefeatMusic() {
        this.cleanup();
        this.currentTrack = 'defeat';
        if (this.isMuted) return;
        
        const vol = (this.volume / 100) * 0.18;
        
        // Dark drone
        const { osc: drone, gain: dGain } = this.createOsc('sawtooth', 45);
        dGain.gain.value = vol * 0.8;
        drone.start();
        
        // Minor chord sustain
        const { osc: minor, gain: mGain } = this.createOsc('triangle', 110);
        mGain.gain.value = vol * 0.4;
        minor.start();
        
        // Low rumble
        const rumbleInterval = setInterval(() => {
            drone.frequency.setValueAtTime(40 + Math.random() * 15, this.ctx.currentTime);
            dGain.gain.setValueAtTime(vol * 0.9, this.ctx.currentTime);
            dGain.gain.exponentialRampToValueAtTime(vol * 0.5, this.ctx.currentTime + 0.5);
        }, 1000);
        this.intervals.push(rumbleInterval);
        
        this.bgMusicInterval = setInterval(() => {}, 5000);
    }

    // ============ SKILL SOUND EFFECTS ============
    playSkillSound(skillType) {
        if (this.isMuted) return;
        this.resumeContext();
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