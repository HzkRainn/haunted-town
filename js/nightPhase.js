// ============ NIGHT PHASE - CINEMATIC EFFECTS & COOLDOWN SYSTEM ============

class NightPhase {
    constructor(gameState, uiManager) {
        this.gameState = gameState;
        this.ui = uiManager;
        this.nightActions = {};
        this.aiPlayers = [];
        this.nightEnded = false;
    }

    async startNight() {
        console.log(`Night ${this.gameState.round} begins...`);
        this.nightEnded = false;
        
        // Reset night state
        this.nightActions = {};
        this.gameState.currentPhase = 'night';
        this.gameState.eliminatedTonight = [];
        this.gameState.player.skillUsedThisRound = false;
        
        // Process pending transformations
        this.gameState.processPendingTransformations();
        
        // Update UI
        this.ui.updatePhaseIndicator('NIGHT 🌙');
        this.ui.updateRound(this.gameState.round);
        this.ui.showNightPhaseUI();
        this.ui.updatePlayerRoleInfo();
        this.ui.updateLobbyPlayers(this.gameState.players);
        this.ui.showNightActionButtons();
        
        // Start timer
        this.startNightTimer();
        
        // AI actions
        await this.collectAIActions();
        
        // Villager message
        if (this.gameState.player.role === 'villager') {
            console.log('You are a villager. Waiting for night to end...');
        }
    }

    startNightTimer() {
        this.gameState.timeRemaining = this.gameState.nightTime;
        this.ui.updateTimer(this.gameState.timeRemaining);
        
        if (this.gameState.timer) clearInterval(this.gameState.timer);
        
        this.gameState.timer = setInterval(() => {
            this.gameState.timeRemaining--;
            this.ui.updateTimer(this.gameState.timeRemaining);
            
            if (this.gameState.timeRemaining <= 10) {
                this.ui.showUrgentTimer();
            }
            
            if (this.gameState.timeRemaining <= 0) {
                clearInterval(this.gameState.timer);
                this.gameState.timer = null;
                
                if (!this.nightEnded) {
                    this.nightEnded = true;
                    this.processNightActions();
                }
            }
        }, 1000);
    }

    async collectAIActions() {
        const aiPlayersData = this.gameState.players.filter(p => 
            p.id !== this.gameState.player.id && p.isAlive && p.isAI
        );
        
        this.aiPlayers = aiPlayersData.map(p => new AIPlayer(p, this.gameState));
        
        await this.sleep(1000 + Math.random() * 2000);
        
        for (const ai of this.aiPlayers) {
            if (this.nightEnded) break;
            
            const action = ai.decideNightAction();
            if (action) {
                this.submitNightAction(ai.data.id, action);
            }
        }
    }

    submitNightAction(playerId, action) {
        if (this.nightEnded) return;
        
        // Check cooldowns before accepting action
        const player = this.gameState.getPlayerById(playerId);
        if (!player || !player.isAlive) return;
        
        let canAct = true;
        let cooldownMessage = '';
        const isId = langManager.currentLanguage === 'id';
        
        switch(action.action) {
            case 'kill':
                if (!this.gameState.canGhostAct(playerId)) {
                    canAct = false;
                    cooldownMessage = isId ? 'Ghost dalam cooldown!' : 'Ghost is on cooldown!';
                }
                break;
            case 'infect':
                if (!this.gameState.canSpectreAct()) {
                    canAct = false;
                    cooldownMessage = isId ? 'Spectre dalam cooldown!' : 'Spectre is on cooldown!';
                }
                break;
            case 'investigate':
                if (!this.gameState.canForeseerInvestigate(playerId)) {
                    canAct = false;
                    cooldownMessage = isId ? 'Foreseer dalam cooldown!' : 'Foreseer is on cooldown!';
                }
                break;
            case 'instant_predict':
                if (!this.gameState.canForeseerInstantPredict(playerId)) {
                    canAct = false;
                    cooldownMessage = isId ? 'Instant Predict tidak tersedia atau sudah digunakan!' : 'Instant Predict not available or already used!';
                }
                break;
            case 'protect':
                if (!this.gameState.canProtectorAct(playerId)) {
                    canAct = false;
                    cooldownMessage = isId ? 'Protector dalam cooldown!' : 'Protector is on cooldown!';
                }
                break;
            case 'promote':
                if (!this.gameState.canVillageChiefPromote()) {
                    canAct = false;
                    cooldownMessage = isId ? 'Promosi sudah mencapai batas maksimum!' : 'Maximum promotions reached!';
                }
                break;
        }
        
        if (!canAct) {
            if (playerId === this.gameState.player.id) {
                this.ui.showActionFeedback(cooldownMessage);
            }
            return;
        }
        
        this.nightActions[playerId] = action;
        console.log(`${this.getPlayerName(playerId)} performs ${action.action} on ${this.getPlayerName(action.target)}`);
        
        // Set cooldowns after accepting action
        switch(action.action) {
            case 'kill':
                this.gameState.setGhostCooldown(playerId);
                break;
            case 'infect':
                this.gameState.setSpectreCooldown();
                break;
            case 'investigate':
                this.gameState.setForeseerCooldown(playerId);
                break;
            case 'protect':
                this.gameState.setProtectorCooldown(playerId);
                break;
            case 'bless':
                if (action.blessType === 'shield') {
                    this.gameState.setGuardianAngelShieldCooldown();
                } else {
                    this.gameState.setGuardianAngelExtraLifeCooldown();
                }
                break;
        }
        
        if (playerId === this.gameState.player.id) {
            this.gameState.player.skillUsedThisRound = true;
            this.ui.showActionFeedback(
                isId ? `Aksi dikirim: ${action.action.toUpperCase()}` : `Action submitted: ${action.action.toUpperCase()}`
            );
        }
    }

