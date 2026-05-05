// ============ AI PLAYER LOGIC ============

class AIPlayer {
    constructor(playerData, gameState) {
        this.data = playerData;
        this.gameState = gameState;
        this.suspicionLevel = {}; // Track suspicion on other players (0-100)
        this.trustLevel = {}; // Track trust in other players (0-100)
        this.lastAction = null;
        this.memory = []; // Remember past events
        this.personality = this.generatePersonality();
        this.initializeKnowledge();
    }

    generatePersonality() {
        const personalities = ['aggressive', 'cautious', 'analytical', 'random', 'quiet'];
        return personalities[Math.floor(Math.random() * personalities.length)];
    }

    initializeKnowledge() {
        // Initialize relationships with other players
        this.gameState.players.forEach(player => {
            if (player.id !== this.data.id) {
                this.suspicionLevel[player.id] = Math.floor(Math.random() * 30); // Random initial suspicion
                this.trustLevel[player.id] = Math.floor(Math.random() * 40) + 20; // Random initial trust
            }
        });
        
        // Ghosts know other ghosts
        if (['ghost', 'spectre'].includes(this.data.role)) {
            const fellowGhosts = this.gameState.players.filter(p => 
                ['ghost', 'spectre'].includes(p.role) && p.id !== this.data.id
            );
            fellowGhosts.forEach(ghost => {
                this.trustLevel[ghost.id] = 100;
                this.suspicionLevel[ghost.id] = 0;
            });
        }
    }

    // AI decides who to target during night phase
    decideNightAction() {
        if (!this.data.isAlive) return null;
        
        const role = this.data.role;
        
        switch(role) {
            case 'ghost':
                return this.ghostAction();
            case 'spectre':
                return this.spectreAction();
            case 'prophet':
                return this.prophetAction();
            case 'guardian_angel':
                return this.guardianAngelAction();
            case 'protector':
                return this.protectorAction();
            case 'village_chief':
                return this.villageChiefAction();
            default:
                return null;
        }
    }

    ghostAction() {
        // Target villagers, avoid fellow ghosts
        const targets = this.gameState.getVillagers();
        if (targets.length === 0) return null;
        
        // Don't target the same person twice in a row if possible
        const filteredTargets = this.lastAction && this.lastAction.targetId
            ? targets.filter(t => t.id !== this.lastAction.targetId)
            : targets;
        
        const finalTargets = filteredTargets.length > 0 ? filteredTargets : targets;
        
        // Prioritize dangerous roles based on personality
        let target;
        if (this.personality === 'aggressive') {
            // Target special roles first
            const priorityRoles = ['prophet', 'guardian_angel', 'village_chief', 'protector'];
            const priorityTargets = finalTargets.filter(t => priorityRoles.includes(t.role));
            target = priorityTargets.length > 0 
                ? priorityTargets[Math.floor(Math.random() * priorityTargets.length)]
                : finalTargets[Math.floor(Math.random() * finalTargets.length)];
        } else if (this.personality === 'cautious') {
            // Target villagers first (less likely to be protected)
            const villagers = finalTargets.filter(t => t.role === 'villager');
            target = villagers.length > 0
                ? villagers[Math.floor(Math.random() * villagers.length)]
                : finalTargets[Math.floor(Math.random() * finalTargets.length)];
        } else {
            // Random target
            target = finalTargets[Math.floor(Math.random() * finalTargets.length)];
        }
        
        return { action: 'kill', target: target.id };
    }

    spectreAction() {
        if (this.gameState.spectreCooldown > 0) return null;
        
        // Spectre wants to infect villagers to create more ghosts
        const targets = this.gameState.getVillagers();
        // Filter out already infected
        const viableTargets = targets.filter(t => !t.isInfected);
        
        if (viableTargets.length === 0) return null;
        
        // Prefer to infect special roles (creates chaos)
        const specialRoles = ['prophet', 'guardian_angel', 'village_chief', 'protector'];
        const specialTargets = viableTargets.filter(t => specialRoles.includes(t.role));
        
        const target = specialTargets.length > 0
            ? specialTargets[Math.floor(Math.random() * specialTargets.length)]
            : viableTargets[Math.floor(Math.random() * viableTargets.length)];
        
        return { action: 'infect', target: target.id };
    }

