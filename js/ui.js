// ============ ENHANCED UI MANAGEMENT WITH SKILL EFFECTS ============

class UIManager {
    constructor() {
        this.screens = {
            profile: document.getElementById('profile-screen'),
            menu: document.getElementById('menu-screen'),
            options: document.getElementById('options-screen'),
            playerSelect: document.getElementById('player-select-screen'),
            story: document.getElementById('story-screen'),
            lobby: document.getElementById('lobby-screen'),
            result: document.getElementById('result-screen')
        };
        this.activeEffects = [];
    }

    // ============ SCREEN MANAGEMENT ============
    showScreen(screenName) {
        Object.values(this.screens).forEach(screen => {
            if (screen) screen.classList.remove('active');
        });
        
        if (this.screens[screenName]) {
            this.screens[screenName].classList.add('active');
        }
    }

    // ============ PROFILE SCREEN ============
    updateAvatarPreview(avatar) {
        const preview = document.querySelector('.avatar-circle');
        if (preview) {
            preview.textContent = avatar;
        }
    }

    selectAvatar(avatarBtn) {
        document.querySelectorAll('.avatar-btn').forEach(btn => {
            btn.classList.remove('selected');
        });
        avatarBtn.classList.add('selected');
    }

    getPlayerName() {
        const nameInput = document.getElementById('player-name');
        return nameInput ? nameInput.value.trim() : '';
    }

    // ============ LOBBY UI ============
    updateLobbyPlayers(players) {
        const lobbyContainer = document.getElementById('lobby-players');
        if (!lobbyContainer) return;
        
        lobbyContainer.innerHTML = '';
        
        players.forEach(player => {
            const playerSlot = document.createElement('div');
            playerSlot.className = 'player-slot';
            playerSlot.id = `player-${player.id}`;
            
            if (!player.isAlive) {
                playerSlot.classList.add('dead');
            } else {
                playerSlot.classList.add('alive');
            }
            
            if (player.isProtected) {
                playerSlot.classList.add('protected');
            }
            
            // Avatar yang lebih realistis dengan efek shadow
            const avatarStyle = player.isAlive ? 
                'filter: drop-shadow(0 0 8px rgba(255,255,255,0.3));' : 
                'filter: grayscale(100%) brightness(0.5);';
            
            playerSlot.innerHTML = `
                <div class="player-avatar" style="${avatarStyle}">${player.avatar || '👤'}</div>
                <div class="player-name">${player.name}</div>
                ${!player.isAlive ? '<div class="status-effect">💀</div>' : ''}
                ${player.isProtected ? '<div class="status-effect">🛡️</div>' : ''}
                ${player.extraLife ? '<div class="status-effect">💖</div>' : ''}
                ${player.hasVoted ? '<div class="vote-count">✓ Voted</div>' : ''}
            `;
            
            lobbyContainer.appendChild(playerSlot);
        });
    }

    updatePhaseIndicator(phase) {
        const indicator = document.getElementById('phase-indicator');
        if (indicator) {
            indicator.textContent = phase;
        }
    }

    updateRound(round) {
        const roundElement = document.getElementById('round-number');
        if (roundElement) {
            roundElement.textContent = round;
        }
    }

    updateTimer(timeRemaining) {
        const display = document.getElementById('timer-display');
        if (display) {
            display.textContent = timeRemaining;
            display.classList.remove('urgent');
        }
    }

    showUrgentTimer() {
        const timerDisplay = document.getElementById('timer-display');
        if (timerDisplay) {
            timerDisplay.classList.add('urgent');
        }
        
        const timerBar = document.querySelector('.timer-bar-fill');
        if (timerBar) {
            timerBar.classList.add('urgent');
        }
    }

    updatePlayerRoleInfo() {
        const roleIcon = document.getElementById('player-role-icon');
        const roleName = document.getElementById('player-role-name');
        const roleAbility = document.getElementById('player-role-ability');
        
        if (roleIcon && gameState.player.role) {
            roleIcon.textContent = ROLES[gameState.player.role].icon;
        }
        
        if (roleName && gameState.player.role) {
            roleName.textContent = ROLES[gameState.player.role].name;
        }
        
        if (roleAbility) {
            if (gameState.currentPhase === 'night') {
                switch(gameState.player.role) {
                    case 'ghost':
                        roleAbility.textContent = 'Choose a player to haunt tonight';
                        break;
                    case 'spectre':
                        if (gameState.spectreCooldown > 0) {
                            roleAbility.textContent = `Ability on cooldown: ${gameState.spectreCooldown} rounds left`;
                        } else {
                            roleAbility.textContent = 'Choose a player to infect';
                        }
                        break;
                    case 'prophet':
                        roleAbility.textContent = 'Choose a player to investigate';
                        break;
                    case 'guardian_angel':
                        roleAbility.textContent = 'Choose to grant Shield or Extra Life';
                        break;
                    case 'protector':
                        roleAbility.textContent = 'Choose a player to protect';
                        break;
                    case 'village_chief':
                        if (gameState.villageChiefUsed) {
                            roleAbility.textContent = 'Promotion already used';
                        } else {
                            roleAbility.textContent = 'Choose a villager to promote';
                        }
                        break;
                    case 'villager':
                        roleAbility.textContent = 'Sleep peacefully and wait for morning';
                        break;
                }
            } else {
                roleAbility.textContent = ROLES[gameState.player.role].ability;
            }
        }
    }

