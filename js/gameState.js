// ============ GAME STATE MANAGEMENT - SPECTRE HAUNT & FORESEER LOGIC ============

class GameState {
    constructor() {
        this.player = {
            id: 'player_0',
            name: '',
            avatar: '👤',
            role: null,
            isAlive: true,
            hasVoted: false,
            voteTarget: null,
            isProtected: false,
            protectionType: null,
            extraLife: false,
            isHaunted: false, // Spectre haunt status
            hauntedBy: null,
            hauntedRound: 0,
            promotedBy: null,
            skillUsedThisRound: false,
            instantPredictUsed: false,
            promotionCount: 0
        };

        this.players = [];
        this.currentPhase = 'night';
        this.round = 1;
        this.mode = null;
        this.playerCount = 5;
        this.discussionTime = 85;
        this.quickPlayTime = 35;
        this.nightTime = 30;
        this.votingTime = 20;
        this.timer = null;
        this.timeRemaining = 0;
        this.eliminatedTonight = [];
        
        // COOLDOWN SYSTEM
        this.skillUsageThisRound = {};
        this.skillCooldownRemaining = {};
        
        // Spectre cooldown
        this.spectreCooldownRemaining = 0;
        
        // Guardian Angel separate cooldowns
        this.guardianAngelShieldCooldown = 0;
        this.guardianAngelExtraLifeCooldown = 0;
        this.guardianAngelUsedThisRound = { shield: false, extraLife: false };
        
        // Village Chief promotion tracking
        this.villageChiefPromotionsUsed = 0;
        this.villageChiefMaxPromotions = 1;
        
        this.nightActions = {};
        this.discussionMessages = [];
        this.gameOver = false;
        this.winner = null;
        
        // MVP System
        this.mvpScores = {};
        this.contributionLog = [];
        
        // Foreseer-Village Chief synergy
        this.foreseerIdentifiedVillager = null;
        this.hasVillageChief = false;
        this.hasForeseer = false;
        this.hasSpectre = false;
        
        // Online tracking
        this.onlinePlayerCount = 1;
    }

    reset() {
        const playerName = this.player.name;
        const playerAvatar = this.player.avatar;
        
        this.player = {
            id: 'player_0',
            name: playerName,
            avatar: playerAvatar,
            role: null,
            isAlive: true,
            hasVoted: false,
            voteTarget: null,
            isProtected: false,
            protectionType: null,
            extraLife: false,
            isHaunted: false,
            hauntedBy: null,
            hauntedRound: 0,
            promotedBy: null,
            skillUsedThisRound: false,
            instantPredictUsed: false,
            promotionCount: 0
        };
        
        this.players = [];
        this.currentPhase = 'night';
        this.round = 1;
        this.nightActions = {};
        this.discussionMessages = [];
        this.eliminatedTonight = [];
        this.gameOver = false;
        this.winner = null;
        
        this.skillUsageThisRound = {};
        this.skillCooldownRemaining = {};
        this.spectreCooldownRemaining = 0;
        this.guardianAngelShieldCooldown = 0;
        this.guardianAngelExtraLifeCooldown = 0;
        this.guardianAngelUsedThisRound = { shield: false, extraLife: false };
        this.villageChiefPromotionsUsed = 0;
        
        this.mvpScores = {};
        this.contributionLog = [];
        this.foreseerIdentifiedVillager = null;
        this.hasVillageChief = false;
        this.hasForeseer = false;
        this.hasSpectre = false;
        
        this.stopTimer();
    }

    stopTimer() {
        if (this.timer) {
            clearInterval(this.timer);
            this.timer = null;
        }
    }

    // ============ PLAYER QUERIES ============
    getAlivePlayers() {
        return this.players.filter(p => p.isAlive);
    }

    getDeadPlayers() {
        return this.players.filter(p => !p.isAlive);
    }

    getGhosts() {
        return this.players.filter(p => ['ghost', 'spectre'].includes(p.role) && p.isAlive);
    }

    getSpectre() {
        return this.players.find(p => p.role === 'spectre');
    }

    getVillagers() {
        return this.players.filter(p => 
            ['villager', 'foreseer', 'guardian_angel', 'protector', 'village_chief'].includes(p.role) && 
            p.isAlive
        );
    }

    getPlayerById(id) {
        return this.players.find(p => p.id === id);
    }

    getVillageChief() {
        return this.players.find(p => p.role === 'village_chief' && p.isAlive);
    }

    getForeseer() {
        return this.players.find(p => p.role === 'foreseer' && p.isAlive);
    }

