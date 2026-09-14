// ============ ADAPTIVE AI PLAYER - PERSONALITY & ROLE-AWARE ============

class AIPlayer {
    constructor(playerData, gameState) {
        this.data = playerData;
        this.gameState = gameState;
        this.suspicionLevel = {};
        this.trustLevel = {};
        this.lastAction = null;
        this.memory = [];
        
        // Generate unique personality
        this.personality = this.generatePersonality();
        this.speechStyle = this.generateSpeechStyle();
        this.aggressiveness = Math.random() * 100;
        this.cunning = Math.random() * 100;
        this.paranoia = Math.random() * 100;
        
        // Role-specific behavior modifiers
        this.roleBehavior = this.getRoleBehavior();
        
        this.initializeKnowledge();
    }

    generatePersonality() {
        const personalities = [
            { name: 'aggressive', traits: { accuse: 0.8, defend: 0.1, question: 0.1 } },
            { name: 'cautious', traits: { accuse: 0.2, defend: 0.3, question: 0.5 } },
            { name: 'analytical', traits: { accuse: 0.3, defend: 0.2, question: 0.5 } },
            { name: 'dramatic', traits: { accuse: 0.5, defend: 0.2, question: 0.3 } },
            { name: 'quiet', traits: { accuse: 0.15, defend: 0.15, question: 0.7 } },
            { name: 'manipulative', traits: { accuse: 0.6, defend: 0.3, question: 0.1 } }
        ];
        return personalities[Math.floor(Math.random() * personalities.length)];
    }

    generateSpeechStyle() {
        const styles = [
            { prefix: ['I think', 'Perhaps', 'It seems'], emoji: false, formal: true },
            { prefix: ['OMG', 'Guys', 'Listen'], emoji: true, formal: false },
            { prefix: ['Hmm', 'Interesting', 'Wait'], emoji: false, formal: false },
            { prefix: ['I swear', 'Trust me', 'No really'], emoji: true, formal: false }
        ];
        return styles[Math.floor(Math.random() * styles.length)];
    }

    getRoleBehavior() {
        const role = this.data.role;
        const behaviors = {
            ghost: {
                deflectAttention: true,
                pretendInnocent: true,
                accuseOthers: true,
                defendGhosts: false
            },
            spectre: {
                deflectAttention: true,
                pretendInnocent: true,
                accuseOthers: true,
                stayQuiet: true
            },
            foreseer: {
                shareInfo: true,
                leadDiscussion: true,
                askQuestions: true
            },
            guardian_angel: {
                protectHighValue: true,
                stayHidden: true,
                supportLeader: true
            },
            protector: {
                defendOthers: true,
                beBrave: true,
                leadByExample: true
            },
            village_chief: {
                takeCharge: true,
                organize: true,
                inspireTrust: true
            },
            villager: {
                followLeader: true,
                beSuspicious: true,
                seekProtection: true
            }
        };
        return behaviors[role] || {};
    }

    initializeKnowledge() {
        this.gameState.players.forEach(player => {
            if (player.id !== this.data.id) {
                this.suspicionLevel[player.id] = Math.floor(Math.random() * 25);
                this.trustLevel[player.id] = Math.floor(Math.random() * 30) + 30;
            }
        });
        
        // Evil roles know each other
        if (['ghost', 'spectre'].includes(this.data.role)) {
            const fellowEvil = this.gameState.players.filter(p => 
                ['ghost', 'spectre'].includes(p.role) && p.id !== this.data.id
            );
            fellowEvil.forEach(evil => {
                this.trustLevel[evil.id] = 95;
                this.suspicionLevel[evil.id] = 0;
            });
        }
    }