    async processNightActions() {
        console.log('Processing night actions...');
        
        const kills = [];
        const infections = [];
        const protections = [];
        const investigations = [];
        const instantPredicts = [];
        const promotions = [];
        
        // Collect all actions
        for (const [playerId, action] of Object.entries(this.nightActions)) {
            const player = this.gameState.getPlayerById(playerId);
            if (!player || !player.isAlive) continue;
            
            switch(action.action) {
                case 'kill':
                    kills.push({ killer: player, targetId: action.target });
                    break;
                case 'infect':
                    infections.push({ spectre: player, targetId: action.target });
                    break;
                case 'protect':
                    protections.push({ protector: player, targetId: action.target });
                    break;
                case 'bless':
                    if (action.blessType === 'shield') {
                        protections.push({ protector: player, targetId: action.target, type: 'shield' });
                    } else {
                        this.grantExtraLife(action.target, player);
                    }
                    break;
                case 'investigate':
                    investigations.push({ foreseer: player, targetId: action.target });
                    break;
                case 'instant_predict':
                    instantPredicts.push({ foreseer: player, targetId: action.target });
                    break;
                case 'promote':
                    promotions.push({ chief: player, targetId: action.target });
                    break;
            }
        }
        
        // Process in order with cinematic effects
        
        // 1. Instant Predicts (100% accurate)
        for (const pred of instantPredicts) {
            if (pred.foreseer.id === this.gameState.player.id) {
                await this.ui.showInstantPredictEffect(
                    this.gameState.getPlayerById(pred.targetId)
                );
            }
            const target = this.gameState.getPlayerById(pred.targetId);
            if (target && target.role === 'villager') {
                this.gameState.setForeseerIdentifiedVillager(pred.targetId);
            }
            const foreseerPlayer = this.gameState.getPlayerById(pred.foreseer.id);
            if (foreseerPlayer) {
                foreseerPlayer.instantPredictUsed = true;
            }
            this.gameState.addContribution(pred.foreseer.id, 'instant_predict', 25);
        }
        
        // 2. Promotions
        for (const prom of promotions) {
            this.promoteVillager(prom.chief, prom.targetId);
        }
        
        // 3. Investigations (70% accurate)
        for (const inv of investigations) {
            const isEvil = this.determineInvestigationResult(inv.targetId);
            
            if (inv.foreseer.id === this.gameState.player.id) {
                await this.ui.showProphetVision(
                    this.gameState.getPlayerById(inv.targetId),
                    isEvil
                );
            }
            
            // Update AI knowledge
            const aiPlayer = this.aiPlayers.find(a => a.data.id === inv.foreseer.id);
            if (aiPlayer) {
                aiPlayer.updateKnowledge({
                    type: 'investigation_result',
                    targetId: inv.targetId,
                    isEvil: isEvil
                });
            }
            
            this.gameState.addContribution(inv.foreseer.id, 'investigation', 15);
        }
        
        // 4. Process kills vs protections
        this.processKillsAndProtections(kills, protections);
        
        // 5. Process infections
        this.processInfections(infections);
        
        // Show night results
        this.showNightResults();
        
        // Clean up night effects
        setTimeout(() => {
            this.ui.removeAllOverlays();
        }, 1000);
        
        // Check game end
        if (this.gameState.checkGameEnd()) {
            setTimeout(() => {
                this.ui.showGameResult();
            }, 3000);
            return;
        }
        
        // Move to discussion
        setTimeout(() => {
            this.gameState.switchPhase();
            if (window.discussionPhase) {
                window.discussionPhase.startDiscussion();
            }
        }, 3000);
    }