    prophetAction() {
        // Prophet investigates players with high suspicion
        const alivePlayers = this.gameState.getAlivePlayers().filter(p => p.id !== this.data.id);
        
        if (alivePlayers.length === 0) return null;
        
        // Don't investigate the same person twice
        const uninvestigated = alivePlayers.filter(p => !this.memory.some(m => 
            m.type === 'investigation' && m.targetId === p.id
        ));
        
        const pool = uninvestigated.length > 0 ? uninvestigated : alivePlayers;
        
        // Prioritize suspicious players
        let target = null;
        let maxSuspicion = -1;
        
        for (const player of pool) {
            const suspicion = this.suspicionLevel[player.id] || 0;
            if (suspicion > maxSuspicion) {
                maxSuspicion = suspicion;
                target = player;
            }
        }
        
        // If no strong suspicion, pick random
        if (!target || maxSuspicion < 40) {
            target = pool[Math.floor(Math.random() * pool.length)];
        }
        
        return { action: 'investigate', target: target.id };
    }

    guardianAngelAction() {
        // Decide what to protect with
        const canShield = this.gameState.guardianAngelCooldowns.shield === 0 && 
                         !this.gameState.guardianAngelUsedThisRound.shield;
        const canExtraLife = this.gameState.guardianAngelCooldowns.extraLife === 0 && 
                            !this.gameState.guardianAngelUsedThisRound.extraLife;
        
        if (!canShield && !canExtraLife) return null;
        
        // Protect valuable players or self
        const protectTargets = this.gameState.getVillagers();
        if (protectTargets.length === 0) return null;
        
        // Prioritize high-value targets
        const priorityRoles = ['prophet', 'village_chief', 'protector'];
        const priorityTargets = protectTargets.filter(t => priorityRoles.includes(t.role));
        
        let target;
        if (priorityTargets.length > 0) {
            target = priorityTargets[Math.floor(Math.random() * priorityTargets.length)];
        } else {
            // Protect self or random villager
            target = Math.random() < 0.3 ? this.data : protectTargets[Math.floor(Math.random() * protectTargets.length)];
        }
        
        // Decide between shield and extra life
        const actionType = canShield && (!canExtraLife || Math.random() < 0.7) ? 'shield' : 'extraLife';
        
        return { action: 'bless', target: target.id, blessType: actionType };
    }

    protectorAction() {
        // Protect valuable villagers
        const targets = this.gameState.getVillagers();
        if (targets.length === 0) return null;
        
        // Don't protect the same person consecutively
        const filteredTargets = this.lastAction && this.lastAction.targetId
            ? targets.filter(t => t.id !== this.lastAction.targetId)
            : targets;
        
        const finalTargets = filteredTargets.length > 0 ? filteredTargets : targets;
        
        const priorityRoles = ['prophet', 'guardian_angel', 'village_chief'];
        const priorityTargets = finalTargets.filter(t => priorityRoles.includes(t.role));
        
        const target = priorityTargets.length > 0
            ? priorityTargets[Math.floor(Math.random() * priorityTargets.length)]
            : finalTargets[Math.floor(Math.random() * finalTargets.length)];
        
        return { action: 'protect', target: target.id };
    }

    villageChiefAction() {
        if (this.gameState.villageChiefUsed) return null;
        
        // Promote a regular villager
        const villagers = this.gameState.players.filter(p => 
            p.role === 'villager' && p.isAlive
        );
        
        if (villagers.length === 0) return null;
        
        const target = villagers[Math.floor(Math.random() * villagers.length)];
        return { action: 'promote', target: target.id };
    }

    // AI makes discussion statements
    generateDiscussionMessage() {
        const messages = [];
        const phase = this.gameState.currentPhase;
        
        // React based on personality
        switch(this.personality) {
            case 'aggressive':
                return this.generateAggressiveMessages();
            case 'cautious':
                return this.generateCautiousMessages();
            case 'analytical':
                return this.generateAnalyticalMessages();
            case 'random':
                return this.generateRandomMessages();
            case 'quiet':
                return this.generateQuietMessages();
            default:
                return this.generateAnalyticalMessages();
        }
    }

    generateAggressiveMessages() {
        const messages = [];
        
        // Always accuse someone
        const suspiciousPlayers = Object.entries(this.suspicionLevel)
            .filter(([id, level]) => level > 40)
            .map(([id]) => this.gameState.getPlayerById(id))
            .filter(p => p && p.isAlive);
        
        if (suspiciousPlayers.length > 0) {
            const suspect = suspiciousPlayers[0];
            messages.push(`I'm telling you, ${suspect.name} is suspicious! We should vote them out!`);
        } else {
            const alivePlayers = this.gameState.getAlivePlayers().filter(p => p.id !== this.data.id);
            if (alivePlayers.length > 0) {
                const randomSuspect = alivePlayers[Math.floor(Math.random() * alivePlayers.length)];
                messages.push(`${randomSuspect.name} has been too quiet. I think they're hiding something!`);
            }
        }
        
        if (this.gameState.eliminatedTonight.length > 0) {
            messages.push('We lost someone! This proves we need to act fast and eliminate threats!');
        }
        
        return messages;
    }

