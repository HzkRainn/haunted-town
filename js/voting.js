// ============ VOTING PHASE - DOMINANT SKIP VOTE ============

class VotingPhase {
    constructor(gameState, uiManager) {
        this.gameState = gameState;
        this.ui = uiManager;
        this.votes = {};
        this.skipVotes = 0; // Track skip votes
        this.votingComplete = false;
        this.playerVoted = false;
    }

    async startVoting() {
        console.log('Voting phase begins...');
        this.votingComplete = false;
        this.playerVoted = false;
        
        this.votes = {};
        this.skipVotes = 0;
        this.gameState.players.forEach(p => {
            if (p.isAlive) {
                p.hasVoted = false;
                p.voteTarget = null;
            }
        });
        
        this.gameState.currentPhase = 'voting';
        
        this.ui.updatePhaseIndicator('VOTING 🗳️');
        this.ui.updateRound(this.gameState.round);
        this.ui.showVotingUI();
        this.ui.updateLobbyPlayers(this.gameState.players);
        this.ui.updatePlayerRoleInfo();
        
        this.gameState.timeRemaining = this.gameState.votingTime;
        this.ui.updateTimer(this.gameState.timeRemaining);
        
        // If player is dead, auto-skip their vote
        if (!this.gameState.player.isAlive) {
            this.playerVoted = true;
            this.skipVotes++;
            console.log('Player is dead - auto skipping vote');
            setTimeout(() => {
                const isId = langManager.currentLanguage === 'id';
                this.ui.showActionFeedback(isId ? '💀 Kamu sudah mati, tidak bisa voting.' : '💀 You are dead, cannot vote.');
            }, 1000);
        }
        
        this.startVotingTimer();
        
        setTimeout(() => this.aiVote(), 2000 + Math.random() * 3000);
    }

    startVotingTimer() {
        if (this.gameState.timer) clearInterval(this.gameState.timer);
        
        this.gameState.timer = setInterval(() => {
            this.gameState.timeRemaining--;
            this.ui.updateTimer(this.gameState.timeRemaining);
            
            if (this.gameState.timeRemaining <= 5) {
                this.ui.showUrgentTimer();
            }
            
            if (this.gameState.timeRemaining <= 0) {
                clearInterval(this.gameState.timer);
                this.gameState.timer = null;
                if (!this.votingComplete) this.processVotingResults();
            }
        }, 1000);
    }

    async aiVote() {
        const aiPlayersData = this.gameState.players.filter(p => 
            p.id !== this.gameState.player.id && p.isAlive && p.isAI
        );
        
        for (const player of aiPlayersData) {
            if (this.votingComplete) return;
            
            const ai = new AIPlayer(player, this.gameState);
            const voteTarget = ai.decideVote();
            
            await this.sleep(500 + Math.random() * 1500);
            
            if (voteTarget) {
                this.castVote(player.id, voteTarget.id);
            } else {
                this.castVote(player.id, null); // Skip vote
            }
            
            if (this.checkAllVoted()) {
                clearInterval(this.gameState.timer);
                this.gameState.timer = null;
                await this.sleep(1000);
                this.processVotingResults();
                return;
            }
        }
    }

    castVote(voterId, targetId) {
        if (this.votingComplete) return;
        
        const voter = this.gameState.getPlayerById(voterId);
        if (!voter || !voter.isAlive || voter.hasVoted) return;
        
        voter.hasVoted = true;
        voter.voteTarget = targetId;
        
        if (targetId !== null) {
            if (!this.votes[targetId]) {
                this.votes[targetId] = { count: 0, voters: [] };
            }
            this.votes[targetId].count++;
            this.votes[targetId].voters.push(voterId);
        } else {
            // Skip vote
            this.skipVotes++;
        }
        
        this.ui.updateVoteCounts(this.votes);
        this.ui.markPlayerAsVoted(voterId);
    }

    playerVote(targetId) {
        // STRICT DEAD CHECK
        if (!this.gameState.player.isAlive) {
            const isId = langManager.currentLanguage === 'id';
            this.ui.showActionFeedback(isId ? '💀 Kamu sudah mati, tidak bisa voting!' : '💀 You are dead, cannot vote!');
            return;
        }
        if (this.votingComplete || this.playerVoted) return;
        
        this.playerVoted = true;
        
        if (targetId === null) {
            // Player chose to skip
            this.skipVotes++;
            this.gameState.player.hasVoted = true;
            this.gameState.player.voteTarget = null;
            this.ui.showSkipConfirmation();
        } else {
            this.castVote(this.gameState.player.id, targetId);
        }
        
        if (this.checkAllVoted()) {
            clearInterval(this.gameState.timer);
            this.gameState.timer = null;
            setTimeout(() => this.processVotingResults(), 1500);
        }
    }

    checkAllVoted() {
        return this.gameState.getAlivePlayers().every(p => p.hasVoted);
    }