    // ============ NIGHT PHASE UI (Balanced Lighting) ============
    showNightPhaseUI() {
        this.clearAllEffects();
        
        // Add night overlay with balanced opacity
        const nightOverlay = document.createElement('div');
        nightOverlay.className = 'night-overlay';
        nightOverlay.id = 'night-overlay';
        nightOverlay.style.opacity = '0.6'; // Tidak terlalu gelap
        document.body.appendChild(nightOverlay);
        
        // Add subtle moon glow
        const moonGlow = document.createElement('div');
        moonGlow.id = 'moon-glow';
        moonGlow.style.cssText = `
            position: fixed;
            top: 20px;
            right: 40px;
            width: 100px;
            height: 100px;
            background: radial-gradient(circle, rgba(200, 200, 255, 0.2) 0%, transparent 70%);
            border-radius: 50%;
            pointer-events: none;
            z-index: 998;
        `;
        document.body.appendChild(moonGlow);
        
        // Add subtle fog particles
        this.createFogParticles();
        
        // Hide discussion and voting panels
        const discussionChat = document.getElementById('discussion-chat');
        const votingPanel = document.getElementById('voting-panel');
        if (discussionChat) discussionChat.classList.add('hidden');
        if (votingPanel) votingPanel.classList.add('hidden');
        
        // Show action buttons based on role
        this.showNightActionButtons();
        
        // Reset player slots
        this.resetPlayerSlots();
    }

