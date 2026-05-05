// ============ NIGHT PHASE LOGIC ============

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
        
        // Reset night actions
        this.nightActions = {};
        
        // Update game state
        this.gameState.currentPhase = 'night';
        this.gameState.eliminatedTonight = [];
        this.gameState.playerActionDone = false;
        this.gameState.player.hasVoted = false;
        this.gameState.player.voteTarget = null;
        
        // Process any pending transformations
        this.gameState.processPendingTransformations();
        
        // Update UI for night phase
        this.ui.updatePhaseIndicator('NIGHT 🌙');
        this.ui.updateRound(this.gameState.round);
        this.ui.showNightPhaseUI();
        this.ui.updatePlayerRoleInfo();
        
        // Update player grid
        this.ui.updateLobbyPlayers(this.gameState.players);
        
        // Show action buttons for human player
        this.ui.showNightActionButtons();
        
        // Start night timer
        this.startNightTimer();
        
        // Collect actions from AI players
        await this.collectAIActions();
        
        // If human player has no actions (villager), they just wait
        if (this.gameState.player.role === 'villager') {
            console.log('You are a villager. Waiting for night to end...');
        }
    }

    startNightTimer() {
        this.gameState.timeRemaining = this.gameState.nightTime;
        this.ui.updateTimer(this.gameState.timeRemaining);
        
        // Clear existing timer if any
        if (this.gameState.timer) {
            clearInterval(this.gameState.timer);
        }
        
        this.gameState.timer = setInterval(() => {
            this.gameState.timeRemaining--;
            this.ui.updateTimer(this.gameState.timeRemaining);
            
            // Show urgency when time is running out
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
        // Get AI players (all except human player)
        const aiPlayersData = this.gameState.players.filter(p => 
            p.id !== this.gameState.player.id && p.isAlive
        );
        
        this.aiPlayers = aiPlayersData.map(p => new AIPlayer(p, this.gameState));
        
        // Small delay so AI doesn't act instantly
        await this.sleep(1000 + Math.random() * 2000);
        
        // Get actions from each AI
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
        
        this.nightActions[playerId] = action;
        console.log(`${this.getPlayerName(playerId)} performs ${action.action} on ${this.getPlayerName(action.target)}`);
        
        // Show action in UI if it's the human player
        if (playerId === this.gameState.player.id) {
            this.gameState.playerActionDone = true;
            this.ui.showActionFeedback(`Action confirmed: ${action.action.toUpperCase()}`);
            
            // If human player has acted, we can optionally speed up the timer
            // But we'll let it run normally for suspense
        }
    }

    async processNightActions() {
        console.log('Processing night actions...');
        
        const kills = [];
        const infections = [];
        const protections = [];
        const investigations = [];
        
        // Collect all actions
        for (const [playerId, action] of Object.entries(this.nightActions)) {
            const player = this.gameState.players.find(p => p.id === playerId);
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
                        this.gameState.guardianAngelUsedThisRound.shield = true;
                        this.gameState.guardianAngelCooldowns.shield = 2;
                    } else {
                        this.grantExtraLife(action.target);
                        this.gameState.guardianAngelUsedThisRound.extraLife = true;
                        this.gameState.guardianAngelCooldowns.extraLife = 2;
                    }
                    break;
                case 'investigate':
                    investigations.push({ prophet: player, targetId: action.target });
                    break;
                case 'promote':
                    this.promoteVillager(player, action.target);
                    break;
            }
        }
        
        // Process investigations first (with dramatic effect)
        for (const inv of investigations) {
            if (inv.prophet.id === this.gameState.player.id) {
                await this.ui.showProphetVision(
                    this.gameState.getPlayerById(inv.targetId), 
                    this.determineInvestigationResult(inv.targetId)
                );
            }
            
            // Update AI knowledge
            const aiPlayer = this.aiPlayers.find(a => a.data.id === inv.prophet.id);
            if (aiPlayer) {
                aiPlayer.updateKnowledge({
                    type: 'investigation_result',
                    targetId: inv.targetId,
                    isEvil: this.determineInvestigationResult(inv.targetId)
                });
            }
        }
        
        // Process kills vs protections
        this.processKillsAndProtections(kills, protections);
        
        // Process infections
        this.processInfections(infections);
        
        // Show night results
        this.showNightResults();
        
        // Clean up night effects
        setTimeout(() => {
            this.ui.removeAllOverlays();
        }, 1000);
        
        // Check for game end
        if (this.gameState.checkGameEnd()) {
            setTimeout(() => {
                this.ui.showGameResult();
            }, 3000);
            return;
        }
        
        // Move to discussion phase after a delay
        setTimeout(() => {
            this.gameState.switchPhase();
            // Start discussion phase
            if (window.discussionPhase) {
                window.discussionPhase.startDiscussion();
            }
        }, 3000);
    }

    determineInvestigationResult(targetId) {
        const target = this.gameState.players.find(p => p.id === targetId);
        if (!target) return false;
        
        // Determine investigation result
        let isEvil = ['ghost', 'spectre'].includes(target.role);
        
        // 30% chance of false positive if target is villager with dark past
        if (!isEvil && Math.random() < 0.3) {
            isEvil = true; // False positive - innocent person appears evil
        }
        
        // 20% chance of false negative if target is ghost
        if (isEvil && Math.random() < 0.2) {
            isEvil = false; // False negative - ghost appears innocent
        }
        
        return isEvil;
    }

    processKillsAndProtections(kills, protections) {
        const protectedPlayers = new Set();
        const killedPlayers = new Set();
        
        // First, identify all protected players
        for (const protection of protections) {
            if (protection.type === 'shield') {
                protectedPlayers.add(protection.targetId);
            }
            
            // Regular protection
            if (protection.protector && !protection.type) {
                protectedPlayers.add(protection.targetId);
            }
        }
        
        // Process each kill attempt
        for (const kill of kills) {
            const target = this.gameState.players.find(p => p.id === kill.targetId);
            if (!target || !target.isAlive) continue;
            
            // Check if target has extra life
            if (target.extraLife) {
                console.log(`${target.name} had an extra life! They survive.`);
                target.extraLife = false;
                this.ui.showActionFeedback(`${target.name}'s extra life saved them!`);
                continue;
            }
            
            // Check if target is protected
            if (protectedPlayers.has(kill.targetId)) {
                console.log(`${target.name} was protected from ${kill.killer.name}'s attack!`);
                target.isProtected = false;
                target.protectionType = null;
                continue;
            }
            
            // Kill the target
            target.isAlive = false;
            killedPlayers.add(target);
            this.gameState.eliminatedTonight.push(target);
            console.log(`${target.name} was killed by ${kill.killer.name}!`);
        }
        
        // Update UI for killed players
        killedPlayers.forEach(player => {
            this.ui.updatePlayerStatus(player.id, false);
        });
    }

    processInfections(infections) {
        for (const infection of infections) {
            if (this.gameState.spectreCooldown > 0) {
                console.log('Spectre is on cooldown');
                continue;
            }
            
            const target = this.gameState.players.find(p => p.id === infection.targetId);
            if (!target || !target.isAlive || target.isInfected) continue;
            
            // Check if target is protected (shield blocks infection too)
            // Actually, in this game, infection bypasses protection for balance
            
            // Infect the target
            target.isInfected = true;
            target.infectedBy = infection.spectre.id;
            target.infectedRound = this.gameState.round;
            
            // Set spectre cooldown
            this.gameState.spectreCooldown = 2;
            
            console.log(`${target.name} was infected by ${infection.spectre.name}!`);
            this.ui.showActionFeedback(`${target.name} has been infected by the Spectre!`);
        }
    }

    promoteVillager(chief, targetId) {
        if (this.gameState.villageChiefUsed) return;
        
        const target = this.gameState.players.find(p => p.id === targetId);
        if (!target || target.role !== 'villager' || !target.isAlive) return;
        
        // Give a random good role
        const goodRoles = ['prophet', 'guardian_angel', 'protector'];
        const newRole = goodRoles[Math.floor(Math.random() * goodRoles.length)];
        
        target.role = newRole;
        target.promotedBy = chief.id;
        this.gameState.villageChiefUsed = true;
        
        console.log(`${target.name} was promoted from Villager to ${ROLES[newRole].name}!`);
        
        if (chief.id === this.gameState.player.id || target.id === this.gameState.player.id) {
            this.ui.showActionFeedback(`${target.name} has been promoted to ${ROLES[newRole].name}!`);
        }
    }

    grantExtraLife(targetId) {
        const target = this.gameState.players.find(p => p.id === targetId);
        if (target) {
            target.extraLife = true;
            console.log(`${target.name} received an extra life!`);
            this.ui.showActionFeedback(`${target.name} blessed with extra life!`);
        }
    }

    showNightResults() {
        // Create night results overlay
        const results = [];
        
        if (this.gameState.eliminatedTonight.length > 0) {
            for (const eliminated of this.gameState.eliminatedTonight) {
                results.push(`${eliminated.name} was found dead this morning.`);
            }
        } else {
            results.push('The night passed peacefully. Everyone survived.');
        }
        
        this.ui.showNightResults(results);
    }

    getPlayerName(playerId) {
        const player = this.gameState.players.find(p => p.id === playerId);
        return player ? player.name : 'Unknown';
    }

    sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}