    generateCautiousMessages() {
        const messages = [];
        
        messages.push('Let\'s not rush to judgment. We need to be careful about who we accuse.');
        
        if (this.gameState.eliminatedTonight.length === 0) {
            messages.push('Everyone survived the night. Maybe the ghosts are planning something big...');
        } else {
            messages.push('A moment of silence for the fallen. We must learn from this.');
        }
        
        return messages;
    }

    generateAnalyticalMessages() {
        const messages = [];
        
        messages.push('Let\'s think about this logically. Who had the opportunity?');
        
        if (this.gameState.round > 2) {
            messages.push('We should look at voting patterns from previous rounds.');
        }
        
        const aliveCount = this.gameState.getAlivePlayers().length;
        messages.push(`There are ${aliveCount} of us left. We need to be strategic.`);
        
        return messages;
    }

    generateRandomMessages() {
        const randomMessages = [
            'I had a weird dream last night...',
            'Does anyone else hear that noise?',
            'I\'m just a simple villager, I swear!',
            'Why is everyone looking at me?',
            'Can we talk about the weather instead?',
            'I think we should skip voting today.',
            'My grandmother always said trust your gut.',
            'Is it just me or is it getting colder?'
        ];
        
        return [randomMessages[Math.floor(Math.random() * randomMessages.length)]];
    }

    generateQuietMessages() {
        const messages = [];
        
        if (Math.random() < 0.3) {
            messages.push('...');
        } else if (Math.random() < 0.5) {
            messages.push('I don\'t have much to say right now.');
        } else {
            messages.push('I\'m listening to what everyone else has to say.');
        }
        
        return messages;
    }

    // AI decides who to vote for
    decideVote() {
        const alivePlayers = this.gameState.getAlivePlayers().filter(p => p.id !== this.data.id);
        
        if (alivePlayers.length === 0) return null;
        
        // Ghosts won't vote for other ghosts
        let viableTargets = alivePlayers;
        if (['ghost', 'spectre'].includes(this.data.role)) {
            viableTargets = alivePlayers.filter(p => !['ghost', 'spectre'].includes(p.role));
            if (viableTargets.length === 0) {
                // Only ghosts left, vote randomly or skip
                return Math.random() < 0.5 ? alivePlayers[Math.floor(Math.random() * alivePlayers.length)] : null;
            }
        }
        
        // Vote for most suspicious player
        let target = null;
        let maxSuspicion = -1;
        
        for (const player of viableTargets) {
            const suspicion = this.suspicionLevel[player.id] || 0;
            if (suspicion > maxSuspicion) {
                maxSuspicion = suspicion;
                target = player;
            }
        }
        
        // If no strong suspicion, maybe skip
        if (!target || maxSuspicion < 30) {
            if (Math.random() < 0.4) return null; // Skip vote
            
            // Vote randomly from viable targets
            return viableTargets[Math.floor(Math.random() * viableTargets.length)];
        }
        
        return target;
    }

    // Update AI knowledge based on events
    updateKnowledge(event) {
        this.memory.push(event);
        
        switch(event.type) {
            case 'investigation_result':
                if (event.isEvil) {
                    this.suspicionLevel[event.targetId] = (this.suspicionLevel[event.targetId] || 0) + 50;
                    this.trustLevel[event.targetId] = Math.max(0, (this.trustLevel[event.targetId] || 0) - 50);
                } else {
                    this.trustLevel[event.targetId] = Math.min(100, (this.trustLevel[event.targetId] || 0) + 30);
                    this.suspicionLevel[event.targetId] = Math.max(0, (this.suspicionLevel[event.targetId] || 0) - 20);
                }
                break;
                
            case 'player_killed':
                // If someone was killed, slightly increase suspicion on everyone
                this.gameState.players.forEach(p => {
                    if (p.id !== this.data.id && p.isAlive) {
                        this.suspicionLevel[p.id] = Math.min(100, (this.suspicionLevel[p.id] || 0) + 5);
                    }
                });
                break;
                
            case 'player_eliminated_by_vote':
                // If eliminated player was a villager, regret
                if (['villager', 'prophet', 'guardian_angel', 'protector', 'village_chief'].includes(event.player.role)) {
                    this.trustLevel[event.player.id] = 100;
                    this.suspicionLevel[event.player.id] = 0;
                }
                break;
        }
    }
}