    processVotingResults() {
        if (this.votingComplete) return;
        this.votingComplete = true;
        
        console.log('Processing voting results...');
        console.log(`Skip votes: ${this.skipVotes}, Player votes:`, this.votes);
        
        // Count total alive players who voted
        const totalVoters = this.gameState.getAlivePlayers().length;
        
        let maxVotes = 0;
        let eliminatedPlayers = [];
        
        for (const [playerId, voteData] of Object.entries(this.votes)) {
            if (voteData.count > maxVotes) {
                maxVotes = voteData.count;
                eliminatedPlayers = [playerId];
            } else if (voteData.count === maxVotes && voteData.count > 0) {
                eliminatedPlayers.push(playerId);
            }
        }
        
        // DOMINANT SKIP LOGIC: If skip votes > max player votes, skip wins
        if (this.skipVotes > maxVotes) {
            const isId = langManager.currentLanguage === 'id';
            this.ui.showVoteResult(
                isId ? 'Mayoritas memilih skip! Tidak ada yang dieliminasi.' : 'Majority chose to skip! No one was eliminated.',
                false
            );
            this.ui.updateLobbyPlayers(this.gameState.players);
            
            if (this.gameState.checkGameEnd()) {
                setTimeout(() => this.ui.showGameResult(), 4000);
                return;
            }
            
            setTimeout(() => {
                this.gameState.switchPhase();
                this.gameState.eliminatedTonight = [];
                if (window.nightPhase) window.nightPhase.startNight();
            }, 4000);
            return;
        }
        
        // If skip votes equal to max votes, also skip (tie with skip)
        if (this.skipVotes === maxVotes && maxVotes > 0) {
            const isId = langManager.currentLanguage === 'id';
            this.ui.showVoteResult(
                isId ? 'Voting seimbang dengan skip! Tidak ada yang dieliminasi.' : 'Vote tied with skip! No one was eliminated.',
                false
            );
            this.ui.updateLobbyPlayers(this.gameState.players);
            
            if (this.gameState.checkGameEnd()) {
                setTimeout(() => this.ui.showGameResult(), 4000);
                return;
            }
            
            setTimeout(() => {
                this.gameState.switchPhase();
                this.gameState.eliminatedTonight = [];
                if (window.nightPhase) window.nightPhase.startNight();
            }, 4000);
            return;
        }
        
        // MVP tracking for correct votes
        if (eliminatedPlayers.length === 1 && maxVotes > 0) {
            const eliminated = this.gameState.getPlayerById(eliminatedPlayers[0]);
            const isEvil = ['ghost', 'spectre'].includes(eliminated?.role);
            
            for (const [playerId, voteData] of Object.entries(this.votes)) {
                if (voteData.voters) {
                    voteData.voters.forEach(voterId => {
                        const voter = this.gameState.getPlayerById(voterId);
                        if (voter && voter.isAlive) {
                            const voterIsGood = ['villager', 'foreseer', 'guardian_angel', 'protector', 'village_chief'].includes(voter.role);
                            if ((voterIsGood && isEvil) || (!voterIsGood && !isEvil)) {
                                this.gameState.addContribution(voterId, 'correct_vote', 25);
                            } else {
                                this.gameState.addContribution(voterId, 'wrong_vote', -10);
                            }
                        }
                    });
                }
            }
        }
        
        // Handle results
        if (eliminatedPlayers.length === 1 && maxVotes > 0) {
            const eliminated = this.gameState.getPlayerById(eliminatedPlayers[0]);
            
            if (eliminated) {
                if (eliminated.extraLife) {
                    eliminated.extraLife = false;
                    const isId = langManager.currentLanguage === 'id';
                    this.ui.showVoteResult(
                        isId ? `${eliminated.name} memiliki nyawa tambahan dan selamat!` : `${eliminated.name} had an extra life and survived!`,
                        false
                    );
                } else {
                    eliminated.isAlive = false;
                    const isId = langManager.currentLanguage === 'id';
                    this.ui.showVoteResult(
                        isId ? `${eliminated.name} dieliminasi oleh voting kota!` : `${eliminated.name} was eliminated!`,
                        true
                    );
                    
                    setTimeout(() => this.ui.revealRole(eliminated), 1000);
                    
                    if (['ghost', 'spectre'].includes(eliminated.role)) {
                        const voteData = this.votes[eliminated.id];
                        if (voteData && voteData.voters) {
                            voteData.voters.forEach(voterId => {
                                const voter = this.gameState.getPlayerById(voterId);
                                if (voter && ['villager', 'foreseer', 'guardian_angel', 'protector', 'village_chief'].includes(voter.role)) {
                                    this.gameState.addContribution(voterId, 'eliminated_evil', 15);
                                }
                            });
                        }
                    }
                }
            }
        } else if (eliminatedPlayers.length > 1) {
            const isId = langManager.currentLanguage === 'id';
            this.ui.showVoteResult(
                isId ? 'Voting seri! Tidak ada yang dieliminasi.' : 'The vote was tied! No one was eliminated.',
                false
            );
        } else {
            const isId = langManager.currentLanguage === 'id';
            this.ui.showVoteResult(
                isId ? 'Suara tidak cukup. Tidak ada yang dieliminasi.' : 'Not enough votes. No one was eliminated.',
                false
            );
        }
        
        this.ui.updateLobbyPlayers(this.gameState.players);
        
        if (this.gameState.checkGameEnd()) {
            setTimeout(() => this.ui.showGameResult(), 4000);
            return;
        }
        
        setTimeout(() => {
            this.gameState.switchPhase();
            this.gameState.eliminatedTonight = [];
            if (window.nightPhase) window.nightPhase.startNight();
        }, 4000);
    }

    sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}