    // ============ COOLDOWN SYSTEM ============
    canUseSkill(playerId, role) {
        const player = this.getPlayerById(playerId);
        if (!player) return false;
        
        // Dead players - special rules
        if (!player.isAlive) {
            if (role === 'spectre') return this.spectreCooldownRemaining <= 0;
            if (role === 'guardian_angel') {
                return this.guardianAngelShieldCooldown <= 0 || this.guardianAngelExtraLifeCooldown <= 0;
            }
            return false;
        }
        
        const cooldownRemaining = this.skillCooldownRemaining[playerId] || 0;
        if (cooldownRemaining > 0) return false;
        if (this.skillUsageThisRound[playerId]) return false;
        
        switch(role) {
            case 'spectre': return this.spectreCooldownRemaining <= 0;
            case 'guardian_angel':
                if (this.guardianAngelUsedThisRound.shield && this.guardianAngelUsedThisRound.extraLife) return false;
                return this.guardianAngelShieldCooldown <= 0 || this.guardianAngelExtraLifeCooldown <= 0;
            case 'village_chief': return this.villageChiefPromotionsUsed < this.villageChiefMaxPromotions;
            case 'villager': return false;
            default: return true;
        }
    }

    canGhostAct(playerId) {
        const player = this.getPlayerById(playerId);
        if (!player || !player.isAlive) return false;
        const cooldown = this.skillCooldownRemaining[playerId] || 0;
        return cooldown <= 0 && !this.skillUsageThisRound[playerId];
    }

    canSpectreAct() {
        return this.spectreCooldownRemaining <= 0;
    }

    canForeseerInvestigate(playerId) {
        const player = this.getPlayerById(playerId);
        if (!player || !player.isAlive) return false;
        const cooldown = this.skillCooldownRemaining[playerId] || 0;
        return cooldown <= 0 && !this.skillUsageThisRound[playerId];
    }

    canForeseerInstantPredict(playerId) {
        const player = this.getPlayerById(playerId);
        if (!player || !player.isAlive) return false;
        return !player.instantPredictUsed && this.hasVillageChief;
    }

    canGuardianAngelShield() {
        return this.guardianAngelShieldCooldown <= 0 && !this.guardianAngelUsedThisRound.shield;
    }

    canGuardianAngelExtraLife() {
        return this.guardianAngelExtraLifeCooldown <= 0 && !this.guardianAngelUsedThisRound.extraLife;
    }

    canProtectorAct(playerId) {
        const player = this.getPlayerById(playerId);
        if (!player || !player.isAlive) return false;
        const cooldown = this.skillCooldownRemaining[playerId] || 0;
        return cooldown <= 0 && !this.skillUsageThisRound[playerId];
    }

    canVillageChiefPromote() {
        return this.villageChiefPromotionsUsed < this.villageChiefMaxPromotions;
    }

    // ============ MARK SKILL USED ============
    markSkillUsed(playerId, cooldownRounds = 1) {
        this.skillUsageThisRound[playerId] = true;
        this.skillCooldownRemaining[playerId] = cooldownRounds;
    }

    markSpectreUsed() {
        this.spectreCooldownRemaining = 2;
    }

    markGuardianShieldUsed() {
        this.guardianAngelUsedThisRound.shield = true;
        this.guardianAngelShieldCooldown = 2;
    }

    markGuardianExtraLifeUsed() {
        this.guardianAngelUsedThisRound.extraLife = true;
        this.guardianAngelExtraLifeCooldown = 2;
    }

    markVillageChiefPromotion() {
        this.villageChiefPromotionsUsed++;
    }

    // ============ ROUND TRANSITION ============
    onRoundEnd() {
        this.skillUsageThisRound = {};
        this.guardianAngelUsedThisRound = { shield: false, extraLife: false };
        
        for (const playerId in this.skillCooldownRemaining) {
            if (this.skillCooldownRemaining[playerId] > 0) {
                this.skillCooldownRemaining[playerId]--;
            }
        }
        
        if (this.spectreCooldownRemaining > 0) this.spectreCooldownRemaining--;
        if (this.guardianAngelShieldCooldown > 0) this.guardianAngelShieldCooldown--;
        if (this.guardianAngelExtraLifeCooldown > 0) this.guardianAngelExtraLifeCooldown--;
        
        // Process Spectre haunt transformations
        this.processHauntTransformations();
    }

    onNightStart() {
        this.skillUsageThisRound = {};
        this.guardianAngelUsedThisRound = { shield: false, extraLife: false };
    }

    // ============ SPECTRE HAUNT SYSTEM ============
    processHauntTransformations() {
        // Players haunted by Spectre transform after 1 full round
        const transforming = this.players.filter(p => 
            p.isAlive && p.isHaunted && p.hauntedRound < this.round
        );
        
        for (const player of transforming) {
            console.log(`${player.name} transforms into a ghost from Spectre's haunt!`);
            player.role = 'ghost';
            player.isHaunted = false;
            player.hauntedBy = null;
            player.hauntedRound = 0;
            if (player.hauntedBy) {
                this.addContribution(player.hauntedBy, 'haunt_transform', 30);
            }
        }
    }

