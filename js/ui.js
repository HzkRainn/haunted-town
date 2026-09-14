// ============ ENHANCED UI - AVATAR FIX, SELECTION GLOW & COMPLETE ============

class UIManager {
    constructor() {
        this.screens = {};
        this.activeEffects = [];
        
        // Remote avatar URLs - FIXED DiceBear 9.x (12 options)
        this.avatarUrls = {
            '🧑': 'https://api.dicebear.com/9.x/avataaars/svg?seed=male1&backgroundColor=b6e3f4',
            '👩': 'https://api.dicebear.com/9.x/avataaars/svg?seed=female1&backgroundColor=d1d4f9',
            '🧔': 'https://api.dicebear.com/9.x/avataaars/svg?seed=male2&backgroundColor=c0aede',
            '👱': 'https://api.dicebear.com/9.x/avataaars/svg?seed=female2&backgroundColor=ffd5dc',
            '👴': 'https://api.dicebear.com/9.x/avataaars/svg?seed=elder1&backgroundColor=ffdfbf',
            '👵': 'https://api.dicebear.com/9.x/avataaars/svg?seed=elder2&backgroundColor=e8e1d5',
            '🧙': 'https://api.dicebear.com/9.x/avataaars/svg?seed=wizard&backgroundColor=d4c5f9',
            '🧛': 'https://api.dicebear.com/9.x/avataaars/svg?seed=vampire&backgroundColor=c0a0a0',
            '🧝': 'https://api.dicebear.com/9.x/avataaars/svg?seed=elf&backgroundColor=c0d4a0',
            '🧟': 'https://api.dicebear.com/9.x/avataaars/svg?seed=zombie&backgroundColor=a0c0a0',
            '👮': 'https://api.dicebear.com/9.x/avataaars/svg?seed=officer&backgroundColor=a0a0d4',
            '👷': 'https://api.dicebear.com/9.x/avataaars/svg?seed=worker&backgroundColor=d4a040'
        };
        
        this.aiAvatarUrls = [
            'https://api.dicebear.com/9.x/avataaars/svg?seed=ai1&backgroundColor=b6e3f4',
            'https://api.dicebear.com/9.x/avataaars/svg?seed=ai2&backgroundColor=d1d4f9',
            'https://api.dicebear.com/9.x/avataaars/svg?seed=ai3&backgroundColor=c0aede',
            'https://api.dicebear.com/9.x/avataaars/svg?seed=ai4&backgroundColor=ffd5dc',
            'https://api.dicebear.com/9.x/avataaars/svg?seed=ai5&backgroundColor=ffdfbf',
            'https://api.dicebear.com/9.x/avataaars/svg?seed=ai6&backgroundColor=c0aede',
            'https://api.dicebear.com/9.x/avataaars/svg?seed=ai7&backgroundColor=b6e3f4',
            'https://api.dicebear.com/9.x/avataaars/svg?seed=ai8&backgroundColor=ffd5dc',
            'https://api.dicebear.com/9.x/avataaars/svg?seed=ai9&backgroundColor=e8e1d5',
            'https://api.dicebear.com/9.x/avataaars/svg?seed=ai10&backgroundColor=d1d4f9'
        ];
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

    // ============ PROFILE ============
    updateAvatarPreview(avatar) {
        const preview = document.querySelector('.avatar-circle');
        if (preview) {
            const avatarUrl = this.avatarUrls[avatar];
            if (avatarUrl) {
                preview.innerHTML = `<img src="${avatarUrl}" alt="Avatar" style="width:100%;height:100%;border-radius:20px;object-fit:cover;">`;
            } else {
                preview.textContent = avatar;
            }
        }
    }

    selectAvatar(avatarBtn) {
        document.querySelectorAll('.avatar-btn').forEach(btn => btn.classList.remove('selected'));
        avatarBtn.classList.add('selected');
    }

    getPlayerName() {
        const nameInput = document.getElementById('player-name');
        return nameInput ? nameInput.value.trim() : '';
    }

    // ============ AVATAR URL ============
    getAvatarUrl(player) {
        if (!player) return null;
        
        // AI player with avatarIndex
        if (player.isAI && player.avatarIndex !== undefined) {
            return this.aiAvatarUrls[player.avatarIndex] || this.aiAvatarUrls[0];
        }
        
        // Player with mapped avatar
        if (player.avatar && this.avatarUrls[player.avatar]) {
            return this.avatarUrls[player.avatar];
        }
        
        // Generate from name
        return `https://api.dicebear.com/9.x/avataaars/svg?seed=${encodeURIComponent(player.name || 'default')}&backgroundColor=b6e3f4`;
    }

    // ============ LOBBY PLAYERS - AVATAR IMAGES ONLY ============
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
            
            if (player.isProtected) playerSlot.classList.add('protected');
            
            // Use avatar image - NEVER show role image
            const avatarUrl = this.getAvatarUrl(player);
            
            const avatarHtml = avatarUrl 
                ? `<img src="${avatarUrl}" alt="${player.name}" class="player-avatar-img" 
                    onerror="this.parentElement.innerHTML='<span style=font-size:55px;>${player.avatar || '👤'}</span>'">`
                : `<span style="font-size:55px;">${player.avatar || '👤'}</span>`;
            
            playerSlot.innerHTML = `
                <div class="player-avatar">${avatarHtml}</div>
                <div class="player-name">${player.name}</div>
                ${!player.isAlive ? '<div class="status-effect">💀</div>' : ''}
                ${player.isProtected ? '<div class="status-effect">🛡️</div>' : ''}
                ${player.extraLife ? '<div class="status-effect">💖</div>' : ''}
                ${player.hasVoted ? '<div class="vote-count">✓</div>' : ''}
            `;
            
            lobbyContainer.appendChild(playerSlot);
        });
    }

    updatePhaseIndicator(phase) {
        const indicator = document.getElementById('phase-indicator');
        if (indicator) {
            if (langManager.currentLanguage === 'id') {
                const phaseMap = {
                    'NIGHT 🌙': 'MALAM 🌙',
                    'DISCUSSION 💬': 'DISKUSI 💬',
                    'VOTING 🗳️': 'VOTING 🗳️'
                };
                indicator.textContent = phaseMap[phase] || phase;
            } else {
                indicator.textContent = phase;
            }
        }
    }

    updateRound(round) {
        const roundElement = document.getElementById('round-number');
        const roundLabel = document.querySelector('.round-label');
        if (roundElement) roundElement.textContent = round;
        if (roundLabel) roundLabel.textContent = langManager.get('lobby_round');
    }

    updateTimer(timeRemaining) {
        const display = document.getElementById('timer-display');
        const timerLabel = document.querySelector('.timer-label');
        if (display) {
            display.textContent = timeRemaining;
            display.classList.remove('urgent');
        }
        if (timerLabel) timerLabel.textContent = langManager.get('lobby_time');
    }

    showUrgentTimer() {
        const timerDisplay = document.getElementById('timer-display');
        if (timerDisplay) timerDisplay.classList.add('urgent');
        const timerBar = document.querySelector('.timer-bar-fill');
        if (timerBar) timerBar.classList.add('urgent');
    }

    updatePlayerRoleInfo() {
        const roleIcon = document.getElementById('player-role-icon');
        const roleName = document.getElementById('player-role-name');
        const roleAbility = document.getElementById('player-role-ability');
        const roleLabel = document.querySelector('.role-label');
        
        if (roleLabel) roleLabel.textContent = langManager.get('lobby_your_role');
        
        if (roleIcon && gameState.player.role) {
            const roleData = ROLES[gameState.player.role];
            if (roleData.iconUrl) {
                roleIcon.innerHTML = `<img src="${roleData.iconUrl}" alt="" style="width:40px;height:40px;object-fit:contain;">`;
            } else {
                roleIcon.textContent = roleData.icon;
            }
        }
        
        if (roleName && gameState.player.role) {
            roleName.textContent = langManager.getRoleName(gameState.player.role);
        }
        
        if (roleAbility) {
            if (gameState.currentPhase === 'night') {
                this.updateNightAbilityText(roleAbility);
            } else {
                roleAbility.textContent = langManager.getRoleAbilityDetail(gameState.player.role);
            }
        }
    }

    updateNightAbilityText(roleAbility) {
        const isId = langManager.currentLanguage === 'id';
        const role = gameState.player.role;
        const playerId = gameState.player.id;
        
        if (!gameState.player.isAlive) {
            roleAbility.textContent = isId ? 'Kamu sudah mati.' : 'You are dead.';
            return;
        }
        
        switch(role) {
            case 'ghost':
                if (gameState.canGhostAct(playerId)) {
                    roleAbility.textContent = isId ? 'Pilih pemain untuk dihantui malam ini' : 'Choose a player to haunt tonight';
                } else {
                    const cd = gameState.skillCooldownRemaining[playerId] || 0;
                    roleAbility.textContent = (isId ? `Cooldown: ${cd} ronde` : `Cooldown: ${cd} round(s)`) + (gameState.skillUsageThisRound[playerId] ? (isId ? ' (sudah digunakan)' : ' (already used)') : '');
                }
                break;
            case 'spectre':
                if (gameState.canSpectreAct()) {
                    roleAbility.textContent = isId ? 'Pilih pemain untuk dihantui' : 'Choose a player to haunt';
                } else {
                    roleAbility.textContent = isId ? `Cooldown: ${gameState.spectreCooldownRemaining} ronde` : `Cooldown: ${gameState.spectreCooldownRemaining} round(s)`;
                }
                break;
            case 'foreseer':
                const parts = [];
                if (gameState.canForeseerInvestigate(playerId)) {
                    parts.push(isId ? 'Selidiki (cooldown 1 ronde)' : 'Investigate (1 round cooldown)');
                } else {
                    const cd = gameState.skillCooldownRemaining[playerId] || 0;
                    parts.push(isId ? `Investigasi cooldown: ${cd} ronde` : `Investigation cooldown: ${cd} round(s)`);
                }
                if (gameState.canForeseerInstantPredict(playerId)) {
                    parts.push(isId ? '| Instant Predict TERSEDIA (1x)' : '| Instant Predict AVAILABLE (1x)');
                }
                roleAbility.textContent = parts.join(' ');
                break;
            case 'guardian_angel':
                const gaParts = [];
                if (gameState.canGuardianAngelShield()) {
                    gaParts.push(isId ? 'Perisai tersedia' : 'Shield available');
                } else {
                    gaParts.push(isId ? `Perisai CD: ${gameState.guardianAngelShieldCooldown}` : `Shield CD: ${gameState.guardianAngelShieldCooldown}`);
                }
                if (gameState.canGuardianAngelExtraLife()) {
                    gaParts.push(isId ? '| Nyawa Tambahan tersedia' : '| Extra Life available');
                } else {
                    gaParts.push(isId ? `| Nyawa CD: ${gameState.guardianAngelExtraLifeCooldown}` : `| Life CD: ${gameState.guardianAngelExtraLifeCooldown}`);
                }
                roleAbility.textContent = gaParts.join(' ');
                break;
            case 'protector':
                if (gameState.canProtectorAct(playerId)) {
                    roleAbility.textContent = isId ? 'Pilih pemain untuk dilindungi' : 'Choose a player to protect';
                } else {
                    const cd = gameState.skillCooldownRemaining[playerId] || 0;
                    roleAbility.textContent = isId ? `Cooldown: ${cd} ronde` : `Cooldown: ${cd} round(s)`;
                }
                break;
            case 'village_chief':
                if (gameState.canVillageChiefPromote()) {
                    roleAbility.textContent = isId ? 
                        `Pilih penduduk untuk dipromosikan (${gameState.villageChiefPromotionsUsed}/${gameState.villageChiefMaxPromotions})` : 
                        `Choose a villager to promote (${gameState.villageChiefPromotionsUsed}/${gameState.villageChiefMaxPromotions})`;
                } else {
                    roleAbility.textContent = isId ? 'Promosi sudah mencapai batas maksimum' : 'Maximum promotions reached';
                }
                break;
            case 'villager':
                roleAbility.textContent = isId ? 'Tidur nyenyak dan tunggu pagi' : 'Sleep peacefully and wait for morning';
                break;
        }
    }

    // ============ NIGHT PHASE UI ============
    showNightPhaseUI() {
        this.clearAllEffects();
        
        const nightOverlay = document.createElement('div');
        nightOverlay.className = 'night-overlay';
        nightOverlay.id = 'night-overlay';
        nightOverlay.style.opacity = '0.6';
        document.body.appendChild(nightOverlay);
        
        const moonGlow = document.createElement('div');
        moonGlow.id = 'moon-glow';
        moonGlow.style.cssText = `
            position: fixed; top: 35px; right: 50px; width: 100px; height: 100px;
            background: radial-gradient(circle, rgba(200, 200, 255, 0.2) 0%, transparent 70%);
            border-radius: 50%; pointer-events: none; z-index: 998;
        `;
        document.body.appendChild(moonGlow);
        
        this.createFogParticles();
        
        const discussionChat = document.getElementById('discussion-chat');
        const votingPanel = document.getElementById('voting-panel');
        if (discussionChat) discussionChat.classList.add('hidden');
        if (votingPanel) votingPanel.classList.add('hidden');
        
        this.showNightActionButtons();
        this.updateRound(gameState.round);
        this.updatePlayerRoleInfo();
        this.resetPlayerSlots();
    }

    createFogParticles() {
        const container = document.createElement('div');
        container.className = 'fog-particles';
        container.id = 'fog-particles';
        container.style.cssText = `
            position: fixed; top: 0; left: 0; width: 100%; height: 100%;
            pointer-events: none; z-index: 997;
        `;
        
        for (let i = 0; i < 20; i++) {
            const particle = document.createElement('div');
            particle.style.cssText = `
                position: absolute; background: rgba(180, 190, 210, 0.08); border-radius: 50%;
                width: ${Math.random() * 150 + 50}px; height: ${Math.random() * 40 + 20}px;
                left: ${Math.random() * 100}%; top: ${Math.random() * 100}%;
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
        
        const isId = langManager.currentLanguage === 'id';
        
        // Dead player message
        if (!gameState.player.isAlive && role !== 'spectre' && role !== 'guardian_angel') {
            actionButtons.innerHTML = `
                <div class="night-waiting-message">
                    <p>💀 ${isId ? 'Kamu sudah mati.' : 'You are dead.'}</p>
                    <p style="font-size: 14px; color: var(--text-muted);">${isId ? 'Hanya bisa mengamati.' : 'You can only observe.'}</p>
                </div>
            `;
            return;
        }
        
        if (role === 'villager') {
            actionButtons.innerHTML = `
                <div class="night-waiting-message">
                    <p>${isId ? '🌙 Malam tiba di kota...' : '🌙 Night falls over the town...'}</p>
                    <p style="font-size: 14px; color: var(--text-muted);">${isId ? 'Kamu tidak memiliki aksi malam. Tunggu fajar.' : 'You have no night actions. Wait for dawn.'}</p>
                </div>
            `;
            return;
        }
        
        const buttonConfigs = this.getButtonConfigsForRole(role, isId);
        
        buttonConfigs.forEach(config => {
            const button = document.createElement('button');
            button.className = 'action-btn';
            button.innerHTML = config.text;
            if (config.onClick) {
                button.addEventListener('click', config.onClick);
            } else {
                button.disabled = true;
                button.style.opacity = '0.5';
                button.style.cursor = 'not-allowed';
            }
            actionButtons.appendChild(button);
        });
        
        if (actionButtons.children.length === 0) {
            actionButtons.innerHTML = `
                <p style="color: var(--text-muted); text-align: center; width: 100%;">
                    ${isId ? 'Tidak ada aksi tersedia' : 'No actions available'}
                </p>
            `;
        }
    }

    getButtonConfigsForRole(role, isId) {
        const configs = [];
        const playerId = gameState.player.id;
        
        switch(role) {
            case 'ghost':
                const canGhost = gameState.canGhostAct(playerId);
                configs.push({
                    visible: true,
                    text: isId ? '👻 <span>Hantui Pemain</span>' : '👻 <span>Haunt a Player</span>',
                    onClick: canGhost ? () => this.selectTargetForAction('kill') : null
                });
                if (!canGhost) {
                    const cd = gameState.skillCooldownRemaining[playerId] || 0;
                    configs.push({
                        visible: true,
                        text: isId ? `⏳ Cooldown: ${cd} ronde` : `⏳ Cooldown: ${cd} round(s)`,
                        onClick: null
                    });
                }
                break;
                
            case 'spectre':
                const canSpectre = gameState.canSpectreAct();
                configs.push({
                    visible: true,
                    text: isId ? '💀 <span>Hantui Pemain</span>' : '💀 <span>Haunt a Player</span>',
                    onClick: canSpectre ? () => this.selectTargetForAction('haunt') : null
                });
                if (!canSpectre) {
                    configs.push({
                        visible: true,
                        text: isId ? `⏳ Cooldown: ${gameState.spectreCooldownRemaining} ronde` : `⏳ Cooldown: ${gameState.spectreCooldownRemaining} round(s)`,
                        onClick: null
                    });
                }
                break;
                
            case 'foreseer':
                const canInv = gameState.canForeseerInvestigate(playerId);
                const canInstant = gameState.canForeseerInstantPredict(playerId);
                configs.push({
                    visible: true,
                    text: isId ? '🔮 <span>Selidiki</span>' : '🔮 <span>Investigate</span>',
                    onClick: canInv ? () => this.selectTargetForAction('investigate') : null
                });
                if (canInstant) {
                    configs.push({
                        visible: true,
                        text: isId ? '👁️ <span>Instant Predict (100% Akurat)</span>' : '👁️ <span>Instant Predict (100% Accurate)</span>',
                        onClick: () => this.selectTargetForAction('instant_predict')
                    });
                }
                if (!canInv && !canInstant) {
                    const cd = gameState.skillCooldownRemaining[playerId] || 0;
                    configs.push({
                        visible: true,
                        text: isId ? `⏳ Cooldown: ${cd} ronde` : `⏳ Cooldown: ${cd} round(s)`,
                        onClick: null
                    });
                }
                break;
                
            case 'guardian_angel':
                const canSh = gameState.canGuardianAngelShield();
                const canEx = gameState.canGuardianAngelExtraLife();
                configs.push({
                    visible: true,
                    text: isId ? '🛡️ <span>Beri Perisai</span>' : '🛡️ <span>Grant Shield</span>',
                    onClick: canSh ? () => this.selectTargetForAction('shield') : null
                });
                configs.push({
                    visible: true,
                    text: isId ? '💖 <span>Nyawa Tambahan</span>' : '💖 <span>Extra Life</span>',
                    onClick: canEx ? () => this.selectTargetForAction('extraLife') : null
                });
                if (!canSh && !canEx) {
                    configs.push({
                        visible: true,
                        text: isId ? '⏳ Semua kemampuan cooldown' : '⏳ All abilities on cooldown',
                        onClick: null
                    });
                }
                break;
                
            case 'protector':
                const canProt = gameState.canProtectorAct(playerId);
                configs.push({
                    visible: true,
                    text: isId ? '🛡️ <span>Lindungi Pemain</span>' : '🛡️ <span>Protect a Player</span>',
                    onClick: canProt ? () => this.selectTargetForAction('protect') : null
                });
                if (!canProt) {
                    const cd = gameState.skillCooldownRemaining[playerId] || 0;
                    configs.push({
                        visible: true,
                        text: isId ? `⏳ Cooldown: ${cd} ronde` : `⏳ Cooldown: ${cd} round(s)`,
                        onClick: null
                    });
                }
                break;
                
            case 'village_chief':
                const canProm = gameState.canVillageChiefPromote();
                configs.push({
                    visible: true,
                    text: isId ? '👑 <span>Promosikan Penduduk</span>' : '👑 <span>Promote a Villager</span>',
                    onClick: canProm ? () => this.selectTargetForAction('promote') : null
                });
                if (!canProm) {
                    configs.push({
                        visible: true,
                        text: isId ? '⏳ Promosi sudah mencapai batas' : '⏳ Maximum promotions reached',
                        onClick: null
                    });
                }
                break;
        }
        
        return configs;
    }

    // ============ TARGET SELECTION - FIXED GLOW ============
    selectTargetForAction(actionType) {
        const playerSlots = document.querySelectorAll('.player-slot.alive');
        const humanPlayer = gameState.player;
        const isId = langManager.currentLanguage === 'id';
        
        // Map 'haunt' to 'kill' for spectre
        const mappedType = actionType === 'haunt' ? 'kill' : actionType;
        
        playerSlots.forEach(slot => {
            const playerId = slot.id.replace('player-', '');
            const player = gameState.getPlayerById(playerId);
            
            let isValidTarget = player && player.isAlive && player.id !== humanPlayer.id;
            
            if (actionType === 'promote' && player && player.role !== 'villager') {
                isValidTarget = false;
            }
            
            if (isValidTarget) {
                slot.classList.add('selectable');
                slot.style.cursor = 'pointer';
                slot.style.position = 'relative';
                
                // PROPORTIONAL GLOW
                const glow = document.createElement('div');
                glow.className = 'selection-glow';
                glow.style.cssText = `
                    position: absolute;
                    top: 2px;
                    left: 2px;
                    right: 2px;
                    bottom: 2px;
                    border: 2px solid rgba(201, 168, 76, 0.6);
                    border-radius: 12px;
                    pointer-events: none;
                    animation: selectionPulse 2s infinite;
                    box-shadow: 0 0 8px rgba(201, 168, 76, 0.2);
                `;
                slot.appendChild(glow);
                
                slot.onclick = async () => {
                    const action = this.createActionObject(mappedType, playerId);
                    if (action && window.nightPhase) {
                        await this.triggerSkillEffect(mappedType, player);
                        
                        window.nightPhase.submitNightAction(gameState.player.id, action);
                        audioManager.playSkillSound(mappedType === 'instant_predict' ? 'foreseer_instant' : this.getSkillSoundName(mappedType));
                        this.resetPlayerSlots();
                        
                        const actionButtons = document.getElementById('action-buttons');
                        if (actionButtons) {
                            actionButtons.innerHTML = `
                                <p style="color: var(--success-green); text-align: center; width: 100%;">
                                    ${isId ? '✓ Aksi dikirim. Menunggu fajar...' : '✓ Action submitted. Waiting for dawn...'}
                                </p>
                            `;
                        }
                    }
                };
            }
        });
        
        const actionButtons = document.getElementById('action-buttons');
        if (actionButtons && !document.getElementById('cancel-target-btn')) {
            const cancelBtn = document.createElement('button');
            cancelBtn.className = 'action-btn cancel-btn';
            cancelBtn.id = 'cancel-target-btn';
            cancelBtn.textContent = isId ? '✕ Batal' : '✕ Cancel';
            cancelBtn.addEventListener('click', () => {
                this.resetPlayerSlots();
                this.showNightActionButtons();
            });
            actionButtons.appendChild(cancelBtn);
        }
    }

    createActionObject(actionType, targetId) {
        const actionMap = {
            kill: { action: 'kill', target: targetId },
            infect: { action: 'kill', target: targetId }, // Spectre now uses kill (haunt)
            investigate: { action: 'investigate', target: targetId },
            instant_predict: { action: 'instant_predict', target: targetId },
            shield: { action: 'bless', target: targetId, blessType: 'shield' },
            extraLife: { action: 'bless', target: targetId, blessType: 'extraLife' },
            protect: { action: 'protect', target: targetId },
            promote: { action: 'promote', target: targetId }
        };
        return actionMap[actionType] || null;
    }

    getSkillSoundName(actionType) {
        const soundMap = {
            kill: 'ghost_haunt',
            haunt: 'spectre_infect',
            investigate: 'foreseer_vision',
            instant_predict: 'foreseer_instant',
            shield: 'guardian_shield',
            extraLife: 'guardian_extralife',
            protect: 'protector_defend',
            promote: 'chief_promote'
        };
        return soundMap[actionType] || null;
    }

    // ============ CINEMATIC SKILL EFFECTS ============
    async triggerSkillEffect(actionType, target) {
        const effects = {
            kill: () => this.showGhostHauntEffect(target),
            investigate: () => this.showForeseerVisionEffect(target),
            instant_predict: () => this.showInstantPredictEffect(target),
            shield: () => this.showGuardianShieldEffect(target),
            extraLife: () => this.showGuardianExtraLifeEffect(target),
            protect: () => this.showProtectorEffect(target),
            promote: () => this.showCinematicPromoteEffect(target)
        };
        
        if (effects[actionType]) {
            await effects[actionType]();
        }
    }

    // GHOST/SPECTRE HAUNT EFFECT - Using role icon image, not emoji
    async showGhostHauntEffect(target) {
        return new Promise((resolve) => {
            const redOverlay = document.createElement('div');
            redOverlay.style.cssText = `
                position: fixed; top: 0; left: 0; width: 100%; height: 100%;
                background: rgba(139, 0, 0, 0.3); pointer-events: none; z-index: 2000;
                animation: fadeIn 0.2s ease;
            `;
            document.body.appendChild(redOverlay);
            
            for (let i = 0; i < 3; i++) {
                const claw = document.createElement('div');
                claw.style.cssText = `
                    position: fixed; top: ${20 + Math.random() * 40}%; left: ${10 + Math.random() * 50}%;
                    width: ${60 + Math.random() * 40}px; height: ${80 + Math.random() * 100}px;
                    background: linear-gradient(${Math.random() * 45}deg, 
                        rgba(200, 30, 30, 0.6) 0%, rgba(200, 30, 30, 0.2) 50%, transparent 100%);
                    border-radius: 3px; pointer-events: none; z-index: 2001;
                    transform: rotate(${-30 + Math.random() * 60}deg);
                    animation: clawSlash 0.8s ease-out forwards;
                    animation-delay: ${i * 0.15}s;
                `;
                document.body.appendChild(claw);
                setTimeout(() => claw.remove(), 1000 + i * 150);
            }
            
            document.body.style.animation = 'shake 0.5s ease-out';
            
            // Use GHOST ROLE ICON IMAGE - not emoji
            const ghostIcon = document.createElement('img');
            ghostIcon.src = ROLES.ghost.iconUrl || '';
            ghostIcon.alt = 'Ghost';
            ghostIcon.style.cssText = `
                position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%);
                width: 150px; height: 150px; object-fit: contain;
                pointer-events: none; z-index: 2002;
                animation: ghostPulse 1s ease-out forwards; opacity: 0.8;
                filter: drop-shadow(0 0 20px rgba(200, 30, 30, 0.8));
            `;
            ghostIcon.onerror = function() {
                this.remove();
                const fallback = document.createElement('div');
                fallback.textContent = '👻';
                fallback.style.cssText = `
                    position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%);
                    font-size: 150px; pointer-events: none; z-index: 2002;
                    animation: ghostFloat 1s ease-out forwards; opacity: 0.8;
                `;
                document.body.appendChild(fallback);
                setTimeout(() => fallback.remove(), 1500);
            };
            document.body.appendChild(ghostIcon);
            
            setTimeout(() => {
                redOverlay.remove();
                ghostIcon.remove();
                document.body.style.animation = '';
                resolve();
            }, 1500);
        });
    }

    async showSpectreInfectEffect(target) {
        return this.showGhostHauntEffect(target);
    }

    async showForeseerVisionEffect(target) {
        return new Promise((resolve) => {
            const overlay = document.createElement('div');
            overlay.style.cssText = `
                position: fixed; top: 0; left: 0; width: 100%; height: 100%;
                background: radial-gradient(ellipse at center, rgba(100, 50, 150, 0.2) 0%, rgba(0, 0, 0, 0.6) 100%);
                pointer-events: none; z-index: 1999;
                animation: visionReveal 1.5s ease-out forwards;
            `;
            
            const eye = document.createElement('div');
            eye.style.cssText = `
                position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%);
                font-size: 100px; pointer-events: none; z-index: 2000;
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

    async showInstantPredictEffect(target) {
        return new Promise((resolve) => {
            const flash = document.createElement('div');
            flash.style.cssText = `
                position: fixed; top: 0; left: 0; width: 100%; height: 100%;
                background: rgba(255, 255, 255, 0.4); pointer-events: none; z-index: 2000;
                animation: fadeIn 0.1s ease;
            `;
            document.body.appendChild(flash);
            
            const reveal = document.createElement('div');
            reveal.style.cssText = `
                position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%);
                background: rgba(10, 10, 30, 0.95); border: 2px solid #c9a84c;
                padding: 30px; border-radius: 15px; z-index: 2001;
                text-align: center; font-family: 'Courier New', monospace;
                animation: fadeIn 0.3s ease;
            `;
            
            const roleData = ROLES[target.role];
            reveal.innerHTML = `
                <div style="font-size: 60px; margin-bottom: 10px;">${roleData.icon}</div>
                <h3 style="color: #c9a84c;">${target.name}</h3>
                <h2 style="color: ${roleData.team === 'evil' ? '#ff4444' : '#44ff44'}; font-size: 24px;">
                    ${langManager.getRoleName(target.role)}
                </h2>
                <p style="color: #888; font-size: 12px; margin-top: 10px;">
                    ${langManager.currentLanguage === 'id' ? 'Prediksi instan - 100% akurat' : 'Instant Predict - 100% accurate'}
                </p>
            `;
            
            document.body.appendChild(reveal);
            
            setTimeout(() => {
                flash.style.animation = 'fadeOut 0.3s ease forwards';
                reveal.style.animation = 'fadeOut 0.3s ease forwards';
                setTimeout(() => {
                    flash.remove();
                    reveal.remove();
                    resolve();
                }, 300);
            }, 2500);
        });
    }

    async showGuardianShieldEffect(target) {
        return new Promise((resolve) => {
            const shield = document.createElement('div');
            shield.style.cssText = `
                position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%);
                width: 300px; height: 300px;
                border: 4px solid rgba(100, 150, 255, 0.6);
                border-radius: 50%;
                pointer-events: none; z-index: 2000;
                box-shadow: 0 0 30px rgba(100, 150, 255, 0.4), inset 0 0 30px rgba(100, 150, 255, 0.2);
                animation: shieldAppear 1s ease-out forwards;
            `;
            document.body.appendChild(shield);
            setTimeout(() => { shield.remove(); resolve(); }, 1000);
        });
    }

    async showGuardianExtraLifeEffect(target) {
        return new Promise((resolve) => {
            const glow = document.createElement('div');
            glow.style.cssText = `
                position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%);
                width: 250px; height: 250px;
                background: radial-gradient(circle, rgba(255, 200, 100, 0.3) 0%, transparent 70%);
                border-radius: 50%; pointer-events: none; z-index: 2000;
                animation: extraLifeGlow 1.5s ease-out forwards;
            `;
            const heart = document.createElement('div');
            heart.style.cssText = `
                position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%);
                font-size: 80px; pointer-events: none; z-index: 2001;
                animation: heartFloat 1.5s ease-out forwards;
            `;
            heart.textContent = '💖';
            document.body.appendChild(glow);
            document.body.appendChild(heart);
            setTimeout(() => { glow.remove(); heart.remove(); resolve(); }, 1500);
        });
    }

    async showProtectorEffect(target) {
        return new Promise((resolve) => {
            const shield = document.createElement('div');
            shield.style.cssText = `
                position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%);
                width: 280px; height: 280px;
                border: 5px solid rgba(80, 130, 200, 0.5);
                border-radius: 20px;
                pointer-events: none; z-index: 2000;
                box-shadow: 0 0 40px rgba(80, 130, 200, 0.3);
                animation: shieldBlock 1s ease-out forwards;
            `;
            document.body.appendChild(shield);
            setTimeout(() => { shield.remove(); resolve(); }, 1000);
        });
    }

    async showCinematicPromoteEffect(target) {
        return new Promise((resolve) => {
            const glow = document.createElement('div');
            glow.style.cssText = `
                position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%);
                width: 300px; height: 300px;
                background: radial-gradient(circle, rgba(255, 215, 0, 0.4) 0%, transparent 70%);
                border-radius: 50%; pointer-events: none; z-index: 2000;
                animation: promoteGlow 1.5s ease-out forwards;
            `;
            const crown = document.createElement('div');
            crown.style.cssText = `
                position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%);
                font-size: 80px; pointer-events: none; z-index: 2001;
                animation: crownDrop 1.5s ease-out forwards;
            `;
            crown.textContent = '👑';
            document.body.appendChild(glow);
            document.body.appendChild(crown);
            setTimeout(() => { glow.remove(); crown.remove(); resolve(); }, 1500);
        });
    }

    // ============ PROPHET VISION ============
    async showProphetVision(target, isEvil) {
        return new Promise((resolve) => {
            const isId = langManager.currentLanguage === 'id';
            const overlay = document.createElement('div');
            overlay.className = 'prophet-vision-effect';
            overlay.style.opacity = '0.7';
            document.body.appendChild(overlay);
            
            const visionResult = document.createElement('div');
            visionResult.style.cssText = `
                position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%);
                background: rgba(10, 10, 20, 0.95);
                border: 2px solid ${isEvil ? '#8b2020' : '#1a5c2a'};
                padding: 30px 40px; border-radius: 20px; z-index: 3000;
                text-align: center; animation: fadeIn 0.5s ease;
                font-family: 'Courier New', monospace;
                box-shadow: 0 0 40px ${isEvil ? 'rgba(200, 30, 30, 0.5)' : 'rgba(30, 200, 100, 0.5)'};
            `;
            
            visionResult.innerHTML = `
                <div style="font-size: 70px; margin-bottom: 15px;">🔮</div>
                <h3 style="color: ${isEvil ? '#ff4444' : '#44ff44'}; font-size: 22px; margin-bottom: 8px;">
                    ${target.name}
                </h3>
                <p style="font-size: 18px; color: ${isEvil ? '#ff4444' : '#44ff44'}; font-weight: bold;">
                    ${isEvil ? (isId ? 'KEGELAPAN TERDETEKSI' : 'DARKNESS DETECTED') : (isId ? 'TAMPAK TIDAK BERSALAH' : 'APPEARS INNOCENT')}
                </p>
                <p style="color: #888; margin-top: 12px; font-size: 13px; font-style: italic;">
                    ${isId ? 'Penglihatan bisa menipu...' : 'Visions can be deceiving...'}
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

    // ============ DISCUSSION UI ============
    showDiscussionUI() {
        this.clearAllEffects();
        
        const lobbyContainer = document.querySelector('.lobby-container');
        if (lobbyContainer) lobbyContainer.style.background = 'rgba(18, 18, 31, 0.8)';
        
        const discussionChat = document.getElementById('discussion-chat');
        if (discussionChat) {
            discussionChat.classList.remove('hidden');
            const chatTitle = discussionChat.querySelector('.chat-title');
            const chatHint = discussionChat.querySelector('.chat-hint');
            if (chatTitle) chatTitle.textContent = '💬 ' + langManager.get('lobby_chat_title');
            if (chatHint) chatHint.textContent = langManager.get('lobby_chat_hint');
        }
        
        const votingPanel = document.getElementById('voting-panel');
        if (votingPanel) votingPanel.classList.add('hidden');
        
        const actionButtons = document.getElementById('action-buttons');
        if (actionButtons) actionButtons.innerHTML = '';
        
        const chatInput = document.getElementById('chat-input');
        if (chatInput) chatInput.placeholder = langManager.get('lobby_chat_placeholder');
        
        const sendBtn = document.getElementById('send-message');
        if (sendBtn) sendBtn.textContent = langManager.get('lobby_send');
        
        this.resetPlayerSlots();
    }

    // ============ VOTING UI ============
    showVotingUI() {
        const discussionChat = document.getElementById('discussion-chat');
        if (discussionChat) discussionChat.classList.add('hidden');
        
        const isId = langManager.currentLanguage === 'id';
        
        let votingPanel = document.getElementById('voting-panel');
        if (votingPanel) votingPanel.remove();
        
        const lobbyContainer = document.querySelector('.lobby-container');
        if (lobbyContainer) {
            const votingHTML = `
                <div id="voting-panel" class="voting-panel">
                    <div class="voting-header">
                        <h3>🗳️ ${langManager.get('lobby_vote_title')}</h3>
                        <p class="voting-instruction">${langManager.get('lobby_vote_instruction')}</p>
                    </div>
                    <div class="vote-options" id="vote-options"></div>
                    <div class="skip-vote-container">
                        <div class="skip-vote-divider">
                            <span class="divider-line"></span>
                            <span class="divider-text">${langManager.get('lobby_skip_vote')}</span>
                            <span class="divider-line"></span>
                        </div>
                        <button id="skip-vote-btn" class="skip-vote-stylish">
                            <span class="skip-vote-icon">⏭️</span>
                            <span class="skip-vote-text">${langManager.get('lobby_skip_vote_btn')}</span>
                            <span class="skip-vote-hint">${isId ? 'Tidak akan ada eliminasi' : 'No elimination will occur'}</span>
                        </button>
                    </div>
                </div>
            `;
            lobbyContainer.insertAdjacentHTML('beforeend', votingHTML);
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
                    this.showSkipConfirmation();
                }
            });
        }
        
        const actionButtons = document.getElementById('action-buttons');
        if (actionButtons) actionButtons.innerHTML = '';
    }

    showVotingOptions(alivePlayers) {
        const voteOptions = document.getElementById('vote-options');
        if (!voteOptions) return;
        
        voteOptions.innerHTML = '';
        
        alivePlayers.forEach(player => {
            const voteBtn = document.createElement('button');
            voteBtn.className = 'vote-btn';
            voteBtn.id = `vote-${player.id}`;
            
            // Use avatar image
            const avatarUrl = this.getAvatarUrl(player);
            const avatarHtml = avatarUrl 
                ? `<img src="${avatarUrl}" alt="" class="vote-btn-avatar" onerror="this.style.display='none'; this.nextElementSibling.style.display='block';">`
                : '';
            const avatarFallback = `<span class="vote-btn-emoji" style="${avatarUrl ? 'display:none;' : ''}">${player.avatar || '👤'}</span>`;
            
            voteBtn.innerHTML = `${avatarHtml}${avatarFallback}<span class="vote-btn-name">${player.name}</span>`;
            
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
        document.querySelectorAll('.vote-btn').forEach(btn => btn.classList.remove('selected'));
        selectedBtn.classList.add('selected');
        document.querySelectorAll('.vote-btn').forEach(btn => btn.disabled = true);
        const skipBtn = document.getElementById('skip-vote-btn');
        if (skipBtn) skipBtn.disabled = true;
    }

    showSkipConfirmation() {
        document.querySelectorAll('.vote-btn').forEach(btn => btn.disabled = true);
        const skipBtn = document.getElementById('skip-vote-btn');
        if (skipBtn) {
            skipBtn.disabled = true;
            skipBtn.classList.add('selected');
            const skipText = skipBtn.querySelector('.skip-vote-text');
            const skipHint = skipBtn.querySelector('.skip-vote-hint');
            const isId = langManager.currentLanguage === 'id';
            if (skipText) skipText.textContent = langManager.get('vote_skip');
            if (skipHint) skipHint.textContent = isId ? 'Keputusan telah dibuat' : 'Decision has been made';
        }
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
        if (voteBtn) voteBtn.classList.add('voted');
    }

    updatePlayerStatus(playerId, isAlive) {
        const slot = document.getElementById(`player-${playerId}`);
        if (slot) {
            if (!isAlive) {
                slot.classList.remove('alive');
                slot.classList.add('dead');
                if (!slot.querySelector('.status-effect')) {
                    const statusEffect = document.createElement('div');
                    statusEffect.className = 'status-effect';
                    statusEffect.textContent = '💀';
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
            position: fixed; top: 10%; left: 50%; transform: translateX(-50%);
            background: rgba(20, 20, 40, 0.95); color: var(--ghost-glow);
            padding: 15px 30px; border-radius: 10px; z-index: 2500;
            font-family: 'Courier New', monospace; font-size: 16px;
            box-shadow: 0 5px 25px rgba(0,0,0,0.6);
            border: 1px solid var(--border-glow);
            animation: fadeIn 0.3s ease; text-align: center; max-width: 90vw;
        `;
        
        document.body.appendChild(feedback);
        
        setTimeout(() => {
            feedback.style.animation = 'fadeOut 0.3s ease forwards';
            setTimeout(() => feedback.remove(), 300);
        }, 2500);
    }

    showNightResults(results) {
        const isId = langManager.currentLanguage === 'id';
        const resultOverlay = document.createElement('div');
        resultOverlay.style.cssText = `
            position: fixed; top: 0; left: 0; width: 100%; height: 100%;
            background: rgba(0, 0, 0, 0.75); display: flex; justify-content: center;
            align-items: center; z-index: 2500; animation: fadeIn 0.5s ease;
            font-family: 'Courier New', monospace;
        `;
        
        const resultCard = document.createElement('div');
        resultCard.style.cssText = `
            background: rgba(15, 15, 30, 0.95); border: 2px solid var(--gold);
            border-radius: 20px; padding: 40px; max-width: 500px; width: 90%;
            text-align: center; box-shadow: 0 0 40px rgba(201, 168, 76, 0.3);
        `;
        
        resultCard.innerHTML = `
            <div style="font-size: 60px; margin-bottom: 15px;">🌅</div>
            <h2 style="color: var(--gold); margin-bottom: 20px; font-size: 28px;">${langManager.get('night_dawn')}</h2>
            ${results.map(r => `<p style="color: var(--text-light); margin: 15px 0; font-size: 18px; line-height: 1.6;">${r}</p>`).join('')}
            <p style="color: var(--text-muted); margin-top: 20px; font-size: 14px;">
                ${gameState.eliminatedTonight.length === 0 ? langManager.get('night_relief') : langManager.get('night_fear')}
            </p>
            <p style="color: var(--text-muted); font-size: 12px; margin-top: 15px;">
                ${langManager.get('night_continue')}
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
            if (resultOverlay.parentNode) dismissHandler();
        }, 5000);
    }

    showVoteResult(message, eliminated) {
        const resultDiv = document.createElement('div');
        resultDiv.style.cssText = `
            position: fixed; top: 50%; left: 50%; transform: translate(-50%, -50%);
            background: rgba(10, 10, 20, 0.95); border: 2px solid ${eliminated ? '#8b2020' : '#c9a84c'};
            padding: 30px 40px; border-radius: 15px; z-index: 3000;
            font-size: 20px; text-align: center; animation: fadeIn 0.5s ease;
            font-family: 'Courier New', monospace;
            box-shadow: 0 0 30px ${eliminated ? 'rgba(200, 30, 30, 0.5)' : 'rgba(201, 168, 76, 0.3)'};
            max-width: 500px; color: ${eliminated ? '#ff4444' : '#c9a84c'};
        `;
        
        resultDiv.innerHTML = `
            <div style="font-size: 50px; margin-bottom: 15px;">${eliminated ? '💀' : '⚖️'}</div>
            <p style="font-size: 22px;">${message}</p>
        `;
        
        document.body.appendChild(resultDiv);
        if (eliminated) audioManager.playSoundEffect('eliminate');
        
        setTimeout(() => {
            resultDiv.style.animation = 'fadeOut 0.3s ease forwards';
            setTimeout(() => resultDiv.remove(), 300);
        }, 3000);
    }

    revealRole(player) {
        const roleData = getRoleData(player.role);
        const isId = langManager.currentLanguage === 'id';
        
        const roleReveal = document.createElement('div');
        roleReveal.style.cssText = `
            position: fixed; top: 35%; left: 50%; transform: translate(-50%, -50%);
            background: rgba(10, 10, 20, 0.95); border: 2px solid var(--accent-purple);
            padding: 25px 35px; border-radius: 15px; z-index: 3000;
            text-align: center; animation: fadeIn 0.5s ease;
            font-family: 'Courier New', monospace;
            box-shadow: 0 0 25px rgba(107, 63, 160, 0.5);
        `;
        
        const iconHtml = roleData.iconUrl 
            ? `<img src="${roleData.iconUrl}" alt="" style="width:50px;height:50px;object-fit:contain;margin-bottom:10px;">`
            : `<div style="font-size:50px;margin-bottom:10px;">${roleData.icon}</div>`;
        
        roleReveal.innerHTML = `
            ${iconHtml}
            <h3 style="color: var(--ghost-glow); font-size: 18px; margin-bottom: 5px;">
                ${player.name} ${isId ? 'adalah' : 'was the'}
            </h3>
            <h2 style="color: ${roleData.team === 'evil' ? '#ff4444' : '#44ff44'}; font-size: 26px;">
                ${langManager.getRoleName(player.role)}
            </h2>
        `;
        
        document.body.appendChild(roleReveal);
        
        setTimeout(() => {
            roleReveal.style.animation = 'fadeOut 0.3s ease forwards';
            setTimeout(() => roleReveal.remove(), 300);
        }, 3000);
    }

    // ============ GAME RESULT WITH MVP - AVATAR FIX ============
    showGameResult() {
        gameState.stopTimer();
        this.clearAllEffects();
        
        const discussionChat = document.getElementById('discussion-chat');
        const votingPanel = document.getElementById('voting-panel');
        const actionButtons = document.getElementById('action-buttons');
        if (discussionChat) discussionChat.classList.add('hidden');
        if (votingPanel) votingPanel.remove();
        if (actionButtons) actionButtons.innerHTML = '';
        
        this.showScreen('result');
        
        const resultTitle = document.getElementById('result-title');
        const resultSubtitle = document.getElementById('result-subtitle');
        const resultDetails = document.getElementById('result-details');
        
        if (resultTitle) {
            if (gameState.winner === 'villagers') {
                resultTitle.textContent = langManager.get('result_villagers_win');
                resultTitle.style.color = '#44ff44';
            } else {
                resultTitle.textContent = langManager.get('result_ghosts_win');
                resultTitle.style.color = '#ff4444';
            }
        }
        
        if (resultSubtitle) {
            resultSubtitle.textContent = gameState.winner === 'villagers' ? 
                langManager.get('result_villagers_sub') : langManager.get('result_ghosts_sub');
        }
        
        if (resultDetails) {
            const mvp = gameState.getMVP();
            const ranking = gameState.getMVPRanking();
            
            let html = '';
            
            if (mvp.player) {
                html += `
                    <div style="text-align: center; margin-bottom: 20px; padding: 15px; 
                         background: rgba(201, 168, 76, 0.1); border: 1px solid var(--gold); border-radius: 15px;">
                        <div style="font-size: 50px; margin-bottom: 5px;">🏆</div>
                        <h3 style="color: var(--gold); margin-bottom: 5px;">${langManager.get('result_mvp')}</h3>
                        <p style="color: var(--ghost-glow); font-size: 20px; font-weight: bold;">${mvp.player.name}</p>
                        <p style="color: var(--text-muted); font-size: 14px;">
                            ${langManager.get('result_contribution_score')}: ${mvp.score}
                        </p>
                    </div>
                `;
            }
            
            html += `<h3 style="color: var(--gold); margin-bottom: 15px; text-align: center;">${langManager.get('result_role_reveals')}</h3>`;
            
            ranking.forEach(({ player, score }) => {
                const roleData = getRoleData(player.role);
                const roleIconHtml = roleData.iconUrl 
                    ? `<img src="${roleData.iconUrl}" alt="" style="width:30px;height:30px;object-fit:contain;">` 
                    : roleData.icon;
                
                // USE AVATAR IMAGE - not emoji
                const avatarUrl = this.getAvatarUrl(player);
                const avatarHtml = avatarUrl
                    ? `<img src="${avatarUrl}" alt="" class="player-avatar-img" style="width:40px;height:40px;border-radius:8px;object-fit:cover;border:2px solid var(--border-glow);">`
                    : `<span style="font-size:24px;">${player.avatar || '👤'}</span>`;
                
                html += `
                    <div class="role-reveal">
                        <div class="player-info">
                            ${avatarHtml}
                            <span class="player-name">${player.name}</span>
                        </div>
                        <div class="player-role">
                            ${roleIconHtml} ${langManager.getRoleName(player.role)}
                        </div>
                        <div class="player-score" style="color: var(--gold); font-size: 14px;">
                            ${score} pts
                        </div>
                        <div class="player-status">
                            ${player.isAlive ? '✅' : '💀'}
                        </div>
                    </div>
                `;
            });
            
            resultDetails.innerHTML = html;
        }
        
        const playAgainBtn = document.getElementById('play-again');
        const menuBtn = document.getElementById('back-to-menu-btn');
        if (playAgainBtn) {
            const span = playAgainBtn.querySelector('span');
            if (span) span.textContent = langManager.get('result_play_again');
        }
        if (menuBtn) {
            const span = menuBtn.querySelector('span');
            if (span) span.textContent = langManager.get('result_main_menu');
        }
        
        audioManager.playTrack(gameState.winner === 'villagers' ? 'victory' : 'defeat');
    }

    // ============ MULTIPLAYER UI METHODS ============
    showRoomCreatedUI(roomId, settings) {
        // Room code display handled in main.js showMultiplayerLobby
    }

    updateLobbyFromMultiplayer(players) {
        gameState.players = players;
        this.updateLobbyPlayers(players);
    }

    addMultiplayerPlayer(player) {
        if (!gameState.players.find(p => p.id === player.id)) {
            gameState.players.push(player);
        }
        this.updateLobbyPlayers(gameState.players);
    }

    removeMultiplayerPlayer(playerId) {
        gameState.players = gameState.players.filter(p => p.id !== playerId);
        this.updateLobbyPlayers(gameState.players);
    }

    // ============ UTILITY ============
    clearAllEffects() {
        const effectIds = ['night-overlay', 'moon-glow', 'fog-particles', 'night-particles', 'dark-mist'];
        effectIds.forEach(id => {
            const element = document.getElementById(id);
            if (element) element.remove();
        });
        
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

    showTimerBar(duration) {
        const existingBar = document.querySelector('.timer-bar');
        if (existingBar) existingBar.remove();
        
        const lobbyContainer = document.querySelector('.lobby-container');
        if (!lobbyContainer) return;
        
        const header = lobbyContainer.querySelector('.lobby-header');
        if (header) {
            const timerBarHTML = `<div class="timer-bar"><div class="timer-bar-fill" style="width: 100%;"></div></div>`;
            header.insertAdjacentHTML('afterend', timerBarHTML);
        }
    }

    updateTimerBar(timeRemaining) {
        const timerBarFill = document.querySelector('.timer-bar-fill');
        if (timerBarFill) {
            const maxTime = gameState.getPhaseTime();
            const percentage = (timeRemaining / maxTime) * 100;
            timerBarFill.style.width = `${Math.max(0, percentage)}%`;
            if (timeRemaining <= 10) timerBarFill.classList.add('urgent');
            else timerBarFill.classList.remove('urgent');
        }
    }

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
                0% { opacity: 0; } 50% { opacity: 1; } 100% { opacity: 0; }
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
            @keyframes clawSlash {
                0% { opacity: 1; transform: rotate(-20deg) scale(0.5); }
                50% { opacity: 0.8; transform: rotate(-20deg) scale(1.2); }
                100% { opacity: 0; transform: rotate(-20deg) scale(1); }
            }
            @keyframes tendrilGrow {
                0% { transform: translate(-50%, -100%) rotate(0deg) scaleY(0); opacity: 0; }
                50% { transform: translate(-50%, -100%) rotate(0deg) scaleY(1.5); opacity: 1; }
                100% { transform: translate(-50%, -100%) rotate(0deg) scaleY(1); opacity: 0; }
            }
            @keyframes selectionPulse {
                0%, 100% { border-color: rgba(201, 168, 76, 0.4); box-shadow: 0 0 5px rgba(201, 168, 76, 0.1); }
                50% { border-color: rgba(201, 168, 76, 0.8); box-shadow: 0 0 12px rgba(201, 168, 76, 0.3); }
            }
        `;
        
        document.head.appendChild(styleSheet);
    }
}

const uiManager = new UIManager();
document.addEventListener('DOMContentLoaded', () => {
    uiManager.injectAnimationKeyframes();
});