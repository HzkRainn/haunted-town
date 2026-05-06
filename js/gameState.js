// ============ GAME STATE MANAGEMENT - MVP SYSTEM & BALANCE ============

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
            isInfected: false,
            infectedBy: null,
            promotedBy: null,
            // Skill tracking
            skillUsedThisRound: false,
            instantPredictUsed: false, // For Foreseer's instant predict
            promotionCount: 0 // For Village Chief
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
        
        // Cooldowns - UPDATED: All roles have at least 1 round cooldown
        this.spectreCooldown = 0;
        this.ghostCooldown = {}; // Per player cooldown
        this.guardianAngelCooldowns = {
            shield: 0,
            extraLife: 0
        };
        this.guardianAngelUsedThisRound = {
            shield: false,
            extraLife: false
        };
        this.protectorCooldown = {}; // Per player cooldown
        this.foreseerCooldown = {}; // Per player cooldown
        this.villageChiefUsed = false;
        this.villageChiefMaxPromotions = 1; // Default for 5 players
        this.villageChiefPromotionCount = 0;
        
        this.nightActions = {};
        this.discussionMessages = [];
        this.gameOver = false;
        this.winner = null;
        
        // MVP System
        this.mvpScores = {}; // Player ID -> score
        this.contributionLog = []; // Log semua kontribusi
        
        // Foreseer-Village Chief synergy
        this.foreseerIdentifiedVillager = null; // Player ID yang di-identify oleh foreseer
        this.hasVillageChief = false;
        this.hasForeseer = false;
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
            isInfected: false,
            infectedBy: null,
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
        this.spectreCooldown = 0;
        this.ghostCooldown = {};
        this.guardianAngelCooldowns = { shield: 0, extraLife: 0 };
        this.guardianAngelUsedThisRound = { shield: false, extraLife: false };
        this.protectorCooldown = {};
        this.foreseerCooldown = {};
        this.villageChiefUsed = false;
        this.villageChiefPromotionCount = 0;
        this.mvpScores = {};
        this.contributionLog = [];
        this.foreseerIdentifiedVillager = null;
        this.hasVillageChief = false;
        this.hasForeseer = false;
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
        return this.players.find(p => p.role === 'spectre' && p.isAlive);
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

    // ============ COOLDOWN CHECKS - UPDATED ============
    canGhostAct(playerId) {
        return !this.ghostCooldown[playerId] || this.ghostCooldown[playerId] <= 0;
    }

    canSpectreAct() {
        return this.spectreCooldown <= 0;
    }

    canForeseerInvestigate(playerId) {
        return !this.foreseerCooldown[playerId] || this.foreseerCooldown[playerId] <= 0;
    }

    canForeseerInstantPredict(playerId) {
        // Only available if Village Chief exists and Foreseer hasn't used it yet
        const player = this.getPlayerById(playerId);
        return player && player.role === 'foreseer' && !player.instantPredictUsed && this.hasVillageChief;
    }

    canGuardianAngelShield() {
        return this.guardianAngelCooldowns.shield <= 0 && !this.guardianAngelUsedThisRound.shield;
    }

    canGuardianAngelExtraLife() {
        return this.guardianAngelCooldowns.extraLife <= 0 && !this.guardianAngelUsedThisRound.extraLife;
    }

    canProtectorAct(playerId) {
        return !this.protectorCooldown[playerId] || this.protectorCooldown[playerId] <= 0;
    }

    canVillageChiefPromote() {
        if (this.playerCount === 5) {
            return this.villageChiefPromotionCount < 1;
        } else if (this.playerCount === 10) {
            return this.villageChiefPromotionCount < 2;
        }
        return false;
    }

    // ============ SET COOLDOWNS ============
    setGhostCooldown(playerId) {
        this.ghostCooldown[playerId] = 1; // 1 round cooldown
    }

    setSpectreCooldown() {
        this.spectreCooldown = 2;
    }

    setForeseerCooldown(playerId) {
        this.foreseerCooldown[playerId] = 1; // 1 round cooldown
    }

    setProtectorCooldown(playerId) {
        this.protectorCooldown[playerId] = 1; // 1 round cooldown
    }

    setGuardianAngelShieldCooldown() {
        this.guardianAngelCooldowns.shield = 2;
        this.guardianAngelUsedThisRound.shield = true;
    }

    setGuardianAngelExtraLifeCooldown() {
        this.guardianAngelCooldowns.extraLife = 2;
        this.guardianAngelUsedThisRound.extraLife = true;
    }

    useVillageChiefPromotion() {
        this.villageChiefPromotionCount++;
        if ((this.playerCount === 5 && this.villageChiefPromotionCount >= 1) ||
            (this.playerCount === 10 && this.villageChiefPromotionCount >= 2)) {
            this.villageChiefUsed = true;
        }
    }

    // ============ DECREASE COOLDOWNS ============
    decreaseCooldowns() {
        // Ghost cooldowns
        for (const playerId in this.ghostCooldown) {
            if (this.ghostCooldown[playerId] > 0) this.ghostCooldown[playerId]--;
        }
        
        // Spectre cooldown
        if (this.spectreCooldown > 0) this.spectreCooldown--;
        
        // Guardian Angel cooldowns
        if (this.guardianAngelCooldowns.shield > 0) this.guardianAngelCooldowns.shield--;
        if (this.guardianAngelCooldowns.extraLife > 0) this.guardianAngelCooldowns.extraLife--;
        
        // Protector cooldowns
        for (const playerId in this.protectorCooldown) {
            if (this.protectorCooldown[playerId] > 0) this.protectorCooldown[playerId]--;
        }
        
        // Foreseer cooldowns
        for (const playerId in this.foreseerCooldown) {
            if (this.foreseerCooldown[playerId] > 0) this.foreseerCooldown[playerId]--;
        }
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
        
        this.processPendingTransformations();
        return false;
    }

    processPendingTransformations() {
        const readyToTransform = this.players.filter(p => 
            p.isAlive && p.isInfected && !p.transformationPending
        );
        
        for (const player of readyToTransform) {
            player.transformationPending = true;
        }
        
        const transforming = this.players.filter(p => 
            p.isAlive && p.isInfected && p.transformationPending && 
            p.infectedRound < this.round
        );
        
        for (const player of transforming) {
            player.role = 'ghost';
            player.isInfected = false;
            player.transformationPending = false;
            player.infectedBy = null;
            this.addContribution(player.infectedBy, 'infection_transform', 30);
        }
    }

    switchPhase() {
        if (this.currentPhase === 'night') {
            this.currentPhase = 'discussion';
            this.guardianAngelUsedThisRound = { shield: false, extraLife: false };
            this.player.skillUsedThisRound = false;
        } else if (this.currentPhase === 'discussion') {
            this.currentPhase = 'voting';
        } else if (this.currentPhase === 'voting') {
            this.currentPhase = 'night';
            this.round++;
            this.guardianAngelUsedThisRound = { shield: false, extraLife: false };
            this.player.skillUsedThisRound = false;
            this.nightActions = {};
            this.processPendingTransformations();
            this.decreaseCooldowns();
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

    // ============ MVP SYSTEM ============
    addContribution(playerId, action, points) {
        if (!playerId) return;
        
        if (!this.mvpScores[playerId]) {
            this.mvpScores[playerId] = 0;
        }
        
        this.mvpScores[playerId] += points;
        
        this.contributionLog.push({
            playerId: playerId,
            action: action,
            points: points,
            round: this.round,
            phase: this.currentPhase
        });
        
        console.log(`MVP: ${this.getPlayerById(playerId)?.name} +${points} pts (${action})`);
    }

    calculateMVPScores() {
        // Bonus points based on survival
        this.players.forEach(player => {
            if (player.isAlive) {
                // Surviving players get bonus
                this.addContribution(player.id, 'survival', 20);
            }
            
            // Correct votes bonus
            if (player.role && ['villager', 'foreseer', 'guardian_angel', 'protector', 'village_chief'].includes(player.role)) {
                // Good players who voted correctly get bonus (calculated during voting)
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
        
        return {
            player: this.getPlayerById(mvpId),
            score: maxScore
        };
    }

    getMVPRanking() {
        const ranking = Object.entries(this.mvpScores)
            .map(([playerId, score]) => ({
                player: this.getPlayerById(playerId),
                score: score
            }))
            .sort((a, b) => b.score - a.score);
        
        return ranking;
    }

    // ============ FORESEER-VILLAGE CHIEF SYNERGY ============
    setForeseerIdentifiedVillager(playerId) {
        this.foreseerIdentifiedVillager = playerId;
        console.log(`Foreseer identified ${this.getPlayerById(playerId)?.name} as a villager`);
    }

    getForeseerIdentifiedVillager() {
        return this.foreseerIdentifiedVillager;
    }

    clearForeseerIdentified() {
        this.foreseerIdentifiedVillager = null;
    }
}

// Global game state instance
const gameState = new GameState();