    // ============ NIGHT ACTION - WITH COOLDOWN CHECK ============
    decideNightAction() {
        if (!this.data.isAlive) {
            // Dead players - only Spectre and Guardian Angel can act
            if (this.data.role === 'spectre' && this.gameState.canSpectreAct()) {
                return this.spectreAction();
            }
            if (this.data.role === 'guardian_angel') {
                return this.guardianAngelAction();
            }
            return null;
        }
        
        const role = this.data.role;
        
        switch(role) {
            case 'ghost':
                if (!this.gameState.canGhostAct(this.data.id)) {
                    console.log(`AI Ghost ${this.data.name} on cooldown`);
                    return null;
                }
                return this.ghostAction();
                
            case 'spectre':
                if (!this.gameState.canSpectreAct()) {
                    console.log(`AI Spectre ${this.data.name} on cooldown`);
                    return null;
                }
                return this.spectreAction();
                
            case 'foreseer':
                // Try instant predict first if available
                if (this.gameState.canForeseerInstantPredict(this.data.id) && Math.random() < 0.4) {
                    return this.foreseerInstantAction();
                }
                if (!this.gameState.canForeseerInvestigate(this.data.id)) {
                    console.log(`AI Foreseer ${this.data.name} on cooldown`);
                    return null;
                }
                return this.foreseerAction();
                
            case 'guardian_angel':
                if (!this.gameState.canGuardianAngelShield() && !this.gameState.canGuardianAngelExtraLife()) {
                    console.log(`AI Guardian Angel ${this.data.name} all abilities on cooldown`);
                    return null;
                }
                return this.guardianAngelAction();
                
            case 'protector':
                if (!this.gameState.canProtectorAct(this.data.id)) {
                    console.log(`AI Protector ${this.data.name} on cooldown`);
                    return null;
                }
                return this.protectorAction();
                
            case 'village_chief':
                if (!this.gameState.canVillageChiefPromote()) {
                    console.log(`AI Village Chief ${this.data.name} no more promotions`);
                    return null;
                }
                return this.villageChiefAction();
                
            default:
                return null;
        }
    }

    ghostAction() {
        const targets = this.gameState.getVillagers();
        if (targets.length === 0) return null;
        
        // Avoid killing same target twice
        const filteredTargets = this.lastAction && this.lastAction.targetId
            ? targets.filter(t => t.id !== this.lastAction.targetId)
            : targets;
        
        const finalTargets = filteredTargets.length > 0 ? filteredTargets : targets;
        
        // Prioritize dangerous roles
        const priorityRoles = ['foreseer', 'guardian_angel', 'village_chief', 'protector'];
        const priorityTargets = finalTargets.filter(t => priorityRoles.includes(t.role));
        
        const target = priorityTargets.length > 0 
            ? priorityTargets[Math.floor(Math.random() * priorityTargets.length)]
            : finalTargets[Math.floor(Math.random() * finalTargets.length)];
        
        this.lastAction = { action: 'kill', targetId: target.id };
        
        return { action: 'kill', target: target.id };
    }

    spectreAction() {
        const targets = this.gameState.getVillagers();
        const viableTargets = targets.filter(t => !t.isInfected);
        
        if (viableTargets.length === 0) return null;
        
        const specialTargets = viableTargets.filter(t => 
            ['foreseer', 'guardian_angel', 'village_chief', 'protector'].includes(t.role)
        );
        
        const target = specialTargets.length > 0
            ? specialTargets[Math.floor(Math.random() * specialTargets.length)]
            : viableTargets[Math.floor(Math.random() * viableTargets.length)];
        
        return { action: 'infect', target: target.id };
    }

    foreseerAction() {
        const alivePlayers = this.gameState.getAlivePlayers().filter(p => p.id !== this.data.id);
        if (alivePlayers.length === 0) return null;
        
        // Investigate most suspicious uninvestigated player
        const uninvestigated = alivePlayers.filter(p => 
            !this.memory.some(m => m.type === 'investigation' && m.targetId === p.id)
        );
        
        const pool = uninvestigated.length > 0 ? uninvestigated : alivePlayers;
        
        let target = null;
        let maxSuspicion = -1;
        
        for (const player of pool) {
            const suspicion = this.suspicionLevel[player.id] || 0;
            if (suspicion > maxSuspicion) {
                maxSuspicion = suspicion;
                target = player;
            }
        }
        
        if (!target || maxSuspicion < 30) {
            target = pool[Math.floor(Math.random() * pool.length)];
        }
        
        return { action: 'investigate', target: target.id };
    }

    foreseerInstantAction() {
        const alivePlayers = this.gameState.getAlivePlayers().filter(p => p.id !== this.data.id);
        if (alivePlayers.length === 0) return null;
        
        // Target most suspicious player
        let target = alivePlayers[0];
        let maxSuspicion = -1;
        
        for (const player of alivePlayers) {
            const suspicion = this.suspicionLevel[player.id] || 0;
            if (suspicion > maxSuspicion) {
                maxSuspicion = suspicion;
                target = player;
            }
        }
        
        return { action: 'instant_predict', target: target.id };
    }

    guardianAngelAction() {
        const canShield = this.gameState.canGuardianAngelShield();
        const canExtraLife = this.gameState.canGuardianAngelExtraLife();
        
        const targets = this.gameState.getVillagers();
        if (targets.length === 0) return null;
        
        const priorityRoles = ['foreseer', 'village_chief', 'protector'];
        const priorityTargets = targets.filter(t => priorityRoles.includes(t.role));
        
        const target = priorityTargets.length > 0
            ? priorityTargets[Math.floor(Math.random() * priorityTargets.length)]
            : targets[Math.floor(Math.random() * targets.length)];
        
        const actionType = canShield && (!canExtraLife || Math.random() < 0.7) ? 'shield' : 'extraLife';
        
        return { action: 'bless', target: target.id, blessType: actionType };
    }

