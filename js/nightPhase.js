// ============ NIGHT PHASE - SPECTRE HAUNT & FORESEER ACCURACY ============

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
        
        this.nightActions = {};
        this.gameState.currentPhase = 'night';
        this.gameState.eliminatedTonight = [];
        
        // Reset per-round skill usage for new night
        this.gameState.onNightStart();
        
        // Process haunt transformations from previous round
        this.gameState.processHauntTransformations();
        
        this.ui.updatePhaseIndicator('NIGHT 🌙');
        this.ui.updateRound(this.gameState.round);
        this.ui.showNightPhaseUI();
        this.ui.updatePlayerRoleInfo();
        this.ui.updateLobbyPlayers(this.gameState.players);
        this.ui.showNightActionButtons();
        
        this.startNightTimer();
        
        // AI actions - only if AI players exist and can act
        await this.collectAIActions();
        
        // Villager/dead player message
        if (!this.gameState.player.isAlive) {
            console.log('You are dead. Observing...');
        } else if (this.gameState.player.role === 'villager') {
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
        // Only AI players who can act
        const aiPlayersData = this.gameState.players.filter(p => 
            p.id !== this.gameState.player.id && p.isAI && this.canAIAct(p)
        );
        
        if (aiPlayersData.length === 0) {
            console.log('No AI players can act this night');
            return;
        }
        
        console.log(`AI players acting: ${aiPlayersData.map(p => `${p.name}(${p.role})`).join(', ')}`);
        
        this.aiPlayers = aiPlayersData.map(p => new AIPlayer(p, this.gameState));
        
        // Small delay for realism
        await this.sleep(1000 + Math.random() * 2000);
        
        for (const ai of this.aiPlayers) {
            if (this.nightEnded) break;
            
            const action = ai.decideNightAction();
            if (action) {
                console.log(`AI ${ai.data.name} (${ai.data.role}) performs ${action.action} on ${this.getPlayerName(action.target)}`);
                this.submitNightAction(ai.data.id, action);
            } else {
                console.log(`AI ${ai.data.name} (${ai.data.role}) has no valid action (cooldown or dead)`);
            }
        }
    }

    canAIAct(player) {
        // Dead players - only Spectre and Guardian Angel can act
        if (!player.isAlive) {
            return player.role === 'spectre' || player.role === 'guardian_angel';
        }
        
        // Alive players - all except villager can potentially act
        if (player.role === 'villager') return false;
        
        // Check cooldowns
        switch(player.role) {
            case 'ghost': return this.gameState.canGhostAct(player.id);
            case 'spectre': return this.gameState.canSpectreAct();
            case 'foreseer': return this.gameState.canForeseerInvestigate(player.id) || this.gameState.canForeseerInstantPredict(player.id);
            case 'guardian_angel': return this.gameState.canGuardianAngelShield() || this.gameState.canGuardianAngelExtraLife();
            case 'protector': return this.gameState.canProtectorAct(player.id);
            case 'village_chief': return this.gameState.canVillageChiefPromote();
            default: return false;
        }
    }

    submitNightAction(playerId, action) {
        if (this.nightEnded) return;
        
        const player = this.gameState.getPlayerById(playerId);
        if (!player) return;
        
        // Check if player can act
        let canAct = false;
        
        switch(action.action) {
            case 'kill':
                canAct = this.gameState.canGhostAct(playerId);
                break;
            case 'infect':
                // Old infect is now "kill" via haunt (spectre)
                canAct = this.gameState.canSpectreAct();
                break;
            case 'investigate':
                canAct = this.gameState.canForeseerInvestigate(playerId);
                break;
            case 'instant_predict':
                canAct = this.gameState.canForeseerInstantPredict(playerId);
                break;
            case 'protect':
                canAct = this.gameState.canProtectorAct(playerId);
                break;
            case 'bless':
                if (action.blessType === 'shield') {
                    canAct = this.gameState.canGuardianAngelShield();
                } else {
                    canAct = this.gameState.canGuardianAngelExtraLife();
                }
                break;
            case 'promote':
                canAct = this.gameState.canVillageChiefPromote();
                break;
        }
        
        if (!canAct) {
            console.log(`${player.name} cannot act - cooldown or dead`);
            if (playerId === this.gameState.player.id) {
                const isId = langManager.currentLanguage === 'id';
                this.ui.showActionFeedback(isId ? 'Tidak bisa melakukan aksi! (Cooldown/Sudah mati)' : 'Cannot perform action! (Cooldown/Dead)');
            }
            return;
        }
        
        this.nightActions[playerId] = action;
        
        // Mark skill as used with proper cooldowns
        switch(action.action) {
            case 'kill':
                // Check if this is Spectre or Ghost
                if (player.role === 'spectre') {
                    // Spectre haunt - target transforms after 1 round
                    this.gameState.hauntPlayer(playerId, action.target);
                    this.gameState.markSpectreUsed();
                    this.gameState.addContribution(playerId, 'haunt', 35);
                } else {
                    // Ghost kill - immediate
                    this.gameState.markSkillUsed(playerId, 1);
                }
                break;
            case 'infect':
                // Legacy - treat as spectre haunt
                this.gameState.hauntPlayer(playerId, action.target);
                this.gameState.markSpectreUsed();
                this.gameState.addContribution(playerId, 'haunt', 35);
                break;
            case 'investigate':
                this.gameState.markSkillUsed(playerId, 1);
                break;
            case 'instant_predict':
                player.instantPredictUsed = true;
                break;
            case 'protect':
                this.gameState.markSkillUsed(playerId, 1);
                break;
            case 'bless':
                if (action.blessType === 'shield') {
                    this.gameState.markGuardianShieldUsed();
                } else {
                    this.gameState.markGuardianExtraLifeUsed();
                }
                break;
            case 'promote':
                this.gameState.markVillageChiefPromotion();
                break;
        }
        
        console.log(`${player.name} (${player.role}) performs ${action.action}`);
        
        if (playerId === this.gameState.player.id) {
            const isId = langManager.currentLanguage === 'id';
            this.ui.showActionFeedback(isId ? `Aksi dikirim: ${action.action}` : `Action submitted: ${action.action}`);
        }
    }

    async processNightActions() {
        console.log('Processing night actions...');
        
        const kills = [];
        const protections = [];
        const investigations = [];
        
        for (const [playerId, action] of Object.entries(this.nightActions)) {
            const player = this.gameState.getPlayerById(playerId);
            if (!player) continue;
            
            switch(action.action) {
                case 'kill':
                    // Ghost immediate kill
                    if (player.role === 'ghost') {
                        kills.push({ killer: player, targetId: action.target });
                    }
                    // Spectre haunt already processed in submitNightAction
                    break;
                case 'infect':
                    // Legacy - spectre haunt already processed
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
                    const target = this.gameState.getPlayerById(action.target);
                    if (target && target.role === 'villager') {
                        this.gameState.setForeseerIdentifiedVillager(action.target);
                    }
                    if (player.id === this.gameState.player.id) {
                        await this.ui.showInstantPredictEffect(target);
                    }
                    break;
                case 'promote':
                    this.promoteVillager(player, action.target);
                    break;
            }
        }
        
        // Process investigations - using new accuracy logic
        for (const inv of investigations) {
            const isEvil = this.gameState.determineInvestigationResult(inv.targetId);
            
            if (inv.foreseer.id === this.gameState.player.id) {
                await this.ui.showProphetVision(
                    this.gameState.getPlayerById(inv.targetId), isEvil
                );
            }
            
            const aiPlayer = this.aiPlayers.find(a => a.data.id === inv.foreseer.id);
            if (aiPlayer) {
                aiPlayer.updateKnowledge({ type: 'investigation_result', targetId: inv.targetId, isEvil });
            }
            
            this.gameState.addContribution(inv.foreseer.id, 'investigation', 15);
        }
        
        // Process kills vs protections
        this.processKillsAndProtections(kills, protections);
        
        this.showNightResults();
        
        setTimeout(() => this.ui.removeAllOverlays(), 1000);
        
        if (this.gameState.checkGameEnd()) {
            setTimeout(() => this.ui.showGameResult(), 3000);
            return;
        }
        
        setTimeout(() => {
            this.gameState.switchPhase();
            if (window.discussionPhase) window.discussionPhase.startDiscussion();
        }, 3000);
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
            
            if (target.extraLife) {
                console.log(`${target.name} had extra life!`);
                target.extraLife = false;
                continue;
            }
            
            if (protectedPlayers.has(kill.targetId)) {
                console.log(`${target.name} was protected!`);
                target.isProtected = false;
                target.protectionType = null;
                continue;
            }
            
            target.isAlive = false;
            this.gameState.eliminatedTonight.push(target);
            this.gameState.addContribution(kill.killer.id, 'kill', 30);
            console.log(`${target.name} was killed!`);
        }
        
        this.gameState.eliminatedTonight.forEach(player => {
            this.ui.updatePlayerStatus(player.id, false);
        });
    }

    promoteVillager(chief, targetId) {
        if (!this.gameState.canVillageChiefPromote()) return;
        
        const target = this.gameState.getPlayerById(targetId);
        if (!target || target.role !== 'villager' || !target.isAlive) return;
        
        target.role = 'protector';
        target.promotedBy = chief.id;
        this.gameState.addContribution(chief.id, 'promotion', 40);
        
        if (this.gameState.getForeseerIdentifiedVillager() === targetId) {
            this.gameState.clearForeseerIdentified();
            const foreseer = this.gameState.getForeseer();
            if (foreseer) this.gameState.addContribution(foreseer.id, 'synergy', 20);
        }
        
        console.log(`${target.name} promoted to Protector!`);
    }

    grantExtraLife(targetId, angel) {
        const target = this.gameState.getPlayerById(targetId);
        if (target) {
            target.extraLife = true;
            this.gameState.addContribution(angel.id, 'extra_life', 25);
        }
    }

    showNightResults() {
        const results = [];
        const isId = langManager.currentLanguage === 'id';
        
        if (this.gameState.eliminatedTonight.length > 0) {
            for (const eliminated of this.gameState.eliminatedTonight) {
                results.push(isId ? 
                    `${eliminated.name} ditemukan tewas pagi ini.` : 
                    `${eliminated.name} was found dead this morning.`
                );
            }
        } else {
            results.push(isId ? 
                'Malam berlalu dengan damai. Semua selamat.' : 
                'The night passed peacefully. Everyone survived.'
            );
        }
        
        // Add warning about haunted players
        const hauntedPlayers = this.gameState.players.filter(p => p.isAlive && p.isHaunted);
        if (hauntedPlayers.length > 0 && this.gameState.player.role === 'foreseer') {
            results.push(isId ? 
                'Kamu merasakan aura kegelapan yang kuat malam ini...' : 
                'You sense a strong dark aura tonight...'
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