    determineInvestigationResult(targetId) {
        const target = this.gameState.getPlayerById(targetId);
        if (!target) return false;
        
        let isEvil = ['ghost', 'spectre'].includes(target.role);
        
        // 30% false positive, 20% false negative
        if (!isEvil && Math.random() < 0.3) isEvil = true;
        if (isEvil && Math.random() < 0.2) isEvil = false;
        
        return isEvil;
    }

    processKillsAndProtections(kills, protections) {
        const protectedPlayers = new Set();
        
        for (const protection of protections) {
            protectedPlayers.add(protection.targetId);
            if (protection.protector) {
                this.gameState.addContribution(protection.protector.id, 'protection', 20);
            }
        }
        
        for (const kill of kills) {
            const target = this.gameState.getPlayerById(kill.targetId);
            if (!target || !target.isAlive) continue;
            
            // Check extra life
            if (target.extraLife) {
                console.log(`${target.name} had an extra life!`);
                target.extraLife = false;
                this.ui.showActionFeedback(
                    langManager.currentLanguage === 'id' ? 
                    `${target.name} diselamatkan oleh nyawa tambahan!` : 
                    `${target.name} saved by extra life!`
                );
                continue;
            }
            
            // Check protection
            if (protectedPlayers.has(kill.targetId)) {
                console.log(`${target.name} was protected from ${kill.killer.name}'s attack!`);
                target.isProtected = false;
                target.protectionType = null;
                continue;
            }
            
            // Kill the target
            target.isAlive = false;
            this.gameState.eliminatedTonight.push(target);
            this.gameState.addContribution(kill.killer.id, 'kill', 30);
            console.log(`${target.name} was killed by ${kill.killer.name}!`);
            
            // Cinematic effect for player
            if (kill.killer.id === this.gameState.player.id || 
                kill.targetId === this.gameState.player.id) {
                this.ui.showCinematicKillEffect(target);
            }
        }
        
        // Update UI
        this.gameState.eliminatedTonight.forEach(player => {
            this.ui.updatePlayerStatus(player.id, false);
        });
    }

    processInfections(infections) {
        for (const infection of infections) {
            if (!this.gameState.canSpectreAct()) continue;
            
            const target = this.gameState.getPlayerById(infection.targetId);
            if (!target || !target.isAlive || target.isInfected) continue;
            
            target.isInfected = true;
            target.infectedBy = infection.spectre.id;
            target.infectedRound = this.gameState.round;
            
            this.gameState.setSpectreCooldown();
            this.gameState.addContribution(infection.spectre.id, 'infection', 35);
            
            console.log(`${target.name} was infected by ${infection.spectre.name}!`);
            
            if (target.id === this.gameState.player.id) {
                this.ui.showCinematicInfectEffect();
            }
        }
    }

    promoteVillager(chief, targetId) {
        if (!this.gameState.canVillageChiefPromote()) return;
        
        const target = this.gameState.getPlayerById(targetId);
        if (!target || target.role !== 'villager' || !target.isAlive) return;
        
        target.role = 'protector';
        target.promotedBy = chief.id;
        this.gameState.useVillageChiefPromotion();
        this.gameState.addContribution(chief.id, 'promotion', 40);
        
        console.log(`${target.name} was promoted from Villager to Protector!`);
        
        if (chief.id === this.gameState.player.id || target.id === this.gameState.player.id) {
            this.ui.showCinematicPromoteEffect(target);
        }
        
        // Clear foreseer identified if this was the identified villager
        if (this.gameState.getForeseerIdentifiedVillager() === targetId) {
            this.gameState.clearForeseerIdentified();
            // Bonus MVP for synergy
            const foreseer = this.gameState.getForeseer();
            if (foreseer) {
                this.gameState.addContribution(foreseer.id, 'synergy_promotion', 20);
            }
        }
    }

    grantExtraLife(targetId, angel) {
        const target = this.gameState.getPlayerById(targetId);
        if (target) {
            target.extraLife = true;
            this.gameState.addContribution(angel.id, 'extra_life', 25);
            console.log(`${target.name} received an extra life!`);
        }
    }

    showNightResults() {
        const results = [];
        const isId = langManager.currentLanguage === 'id';
        
        if (this.gameState.eliminatedTonight.length > 0) {
            for (const eliminated of this.gameState.eliminatedTonight) {
                results.push(
                    isId ? 
                    `${eliminated.name} ditemukan tewas pagi ini.` : 
                    `${eliminated.name} was found dead this morning.`
                );
            }
        } else {
            results.push(
                isId ? 
                'Malam berlalu dengan damai. Semua selamat.' : 
                'The night passed peacefully. Everyone survived.'
            );
        }
        
        this.ui.showNightResults(results);
    }

    getPlayerName(playerId) {
        const player = this.gameState.getPlayerById(playerId);
        return player ? player.name : 'Unknown';
    }

    sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}