    protectorAction() {
        const targets = this.gameState.getVillagers();
        if (targets.length === 0) return null;
        
        const priorityRoles = ['foreseer', 'guardian_angel', 'village_chief'];
        const priorityTargets = targets.filter(t => priorityRoles.includes(t.role));
        
        const target = priorityTargets.length > 0
            ? priorityTargets[Math.floor(Math.random() * priorityTargets.length)]
            : targets[Math.floor(Math.random() * targets.length)];
        
        return { action: 'protect', target: target.id };
    }

    villageChiefAction() {
        const villagers = this.gameState.players.filter(p => 
            p.role === 'villager' && p.isAlive
        );
        
        if (villagers.length === 0) return null;
        
        // Prefer villager identified by foreseer
        const identifiedId = this.gameState.getForeseerIdentifiedVillager();
        if (identifiedId) {
            const identified = villagers.find(v => v.id === identifiedId);
            if (identified) return { action: 'promote', target: identified.id };
        }
        
        const target = villagers[Math.floor(Math.random() * villagers.length)];
        return { action: 'promote', target: target.id };
    }

    // ============ ADAPTIVE DISCUSSION ============
    generateDiscussionMessage(playerMessages = []) {
        const messages = [];
        const role = this.data.role;
        const isEvil = ['ghost', 'spectre'].includes(role);
        
        // React to recent game events
        if (this.gameState.eliminatedTonight.length > 0) {
            messages.push(...this.reactToKill());
        }
        
        // React to recent player messages
        if (playerMessages.length > 0) {
            messages.push(...this.reactToMessages(playerMessages));
        }
        
        // Role-specific messages
        messages.push(...this.getRoleSpecificMessages());
        
        // Personality-based messages
        messages.push(...this.getPersonalityMessages());
        
        // Random filler if no messages
        if (messages.length === 0) {
            messages.push(this.getRandomFiller());
        }
        
        return messages;
    }

    reactToKill() {
        const messages = [];
        const eliminated = this.gameState.eliminatedTonight[0];
        if (!eliminated) return messages;
        
        const isEvil = ['ghost', 'spectre'].includes(this.data.role);
        
        if (isEvil) {
            if (this.personality.name === 'manipulative') {
                messages.push(`This is terrible! We need to find whoever did this to ${eliminated.name}!`);
                messages.push(`I can't believe ${eliminated.name} is gone... they seemed so trustworthy.`);
            } else if (this.personality.name === 'quiet') {
                messages.push(`...poor ${eliminated.name}.`);
            } else {
                messages.push(`${eliminated.name} is gone... we need to be more careful.`);
            }
        } else {
            if (this.personality.name === 'aggressive') {
                messages.push(`${eliminated.name} was killed! We MUST find the ghost TODAY!`);
            } else if (this.personality.name === 'analytical') {
                messages.push(`The killer chose ${eliminated.name}. What does that tell us about their strategy?`);
            } else {
                messages.push(`Oh no, ${eliminated.name}... This is getting serious.`);
            }
        }
        
        return messages;
    }

    reactToMessages(playerMessages) {
        const messages = [];
        const lastMsg = playerMessages[playerMessages.length - 1];
        
        if (!lastMsg) return messages;
        
        // If someone is accusing someone
        if (lastMsg.message.toLowerCase().includes('suspicious') || 
            lastMsg.message.toLowerCase().includes('ghost') ||
            lastMsg.message.toLowerCase().includes('evil') ||
            lastMsg.message.toLowerCase().includes('hantu') ||
            lastMsg.message.toLowerCase().includes('jahat')) {
            
            if (this.personality.name === 'analytical') {
                messages.push(`Why do you think that, ${lastMsg.playerName}? Can you provide evidence?`);
            } else if (this.aggressiveness > 60) {
                messages.push(`I agree with ${lastMsg.playerName}, we should investigate this further.`);
            } else if (this.cunning > 70) {
                messages.push(`Interesting point... but maybe you're trying to deflect attention?`);
            }
        }
        
        // If someone asks a question
        if (lastMsg.message.includes('?')) {
            if (this.personality.name === 'analytical') {
                messages.push(`Good question. Let me think about that...`);
            }
        }
        
        return messages;
    }

