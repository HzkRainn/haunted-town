// ============ GAME STATE MANAGEMENT ============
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
            protectionType: null, // 'shield' or 'extraLife'
            extraLife: false,
            isInfected: false, // For Spectre's infection
            infectedBy: null,
            promotedBy: null
        };

        this.players = []; // All players including AI
        this.currentPhase = 'night'; // 'night', 'discussion', 'voting'
        this.round = 1;
        this.mode = null; // 'vs-ai', 'campaign', 'quick-play'
        this.playerCount = 5;
        this.discussionTime = 85; // Default for campaign (1m 25s)
        this.quickPlayTime = 35; // For quick play
        this.nightTime = 30;
        this.votingTime = 20;
        this.timer = null;
        this.timeRemaining = 0;
        this.eliminatedTonight = [];
        this.spectreCooldown = 0;
        this.guardianAngelCooldowns = {
            shield: 0,
            extraLife: 0
        };
        this.guardianAngelUsedThisRound = {
            shield: false,
            extraLife: false
        };
        this.villageChiefUsed = false;
        this.nightActions = {}; // Track night actions
        this.discussionMessages = [];
        this.gameOver = false;
        this.winner = null;
        this.playerActionDone = false;
    }

    reset() {
        // Keep player profile info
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
            promotedBy: null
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
        this.guardianAngelCooldowns = { shield: 0, extraLife: 0 };
        this.guardianAngelUsedThisRound = { shield: false, extraLife: false };
        this.villageChiefUsed = false;
        this.playerActionDone = false;
        this.stopTimer();
    }

    stopTimer() {
        if (this.timer) {
            clearInterval(this.timer);
            this.timer = null;
        }
    }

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
            ['villager', 'prophet', 'guardian_angel', 'protector', 'village_chief'].includes(p.role) && 
            p.isAlive
        );
    }

    getPlayerById(id) {
        return this.players.find(p => p.id === id);
    }

    checkGameEnd() {
        const aliveGhosts = this.players.filter(p => 
            ['ghost', 'spectre'].includes(p.role) && p.isAlive
        ).length;
        
        const aliveVillagers = this.getVillagers().length;
        
        if (aliveGhosts === 0) {
            this.gameOver = true;
            this.winner = 'villagers';
            return true;
        }
        
        if (aliveGhosts >= aliveVillagers) {
            this.gameOver = true;
            this.winner = 'ghosts';
            return true;
        }
        
        // Check infected players transforming
        this.processPendingTransformations();
        
        return false;
    }

    processPendingTransformations() {
        // Transform infected players after 1 round
        const readyToTransform = this.players.filter(p => 
            p.isAlive && p.isInfected && !p.transformationPending
        );
        
        for (const player of readyToTransform) {
            player.transformationPending = true;
            // They will transform at the start of next night
        }
        
        // Transform those who were infected last round
        const transforming = this.players.filter(p => 
            p.isAlive && p.isInfected && p.transformationPending && 
            p.infectedRound < this.round
        );
        
        for (const player of transforming) {
            console.log(`${player.name} has transformed into a ghost!`);
            player.role = 'ghost';
            player.isInfected = false;
            player.transformationPending = false;
            player.infectedBy = null;
        }
    }

    switchPhase() {
        if (this.currentPhase === 'night') {
            this.currentPhase = 'discussion';
            this.playerActionDone = false;
            this.guardianAngelUsedThisRound = { shield: false, extraLife: false };
        } else if (this.currentPhase === 'discussion') {
            this.currentPhase = 'voting';
        } else if (this.currentPhase === 'voting') {
            this.currentPhase = 'night';
            this.round++;
            this.playerActionDone = false;
            this.guardianAngelUsedThisRound = { shield: false, extraLife: false };
            this.nightActions = {};
            
            // Process infection transformations
            this.processPendingTransformations();
            
            // Decrease cooldowns
            if (this.spectreCooldown > 0) {
                this.spectreCooldown--;
            }
            if (this.guardianAngelCooldowns.shield > 0) {
                this.guardianAngelCooldowns.shield--;
            }
            if (this.guardianAngelCooldowns.extraLife > 0) {
                this.guardianAngelCooldowns.extraLife--;
            }
        }
    }

    getPhaseTime() {
        switch(this.currentPhase) {
            case 'night':
                return this.nightTime;
            case 'discussion':
                return this.mode === 'quick-play' ? this.quickPlayTime : this.discussionTime;
            case 'voting':
                return this.votingTime;
            default:
                return 30;
        }
    }
}

// Global game state instance
const gameState = new GameState();