    hauntPlayer(spectreId, targetId) {
        const target = this.getPlayerById(targetId);
        if (target && target.isAlive && !target.isHaunted) {
            target.isHaunted = true;
            target.hauntedBy = spectreId;
            target.hauntedRound = this.round; // Will transform after this round ends
            console.log(`${target.name} has been haunted by Spectre! Will transform next round.`);
        }
    }

    isPlayerHaunted(playerId) {
        const player = this.getPlayerById(playerId);
        return player && player.isHaunted;
    }

    // ============ GAME END CHECK ============
    checkGameEnd() {
        const aliveGhosts = this.players.filter(p => 
            ['ghost', 'spectre'].includes(p.role) && p.isAlive
        ).length;
        
        const aliveVillagers = this.getVillagers().length;
        
        if (aliveGhosts === 0) {
            this.gameOver = true;
            this.winner = 'villagers';
            this.calculateMVPScores();
            return true;
        }
        
        if (aliveGhosts >= aliveVillagers) {
            this.gameOver = true;
            this.winner = 'ghosts';
            this.calculateMVPScores();
            return true;
        }
        
        return false;
    }

    switchPhase() {
        if (this.currentPhase === 'night') {
            this.currentPhase = 'discussion';
        } else if (this.currentPhase === 'discussion') {
            this.currentPhase = 'voting';
        } else if (this.currentPhase === 'voting') {
            this.currentPhase = 'night';
            this.round++;
            this.onRoundEnd();
            this.onNightStart();
            this.nightActions = {};
            this.processHauntTransformations();
        }
    }

    getPhaseTime() {
        switch(this.currentPhase) {
            case 'night': return this.nightTime;
            case 'discussion': return this.mode === 'quick-play' ? this.quickPlayTime : this.discussionTime;
            case 'voting': return this.votingTime;
            default: return 30;
        }
    }

    // ============ FORESEER INVESTIGATION LOGIC ============
    determineInvestigationResult(targetId) {
        const target = this.getPlayerById(targetId);
        if (!target) return false;
        
        // In 5-player games: 100% accurate
        if (this.playerCount === 5) {
            return ['ghost', 'spectre'].includes(target.role);
        }
        
        // In 10-player games: 70% accurate, Spectre haunt causes false positives
        let isEvil = ['ghost', 'spectre'].includes(target.role);
        
        // If target is haunted by Spectre, they appear evil (false positive for good players)
        if (target.isHaunted && !isEvil) {
            // 80% chance haunted player appears evil
            if (Math.random() < 0.8) {
                return true; // False positive - haunted player appears evil
            }
        }
        
        // Normal 70% accuracy
        if (!isEvil && Math.random() < 0.3) return true; // False positive
        if (isEvil && Math.random() < 0.2) return false; // False negative
        
        return isEvil;
    }

    // ============ MVP SYSTEM ============
    addContribution(playerId, action, points) {
        if (!playerId) return;
        if (!this.mvpScores[playerId]) this.mvpScores[playerId] = 0;
        this.mvpScores[playerId] += points;
        
        this.contributionLog.push({
            playerId, action, points,
            round: this.round, phase: this.currentPhase
        });
    }

    calculateMVPScores() {
        this.players.forEach(player => {
            if (player.isAlive) {
                this.addContribution(player.id, 'survival', 20);
            }
        });
    }

    getMVP() {
        let mvpId = null;
        let maxScore = -1;
        
        for (const [playerId, score] of Object.entries(this.mvpScores)) {
            if (score > maxScore) {
                maxScore = score;
                mvpId = playerId;
            }
        }
        
        return { player: this.getPlayerById(mvpId), score: maxScore };
    }

    getMVPRanking() {
        return Object.entries(this.mvpScores)
            .map(([playerId, score]) => ({
                player: this.getPlayerById(playerId),
                score: score
            }))
            .sort((a, b) => b.score - a.score);
    }

    // ============ FORESEER SYNERGY ============
    setForeseerIdentifiedVillager(playerId) {
        this.foreseerIdentifiedVillager = playerId;
    }

    getForeseerIdentifiedVillager() {
        return this.foreseerIdentifiedVillager;
    }

    clearForeseerIdentified() {
        this.foreseerIdentifiedVillager = null;
    }
    
    // ============ DEAD PLAYER CHECKS ============
    canPlayerChat(playerId) {
        const player = this.getPlayerById(playerId);
        return player && player.isAlive;
    }
    
    canPlayerVote(playerId) {
        const player = this.getPlayerById(playerId);
        return player && player.isAlive;
    }
}

const gameState = new GameState();