    getRoleSpecificMessages() {
        const messages = [];
        const role = this.data.role;
        
        switch(role) {
            case 'ghost':
                if (this.cunning > 60) {
                    messages.push("I'm just a simple villager, I have nothing to hide.");
                    messages.push("We should look at who's been quiet. Silence is suspicious.");
                }
                break;
            case 'foreseer':
                const lastInvestigation = this.memory.filter(m => m.type === 'investigation').pop();
                if (lastInvestigation) {
                    const target = this.gameState.getPlayerById(lastInvestigation.targetId);
                    if (target && lastInvestigation.isEvil && target.isAlive) {
                        messages.push(`I have reason to believe ${target.name} may not be who they claim to be.`);
                    }
                }
                break;
            case 'guardian_angel':
                messages.push("I'll do my best to protect the innocent among us.");
                break;
            case 'protector':
                messages.push("I stand ready to defend this town from any threat.");
                break;
            case 'village_chief':
                messages.push("We need to work together as a community. Trust in each other.");
                break;
        }
        
        return messages;
    }

    getPersonalityMessages() {
        const messages = [];
        
        switch(this.personality.name) {
            case 'aggressive':
                const suspects = Object.entries(this.suspicionLevel)
                    .filter(([id, level]) => level > 40)
                    .map(([id]) => this.gameState.getPlayerById(id))
                    .filter(p => p && p.isAlive);
                
                if (suspects.length > 0) {
                    messages.push(`I'm telling you, ${suspects[0].name} is acting strange!`);
                }
                break;
                
            case 'cautious':
                messages.push("Let's not rush to any conclusions. We need more information.");
                break;
                
            case 'dramatic':
                messages.push("The tension in this town is UNBEARABLE! I can't take it anymore!");
                break;
                
            case 'quiet':
                if (Math.random() < 0.3) {
                    messages.push('...');
                }
                break;
                
            case 'manipulative':
                messages.push("I've been watching everyone carefully. Some of you are not being honest.");
                break;
        }
        
        return messages;
    }

    getRandomFiller() {
        const fillers = [
            'Hmm, let me think about this...',
            'I need more time to analyze the situation.',
            'Everything is so confusing right now.',
            'I wish I had more information to share.',
            'The atmosphere in this town is so tense.',
            'We should all be careful who we trust.'
        ];
        return fillers[Math.floor(Math.random() * fillers.length)];
    }

    // ============ VOTING ============
    decideVote() {
        const alivePlayers = this.gameState.getAlivePlayers().filter(p => p.id !== this.data.id);
        if (alivePlayers.length === 0) return null;
        
        // Evil roles avoid voting for each other
        let viableTargets = alivePlayers;
        if (['ghost', 'spectre'].includes(this.data.role)) {
            viableTargets = alivePlayers.filter(p => !['ghost', 'spectre'].includes(p.role));
            if (viableTargets.length === 0) {
                return Math.random() < 0.3 ? alivePlayers[Math.floor(Math.random() * alivePlayers.length)] : null;
            }
        }
        
        // Vote based on suspicion level
        let target = null;
        let maxSuspicion = -1;
        
        for (const player of viableTargets) {
            const suspicion = this.suspicionLevel[player.id] || 0;
            if (suspicion > maxSuspicion) {
                maxSuspicion = suspicion;
                target = player;
            }
        }
        
        if (!target || maxSuspicion < 35) {
            return Math.random() < 0.4 ? null : viableTargets[Math.floor(Math.random() * viableTargets.length)];
        }
        
        return target;
    }

    // ============ KNOWLEDGE UPDATE ============
    updateKnowledge(event) {
        this.memory.push({ ...event, timestamp: Date.now() });
        
        switch(event.type) {
            case 'investigation_result':
                if (event.isEvil) {
                    this.suspicionLevel[event.targetId] = Math.min(100, (this.suspicionLevel[event.targetId] || 0) + 50);
                    this.trustLevel[event.targetId] = Math.max(0, (this.trustLevel[event.targetId] || 0) - 50);
                } else {
                    this.trustLevel[event.targetId] = Math.min(100, (this.trustLevel[event.targetId] || 0) + 25);
                    this.suspicionLevel[event.targetId] = Math.max(0, (this.suspicionLevel[event.targetId] || 0) - 15);
                }
                break;
                
            case 'player_killed':
                this.gameState.players.forEach(p => {
                    if (p.id !== this.data.id && p.isAlive) {
                        this.suspicionLevel[p.id] = Math.min(100, (this.suspicionLevel[p.id] || 0) + 5);
                    }
                });
                break;
                
            case 'player_eliminated_by_vote':
                if (['villager', 'foreseer', 'guardian_angel', 'protector', 'village_chief'].includes(event.player.role)) {
                    this.trustLevel[event.player.id] = 100;
                    this.suspicionLevel[event.player.id] = 0;
                }
                break;
        }
    }
}