    createFogParticles() {
        const container = document.createElement('div');
        container.className = 'fog-particles';
        container.id = 'fog-particles';
        container.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            pointer-events: none;
            z-index: 997;
        `;
        
        for (let i = 0; i < 20; i++) {
            const particle = document.createElement('div');
            particle.style.cssText = `
                position: absolute;
                background: rgba(180, 190, 210, 0.08);
                border-radius: 50%;
                width: ${Math.random() * 150 + 50}px;
                height: ${Math.random() * 40 + 20}px;
                left: ${Math.random() * 100}%;
                top: ${Math.random() * 100}%;
                animation: fogFloat ${Math.random() * 10 + 10}s ease-in-out infinite;
                animation-delay: ${Math.random() * 10}s;
            `;
            container.appendChild(particle);
        }
        
        document.body.appendChild(container);
    }

    showNightActionButtons() {
        const actionButtons = document.getElementById('action-buttons');
        if (!actionButtons) return;
        
        actionButtons.innerHTML = '';
        
        const role = gameState.player.role;
        if (!role) return;
        
        if (role === 'villager') {
            actionButtons.innerHTML = `
                <div class="night-waiting-message">
                    <p>🌙 Night falls over the town...</p>
                    <p style="font-size: 14px; color: var(--text-muted);">You have no night actions. Wait for dawn.</p>
                </div>
            `;
            return;
        }
        
        const buttonConfigs = this.getButtonConfigsForRole(role);
        
        buttonConfigs.forEach(config => {
            if (config.visible) {
                const button = document.createElement('button');
                button.className = 'action-btn';
                button.innerHTML = config.text;
                button.addEventListener('click', config.onClick);
                actionButtons.appendChild(button);
            }
        });
        
        if (actionButtons.children.length === 0) {
            actionButtons.innerHTML = `
                <p style="color: var(--text-muted); text-align: center; width: 100%;">
                    No actions available
                </p>
            `;
        }
    }

    getButtonConfigsForRole(role) {
        const configs = [];
        
        switch(role) {
            case 'ghost':
                configs.push({
                    visible: true,
                    text: '👻 <span>Haunt a Player</span>',
                    onClick: () => this.selectTargetForAction('kill')
                });
                break;
                
            case 'spectre':
                configs.push({
                    visible: gameState.spectreCooldown === 0,
                    text: '💀 <span>Infect a Player</span>',
                    onClick: () => this.selectTargetForAction('infect')
                });
                if (gameState.spectreCooldown > 0) {
                    configs.push({
                        visible: true,
                        text: `Cooldown: ${gameState.spectreCooldown} rounds`,
                        onClick: null
                    });
                }
                break;
                
            case 'prophet':
                configs.push({
                    visible: true,
                    text: '🔮 <span>Investigate</span>',
                    onClick: () => this.selectTargetForAction('investigate')
                });
                break;
                
            case 'guardian_angel':
                const canShield = gameState.guardianAngelCooldowns.shield === 0 && 
                                 !gameState.guardianAngelUsedThisRound.shield;
                const canExtraLife = gameState.guardianAngelCooldowns.extraLife === 0 && 
                                    !gameState.guardianAngelUsedThisRound.extraLife;
                configs.push({
                    visible: canShield,
                    text: '🛡️ <span>Grant Shield</span>',
                    onClick: () => this.selectTargetForAction('shield')
                });
                configs.push({
                    visible: canExtraLife,
                    text: '💖 <span>Extra Life</span>',
                    onClick: () => this.selectTargetForAction('extraLife')
                });
                if (!canShield && !canExtraLife) {
                    configs.push({
                        visible: true,
                        text: 'Both abilities on cooldown',
                        onClick: null
                    });
                }
                break;
                
            case 'protector':
                configs.push({
                    visible: true,
                    text: '🛡️ <span>Protect a Player</span>',
                    onClick: () => this.selectTargetForAction('protect')
                });
                break;
                
            case 'village_chief':
                const villagers = gameState.players.filter(p => 
                    p.role === 'villager' && p.isAlive
                );
                configs.push({
                    visible: !gameState.villageChiefUsed && villagers.length > 0,
                    text: '👑 <span>Promote a Villager</span>',
                    onClick: () => this.selectTargetForAction('promote')
                });
                if (gameState.villageChiefUsed) {
                    configs.push({
                        visible: true,
                        text: 'Promotion already used',
                        onClick: null
                    });
                }
                break;
        }
        
        return configs;
    }

    selectTargetForAction(actionType) {
        const playerSlots = document.querySelectorAll('.player-slot.alive');
        const humanPlayer = gameState.player;
        
        // Filter valid targets based on action type
        playerSlots.forEach(slot => {
            const playerId = slot.id.replace('player-', '');
            const player = gameState.getPlayerById(playerId);
            
            let isValidTarget = player && player.isAlive && player.id !== humanPlayer.id;
            
            // Village chief can only promote villagers
            if (actionType === 'promote' && player && player.role !== 'villager') {
                isValidTarget = false;
            }
            
            if (isValidTarget) {
                slot.classList.add('selectable');
                slot.style.cursor = 'pointer';
                slot.style.position = 'relative';
                
                // Add glow effect
                const glow = document.createElement('div');
                glow.className = 'selection-glow';
                glow.style.cssText = `
                    position: absolute;
                    top: -3px;
                    left: -3px;
                    right: -3px;
                    bottom: -3px;
                    border: 2px solid rgba(201, 168, 76, 0.5);
                    border-radius: 18px;
                    animation: glow-pulse 2s infinite;
                    pointer-events: none;
                `;
                slot.appendChild(glow);
                
                slot.onclick = async () => {
                    const action = this.createActionObject(actionType, playerId);
                    if (action && window.nightPhase) {
                        // Trigger skill effect
                        await this.triggerSkillEffect(actionType, player);
                        
                        window.nightPhase.submitNightAction(gameState.player.id, action);
                        this.showActionFeedback(`Action submitted: ${actionType.toUpperCase()}`);
                        audioManager.playSkillSound(this.getSkillSoundName(actionType));
                        this.resetPlayerSlots();
                        
                        const actionButtons = document.getElementById('action-buttons');
                        if (actionButtons) {
                            actionButtons.innerHTML = `
                                <p style="color: var(--success-green); text-align: center; width: 100%;">
                                    ✓ Action submitted. Waiting for dawn...
                                </p>
                            `;
                        }
                    }
                };
            }
        });
        
        // Add cancel button
        const actionButtons = document.getElementById('action-buttons');
        if (actionButtons && !document.getElementById('cancel-target-btn')) {
            const cancelBtn = document.createElement('button');
            cancelBtn.className = 'action-btn cancel-btn';
            cancelBtn.id = 'cancel-target-btn';
            cancelBtn.textContent = '✕ Cancel';
            cancelBtn.addEventListener('click', () => {
                this.resetPlayerSlots();
                this.showNightActionButtons();
            });
            actionButtons.appendChild(cancelBtn);
        }
    }

    async triggerSkillEffect(actionType, target) {
        // Visual effect for skill usage
        const effects = {
            kill: () => this.showGhostHauntEffect(target),
            infect: () => this.showSpectreInfectEffect(target),
            investigate: () => this.showProphetVisionEffect(target),
            shield: () => this.showGuardianShieldEffect(target),
            extraLife: () => this.showGuardianExtraLifeEffect(target),
            protect: () => this.showProtectorEffect(target),
            promote: () => this.showChiefPromoteEffect(target)
        };
        
        if (effects[actionType]) {
            await effects[actionType]();
        }
    }

    getSkillSoundName(actionType) {
        const soundMap = {
            kill: 'ghost_haunt',
            infect: 'spectre_infect',
            investigate: 'prophet_vision',
            shield: 'guardian_shield',
            extraLife: 'guardian_extralife',
            protect: 'protector_defend',
            promote: 'chief_promote'
        };
        return soundMap[actionType] || null;
    }

    // ============ SKILL VISUAL EFFECTS ============
    async showGhostHauntEffect(target) {
        return new Promise((resolve) => {
            const effect = document.createElement('div');
            effect.style.cssText = `
                position: fixed;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -50%);
                width: 300px;
                height: 300px;
                background: radial-gradient(circle, rgba(126, 200, 227, 0.4) 0%, rgba(100, 150, 200, 0.2) 40%, transparent 70%);
                border-radius: 50%;
                pointer-events: none;
                z-index: 2000;
                animation: ghostPulse 1.5s ease-out forwards;
            `;
            
            document.body.appendChild(effect);
            
            setTimeout(() => {
                effect.remove();
                resolve();
            }, 1500);
        });
    }

    async showSpectreInfectEffect(target) {
        return new Promise((resolve) => {
            const effect = document.createElement('div');
            effect.style.cssText = `
                position: fixed;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -50%);
                width: 250px;
                height: 250px;
                background: radial-gradient(circle, rgba(0, 200, 80, 0.3) 0%, rgba(0, 150, 60, 0.15) 50%, transparent 70%);
                border-radius: 50%;
                pointer-events: none;
                z-index: 2000;
                animation: spectreSpread 2s ease-out forwards;
            `;
            
            document.body.appendChild(effect);
            
            setTimeout(() => {
                effect.remove();
                resolve();
            }, 2000);
        });
    }

    async showProphetVisionEffect(target) {
        return new Promise((resolve) => {
            // Overlay with mystic eye effect
            const overlay = document.createElement('div');
            overlay.style.cssText = `
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background: radial-gradient(ellipse at center, rgba(100, 50, 150, 0.3) 0%, rgba(0, 0, 0, 0.7) 100%);
                pointer-events: none;
                z-index: 1999;
                animation: visionReveal 1.5s ease-out forwards;
            `;
            
            // Eye symbol in center
            const eye = document.createElement('div');
            eye.style.cssText = `
                position: fixed;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -50%);
                font-size: 80px;
                pointer-events: none;
                z-index: 2000;
                animation: eyeOpen 1.5s ease-out forwards;
            `;
            eye.textContent = '👁️';
            
            document.body.appendChild(overlay);
            document.body.appendChild(eye);
            
            setTimeout(() => {
                overlay.remove();
                eye.remove();
                resolve();
            }, 1500);
        });
    }

    async showGuardianShieldEffect(target) {
        return new Promise((resolve) => {
            const effect = document.createElement('div');
            effect.style.cssText = `
                position: fixed;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -50%);
                width: 200px;
                height: 200px;
                border: 3px solid rgba(200, 200, 255, 0.6);
                border-radius: 50%;
                pointer-events: none;
                z-index: 2000;
                animation: shieldAppear 1s ease-out forwards;
            `;
            
            document.body.appendChild(effect);
            
            setTimeout(() => {
                effect.remove();
                resolve();
            }, 1000);
        });
    }

    async showGuardianExtraLifeEffect(target) {
        return new Promise((resolve) => {
            const effect = document.createElement('div');
            effect.style.cssText = `
                position: fixed;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -50%);
                width: 200px;
                height: 200px;
                background: radial-gradient(circle, rgba(255, 200, 100, 0.4) 0%, transparent 70%);
                border-radius: 50%;
                pointer-events: none;
                z-index: 2000;
                animation: extraLifeGlow 1.5s ease-out forwards;
            `;
            
            const heart = document.createElement('div');
            heart.style.cssText = `
                position: fixed;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -50%);
                font-size: 60px;
                pointer-events: none;
                z-index: 2001;
                animation: heartFloat 1.5s ease-out forwards;
            `;
            heart.textContent = '💖';
            
            document.body.appendChild(effect);
            document.body.appendChild(heart);
            
            setTimeout(() => {
                effect.remove();
                heart.remove();
                resolve();
            }, 1500);
        });
    }

    async showProtectorEffect(target) {
        return new Promise((resolve) => {
            const effect = document.createElement('div');
            effect.style.cssText = `
                position: fixed;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -50%);
                width: 220px;
                height: 220px;
                border: 4px solid rgba(100, 150, 200, 0.5);
                border-radius: 15px;
                pointer-events: none;
                z-index: 2000;
                animation: shieldBlock 1s ease-out forwards;
            `;
            
            document.body.appendChild(effect);
            
            setTimeout(() => {
                effect.remove();
                resolve();
            }, 1000);
        });
    }

    async showChiefPromoteEffect(target) {
        return new Promise((resolve) => {
            const effect = document.createElement('div');
            effect.style.cssText = `
                position: fixed;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -50%);
                width: 200px;
                height: 200px;
                background: radial-gradient(circle, rgba(255, 215, 0, 0.4) 0%, transparent 70%);
                border-radius: 50%;
                pointer-events: none;
                z-index: 2000;
                animation: promoteGlow 1.5s ease-out forwards;
            `;
            
            const crown = document.createElement('div');
            crown.style.cssText = `
                position: fixed;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -50%);
                font-size: 60px;
                pointer-events: none;
                z-index: 2001;
                animation: crownDrop 1.5s ease-out forwards;
            `;
            crown.textContent = '👑';
            
            document.body.appendChild(effect);
            document.body.appendChild(crown);
            
            setTimeout(() => {
                effect.remove();
                crown.remove();
                resolve();
            }, 1500);
        });
    }

    async showProphetVision(target, isEvil) {
        return new Promise((resolve) => {
            const overlay = document.createElement('div');
            overlay.className = 'prophet-vision-effect';
            overlay.style.opacity = '0.7';
            document.body.appendChild(overlay);
            
            const visionResult = document.createElement('div');
            visionResult.style.cssText = `
                position: fixed;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -50%);
                background: rgba(10, 10, 20, 0.95);
                border: 2px solid ${isEvil ? '#8b2020' : '#1a5c2a'};
                padding: 30px 40px;
                border-radius: 20px;
                z-index: 3000;
                text-align: center;
                animation: fadeIn 0.5s ease;
                font-family: 'Courier New', monospace;
                box-shadow: 0 0 40px ${isEvil ? 'rgba(200, 30, 30, 0.5)' : 'rgba(30, 200, 100, 0.5)'};
            `;
            
            visionResult.innerHTML = `
                <div style="font-size: 70px; margin-bottom: 15px;">🔮</div>
                <h3 style="color: ${isEvil ? '#ff4444' : '#44ff44'}; font-size: 22px; margin-bottom: 8px;">
                    ${target.name}
                </h3>
                <p style="font-size: 18px; color: ${isEvil ? '#ff4444' : '#44ff44'}; font-weight: bold;">
                    ${isEvil ? 'DARKNESS DETECTED' : 'APPEARS INNOCENT'}
                </p>
                <p style="color: #888; margin-top: 12px; font-size: 13px; font-style: italic;">
                    Visions can be deceiving...
                </p>
            `;
            
            document.body.appendChild(visionResult);
            
            setTimeout(() => {
                overlay.style.animation = 'fadeOut 0.5s ease forwards';
                visionResult.style.animation = 'fadeOut 0.5s ease forwards';
                setTimeout(() => {
                    overlay.remove();
                    visionResult.remove();
                    resolve();
                }, 500);
            }, 3000);
        });
    }

    // ============ ANIMATION KEYFRAMES INJECTION ============
    injectAnimationKeyframes() {
        if (document.getElementById('dynamic-keyframes')) return;
        
        const styleSheet = document.createElement('style');
        styleSheet.id = 'dynamic-keyframes';
        styleSheet.textContent = `
            @keyframes fogFloat {
                0%, 100% { transform: translateX(0) translateY(0); opacity: 0.5; }
                25% { transform: translateX(20px) translateY(-10px); opacity: 0.8; }
                50% { transform: translateX(-20px) translateY(-20px); opacity: 0.3; }
                75% { transform: translateX(10px) translateY(10px); opacity: 0.7; }
            }
            
            @keyframes ghostPulse {
                0% { transform: translate(-50%, -50%) scale(0); opacity: 0.8; }
                50% { transform: translate(-50%, -50%) scale(1.2); opacity: 0.6; }
                100% { transform: translate(-50%, -50%) scale(1.5); opacity: 0; }
            }
            
            @keyframes spectreSpread {
                0% { transform: translate(-50%, -50%) scale(0.5); opacity: 0.6; }
                100% { transform: translate(-50%, -50%) scale(2); opacity: 0; }
            }
            
            @keyframes visionReveal {
                0% { opacity: 0; }
                50% { opacity: 1; }
                100% { opacity: 0; }
            }
            
            @keyframes eyeOpen {
                0% { transform: translate(-50%, -50%) scale(0); }
                50% { transform: translate(-50%, -50%) scale(1.2); }
                100% { transform: translate(-50%, -50%) scale(1); opacity: 0; }
            }
            
            @keyframes shieldAppear {
                0% { transform: translate(-50%, -50%) scale(0); opacity: 1; }
                100% { transform: translate(-50%, -50%) scale(2); opacity: 0; }
            }
            
            @keyframes extraLifeGlow {
                0% { transform: translate(-50%, -50%) scale(0); opacity: 0.8; }
                100% { transform: translate(-50%, -50%) scale(2); opacity: 0; }
            }
            
            @keyframes heartFloat {
                0% { transform: translate(-50%, -50%) scale(0); opacity: 1; }
                50% { transform: translate(-50%, -60%) scale(1.5); opacity: 0.8; }
                100% { transform: translate(-50%, -80%) scale(1); opacity: 0; }
            }
            
            @keyframes shieldBlock {
                0% { transform: translate(-50%, -50%) scale(0.5); opacity: 1; }
                100% { transform: translate(-50%, -50%) scale(1.5); opacity: 0; }
            }
            
            @keyframes promoteGlow {
                0% { transform: translate(-50%, -50%) scale(0); opacity: 0.8; }
                100% { transform: translate(-50%, -50%) scale(2); opacity: 0; }
            }
            
            @keyframes crownDrop {
                0% { transform: translate(-50%, -100%) scale(0); opacity: 0; }
                50% { transform: translate(-50%, -50%) scale(1.3); opacity: 1; }
                100% { transform: translate(-50%, -50%) scale(1); opacity: 0; }
            }
            
            @keyframes selectionPulse {
                0%, 100% { border-color: rgba(201, 168, 76, 0.5); }
                50% { border-color: rgba(201, 168, 76, 1); }
            }
        `;
        
        document.head.appendChild(styleSheet);
    }

    // ============ CLEANUP ============
    clearAllEffects() {
        const effectIds = [
            'night-overlay', 'moon-glow', 'fog-particles',
            'night-particles', 'dark-mist'
        ];
        
        effectIds.forEach(id => {
            const element = document.getElementById(id);
            if (element) element.remove();
        });
        
        // Remove any leftover effect divs
        document.querySelectorAll('[style*="pointer-events: none"][style*="z-index: 20"]').forEach(el => {
            if (!el.classList.contains('player-slot') && !el.classList.contains('selection-glow')) {
                el.remove();
            }
        });
    }

    removeAllOverlays() {
        this.clearAllEffects();
        
        const overlays = document.querySelectorAll('.night-overlay, .prophet-vision-effect, .moon-effect, .dark-mist, .night-particles, .action-feedback');
        overlays.forEach(overlay => overlay.remove());
    }

    resetPlayerSlots() {
        const playerSlots = document.querySelectorAll('.player-slot');
        playerSlots.forEach(slot => {
            slot.classList.remove('selectable');
            slot.style.cursor = 'default';
            slot.onclick = null;
            const glow = slot.querySelector('.selection-glow');
            if (glow) glow.remove();
        });
        
        const cancelBtn = document.getElementById('cancel-target-btn');
        if (cancelBtn) cancelBtn.remove();
    }

    // ============ OTHER UI METHODS ============
    showDiscussionUI() {
        this.clearAllEffects();
        
        const lobbyContainer = document.querySelector('.lobby-container');
        if (lobbyContainer) {
            lobbyContainer.style.background = 'rgba(18, 18, 31, 0.8)';
        }
        
        const discussionChat = document.getElementById('discussion-chat');
        if (discussionChat) {
            discussionChat.classList.remove('hidden');
        }
        
        const votingPanel = document.getElementById('voting-panel');
        if (votingPanel) {
            votingPanel.classList.add('hidden');
        }
        
        const actionButtons = document.getElementById('action-buttons');
        if (actionButtons) {
            actionButtons.innerHTML = '';
        }
        
        this.resetPlayerSlots();
    }

    showVotingUI() {
        const discussionChat = document.getElementById('discussion-chat');
        if (discussionChat) {
            discussionChat.classList.add('hidden');
        }
        
        let votingPanel = document.getElementById('voting-panel');
        if (!votingPanel) {
            const lobbyContainer = document.querySelector('.lobby-container');
            if (lobbyContainer) {
                const votingHTML = `
                    <div id="voting-panel" class="voting-panel">
                        <div class="voting-header">
                            <h3>🗳️ VOTE TO ELIMINATE</h3>
                            <p class="voting-instruction">Select a player to vote out of the town</p>
                        </div>
                        <div class="vote-options" id="vote-options"></div>
                        <button id="skip-vote-btn" class="skip-vote-btn">⏭️ Skip Voting</button>
                    </div>
                `;
                lobbyContainer.insertAdjacentHTML('beforeend', votingHTML);
                votingPanel = document.getElementById('voting-panel');
            }
        } else {
            votingPanel.classList.remove('hidden');
        }
        
        this.showVotingOptions(gameState.getAlivePlayers());
        
        const skipBtn = document.getElementById('skip-vote-btn');
        if (skipBtn) {
            const newSkipBtn = skipBtn.cloneNode(true);
            skipBtn.parentNode.replaceChild(newSkipBtn, skipBtn);
            newSkipBtn.addEventListener('click', () => {
                if (window.votingPhase) {
                    window.votingPhase.playerVote(null);
                    audioManager.playSoundEffect('vote_cast');
                }
            });
        }
        
        const actionButtons = document.getElementById('action-buttons');
        if (actionButtons) {
            actionButtons.innerHTML = '';
        }
    }

    showVotingOptions(alivePlayers) {
        const voteOptions = document.getElementById('vote-options');
        if (!voteOptions) return;
        
        voteOptions.innerHTML = '';
        
        alivePlayers.forEach(player => {
            const voteBtn = document.createElement('button');
            voteBtn.className = 'vote-btn';
            voteBtn.id = `vote-${player.id}`;
            
            voteBtn.innerHTML = `
                <span class="vote-btn-avatar">${player.avatar || '👤'}</span>
                <span class="vote-btn-name">${player.name}</span>
            `;
            
            voteBtn.addEventListener('click', () => {
                if (window.votingPhase) {
                    window.votingPhase.playerVote(player.id);
                    audioManager.playSoundEffect('vote_cast');
                    this.highlightSelectedVote(voteBtn);
                }
            });
            
            voteOptions.appendChild(voteBtn);
        });
    }

    highlightSelectedVote(selectedBtn) {
        document.querySelectorAll('.vote-btn').forEach(btn => {
            btn.classList.remove('selected');
        });
        selectedBtn.classList.add('selected');
        
        document.querySelectorAll('.vote-btn').forEach(btn => {
            btn.disabled = true;
        });
        
        const skipBtn = document.getElementById('skip-vote-btn');
        if (skipBtn) skipBtn.disabled = true;
    }

    updateVoteCounts(votes) {
        for (const [playerId, voteData] of Object.entries(votes)) {
            const voteBtn = document.getElementById(`vote-${playerId}`);
            if (voteBtn) {
                let badge = voteBtn.querySelector('.vote-count-badge');
                if (!badge) {
                    badge = document.createElement('span');
                    badge.className = 'vote-count-badge';
                    voteBtn.appendChild(badge);
                }
                badge.textContent = voteData.count;
            }
        }
    }

    markPlayerAsVoted(playerId) {
        const voteBtn = document.getElementById(`vote-${playerId}`);
        if (voteBtn) {
            voteBtn.classList.add('voted');
        }
    }

    updatePlayerStatus(playerId, isAlive) {
        const slot = document.getElementById(`player-${playerId}`);
        if (slot) {
            if (!isAlive) {
                slot.classList.remove('alive');
                slot.classList.add('dead');
                const statusEffect = slot.querySelector('.status-effect') || document.createElement('div');
                statusEffect.className = 'status-effect';
                statusEffect.textContent = '💀';
                if (!slot.querySelector('.status-effect')) {
                    slot.appendChild(statusEffect);
                }
            }
        }
    }

    showActionFeedback(message) {
        const existing = document.querySelector('.action-feedback');
        if (existing) existing.remove();
        
        const feedback = document.createElement('div');
        feedback.className = 'action-feedback';
        feedback.textContent = message;
        feedback.style.cssText = `
            position: fixed;
            top: 10%;
            left: 50%;
            transform: translateX(-50%);
            background: rgba(20, 20, 40, 0.95);
            color: var(--ghost-glow);
            padding: 15px 30px;
            border-radius: 10px;
            z-index: 2500;
            font-family: 'Courier New', monospace;
            font-size: 16px;
            box-shadow: 0 5px 25px rgba(0,0,0,0.6);
            border: 1px solid var(--border-glow);
            animation: fadeIn 0.3s ease;
            text-align: center;
        `;
        
        document.body.appendChild(feedback);
        
        setTimeout(() => {
            feedback.style.animation = 'fadeOut 0.3s ease forwards';
            setTimeout(() => feedback.remove(), 300);
        }, 2500);
    }

    showNightResults(results) {
        const resultOverlay = document.createElement('div');
        resultOverlay.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.75);
            display: flex;
            justify-content: center;
            align-items: center;
            z-index: 2500;
            animation: fadeIn 0.5s ease;
            font-family: 'Courier New', monospace;
        `;
        
        const resultCard = document.createElement('div');
        resultCard.style.cssText = `
            background: rgba(15, 15, 30, 0.95);
            border: 2px solid var(--gold);
            border-radius: 20px;
            padding: 40px;
            max-width: 500px;
            width: 90%;
            text-align: center;
            box-shadow: 0 0 40px rgba(201, 168, 76, 0.3);
        `;
        
        resultCard.innerHTML = `
            <div style="font-size: 60px; margin-bottom: 15px;">🌅</div>
            <h2 style="color: var(--gold); margin-bottom: 20px; font-size: 28px;">Dawn Breaks</h2>
            ${results.map(r => `
                <p style="color: var(--text-light); margin: 15px 0; font-size: 18px; line-height: 1.6;">
                    ${r}
                </p>
            `).join('')}
            <p style="color: var(--text-muted); margin-top: 20px; font-size: 14px;">
                ${gameState.eliminatedTonight.length === 0 ? 
                    'The town breathes a collective sigh of relief...' : 
                    'Fear and paranoia grip the remaining townspeople...'}
            </p>
            <p style="color: var(--text-muted); font-size: 12px; margin-top: 15px;">
                Click anywhere to continue
            </p>
        `;
        
        resultOverlay.appendChild(resultCard);
        document.body.appendChild(resultOverlay);
        
        const dismissHandler = () => {
            resultOverlay.style.animation = 'fadeOut 0.3s ease forwards';
            setTimeout(() => resultOverlay.remove(), 300);
            resultOverlay.removeEventListener('click', dismissHandler);
        };
        
        resultOverlay.addEventListener('click', dismissHandler);
        
        audioManager.playSoundEffect('day_break');
        
        setTimeout(() => {
            if (resultOverlay.parentNode) {
                dismissHandler();
            }
        }, 5000);
    }

    showVoteResult(message, eliminated) {
        const resultDiv = document.createElement('div');
        resultDiv.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: rgba(10, 10, 20, 0.95);
            border: 2px solid ${eliminated ? '#8b2020' : '#c9a84c'};
            padding: 30px 40px;
            border-radius: 15px;
            z-index: 3000;
            font-size: 20px;
            text-align: center;
            animation: fadeIn 0.5s ease;
            font-family: 'Courier New', monospace;
            box-shadow: 0 0 30px ${eliminated ? 'rgba(200, 30, 30, 0.5)' : 'rgba(201, 168, 76, 0.3)'};
            max-width: 500px;
            color: ${eliminated ? '#ff4444' : '#c9a84c'};
        `;
        
        resultDiv.innerHTML = `
            <div style="font-size: 50px; margin-bottom: 15px;">${eliminated ? '💀' : '⚖️'}</div>
            <p style="font-size: 22px;">${message}</p>
        `;
        
        document.body.appendChild(resultDiv);
        
        if (eliminated) {
            audioManager.playSoundEffect('eliminate');
        }
        
        setTimeout(() => {
            resultDiv.style.animation = 'fadeOut 0.3s ease forwards';
            setTimeout(() => resultDiv.remove(), 300);
        }, 3000);
    }

    revealRole(player) {
        const roleData = getRoleData(player.role);
        
        const roleReveal = document.createElement('div');
        roleReveal.style.cssText = `
            position: fixed;
            top: 35%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: rgba(10, 10, 20, 0.95);
            border: 2px solid var(--accent-purple);
            padding: 25px 35px;
            border-radius: 15px;
            z-index: 3000;
            text-align: center;
            animation: fadeIn 0.5s ease;
            font-family: 'Courier New', monospace;
            box-shadow: 0 0 25px rgba(107, 63, 160, 0.5);
        `;
        
        roleReveal.innerHTML = `
            <div style="font-size: 50px; margin-bottom: 10px;">${roleData.icon}</div>
            <h3 style="color: var(--ghost-glow); font-size: 18px; margin-bottom: 5px;">
                ${player.name} was the
            </h3>
            <h2 style="color: ${roleData.team === 'evil' ? '#ff4444' : '#44ff44'}; font-size: 26px;">
                ${roleData.name}
            </h2>
        `;
        
        document.body.appendChild(roleReveal);
        
        setTimeout(() => {
            roleReveal.style.animation = 'fadeOut 0.3s ease forwards';
            setTimeout(() => roleReveal.remove(), 300);
        }, 3000);
    }

    showGameResult() {
        gameState.stopTimer();
        this.clearAllEffects();
        
        const discussionChat = document.getElementById('discussion-chat');
        const votingPanel = document.getElementById('voting-panel');
        const actionButtons = document.getElementById('action-buttons');
        if (discussionChat) discussionChat.classList.add('hidden');
        if (votingPanel) votingPanel.classList.add('hidden');
        if (actionButtons) actionButtons.innerHTML = '';
        
        this.showScreen('result');
        
        const resultTitle = document.getElementById('result-title');
        const resultSubtitle = document.getElementById('result-subtitle');
        const resultDetails = document.getElementById('result-details');
        
        if (resultTitle) {
            if (gameState.winner === 'villagers') {
                resultTitle.textContent = '🎉 TOWN SURVIVES!';
                resultTitle.style.color = '#44ff44';
                if (resultSubtitle) {
                    resultSubtitle.textContent = 'The darkness has been vanquished... for now.';
                }
            } else {
                resultTitle.textContent = '👻 DARKNESS PREVAILS';
                resultTitle.style.color = '#ff4444';
                if (resultSubtitle) {
                    resultSubtitle.textContent = 'The town has fallen into shadow...';
                }
            }
        }
        
        if (resultDetails) {
            let html = '<h3>Role Reveals:</h3>';
            
            gameState.players.forEach(player => {
                const roleData = getRoleData(player.role);
                html += `
                    <div class="role-reveal">
                        <div class="player-info">
                            <span style="font-size: 24px;">${player.avatar || '👤'}</span>
                            <span>${player.name}</span>
                        </div>
                        <div class="player-role">
                            ${roleData.icon} ${roleData.name}
                        </div>
                        <div class="player-status">
                            ${player.isAlive ? '✅' : '💀'}
                        </div>
                    </div>
                `;
            });
            
            resultDetails.innerHTML = html;
        }
        
        audioManager.playTrack(gameState.winner === 'villagers' ? 'victory' : 'defeat');
    }

    createActionObject(actionType, targetId) {
        const actionMap = {
            kill: { action: 'kill', target: targetId },
            infect: { action: 'infect', target: targetId },
            investigate: { action: 'investigate', target: targetId },
            shield: { action: 'bless', target: targetId, blessType: 'shield' },
            extraLife: { action: 'bless', target: targetId, blessType: 'extraLife' },
            protect: { action: 'protect', target: targetId },
            promote: { action: 'promote', target: targetId }
        };
        return actionMap[actionType] || null;
    }

    showTimerBar(duration) {
        const existingBar = document.querySelector('.timer-bar');
        if (existingBar) existingBar.remove();
        
        const lobbyContainer = document.querySelector('.lobby-container');
        if (!lobbyContainer) return;
        
        const timerBarHTML = `
            <div class="timer-bar">
                <div class="timer-bar-fill" style="width: 100%;"></div>
            </div>
        `;
        
        const header = lobbyContainer.querySelector('.lobby-header');
        if (header && header.nextSibling) {
            header.insertAdjacentHTML('afterend', timerBarHTML);
        }
    }

    updateTimerBar(timeRemaining) {
        const timerBarFill = document.querySelector('.timer-bar-fill');
        if (timerBarFill) {
            const maxTime = gameState.getPhaseTime();
            const percentage = (timeRemaining / maxTime) * 100;
            timerBarFill.style.width = `${Math.max(0, percentage)}%`;
            
            if (timeRemaining <= 10) {
                timerBarFill.classList.add('urgent');
            } else {
                timerBarFill.classList.remove('urgent');
            }
        }
    }
}

// Inject animation keyframes on load
const uiManager = new UIManager();
document.addEventListener('DOMContentLoaded', () => {
    uiManager.injectAnimationKeyframes();
});