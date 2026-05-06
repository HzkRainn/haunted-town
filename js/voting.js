// ============ VOTING PHASE - MVP TRACKING ============

class VotingPhase {
    constructor(gameState, uiManager) {
        this.gameState = gameState;
        this.ui = uiManager;
        this.votes = {};
        this.votingComplete = false;
        this.playerVoted = false;
    }

    async startVoting() {
        console.log('Voting phase begins...');
        this.votingComplete = false;
        this.playerVoted = false;
        
        // Reset votes
        this.votes = {};
        this.gameState.players.forEach(p => {
            if (p.isAlive) {
                p.hasVoted = false;
                p.voteTarget = null;
            }
        });
        
        this.gameState.currentPhase = 'voting';
        
        // Update UI
        this.ui.updatePhaseIndicator('VOTING 🗳️');
        this.ui.updateRound(this.gameState.round);
        this.ui.showVotingUI();
        this.ui.updateLobbyPlayers(this.gameState.players);
        this.ui.updatePlayerRoleInfo();
        
        this.gameState.timeRemaining = this.gameState.votingTime;
        this.ui.updateTimer(this.gameState.timeRemaining);
        
        // Start timer
        this.startVotingTimer();
        
        // AI votes
        setTimeout(() => {
            this.aiVote();
        }, 2000 + Math.random() * 3000);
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
                
                if (!this.votingComplete) {
                    this.processVotingResults();
                }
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
                this.castVote(player.id, null);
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
        }
        
        this.ui.updateVoteCounts(this.votes);
        this.ui.markPlayerAsVoted(voterId);
    }

    playerVote(targetId) {
        if (this.votingComplete || this.playerVoted) return;
        
        this.playerVoted = true;
        this.castVote(this.gameState.player.id, targetId);
        
        if (targetId) {
            const target = this.gameState.getPlayerById(targetId);
            this.ui.showActionFeedback(
                langManager.currentLanguage === 'id' ? 
                `Kamu memvoting ${target.name}` : 
                `You voted for ${target.name}`
            );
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
        
        // Track correct votes for MVP
        if (eliminatedPlayers.length === 1 && maxVotes > 0) {
            const eliminated = this.gameState.getPlayerById(eliminatedPlayers[0]);
            const isEvil = ['ghost', 'spectre'].includes(eliminated?.role);
            
            // Track who voted correctly
            for (const [playerId, voteData] of Object.entries(this.votes)) {
                if (voteData.voters) {
                    voteData.voters.forEach(voterId => {
                        const voter = this.gameState.getPlayerById(voterId);
                        if (voter && voter.isAlive) {
                            if (isEvil && ['villager', 'foreseer', 'guardian_angel', 'protector', 'village_chief'].includes(voter.role)) {
                                // Good player voted for evil - CORRECT
                                this.gameState.addContribution(voterId, 'correct_vote', 25);
                            } else if (!isEvil && ['ghost', 'spectre'].includes(voter.role)) {
                                // Evil player voted for good - CORRECT for evil
                                this.gameState.addContribution(voterId, 'correct_vote', 25);
                            } else if (isEvil && ['ghost', 'spectre'].includes(voter.role)) {
                                // Evil voted for evil - WRONG
                                this.gameState.addContribution(voterId, 'wrong_vote', -10);
                            } else if (!isEvil && ['villager', 'foreseer', 'guardian_angel', 'protector', 'village_chief'].includes(voter.role)) {
                                // Good voted for good - WRONG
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
                    this.ui.showVoteResult(
                        langManager.currentLanguage === 'id' ?
                        `${eliminated.name} memiliki nyawa tambahan dan selamat!` :
                        `${eliminated.name} had an extra life and survived!`,
                        false
                    );
                } else {
                    eliminated.isAlive = false;
                    this.ui.showVoteResult(
                        langManager.currentLanguage === 'id' ?
                        `${eliminated.name} dieliminasi oleh voting kota!` :
                        `${eliminated.name} was eliminated by the town's vote!`,
                        true
                    );
                    
                    setTimeout(() => this.ui.revealRole(eliminated), 1000);
                    
                    // Bonus for being eliminated if evil
                    if (['ghost', 'spectre'].includes(eliminated.role)) {
                        // Find who voted for them and give bonus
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
            this.ui.showVoteResult(
                langManager.currentLanguage === 'id' ?
                'Voting seri! Tidak ada yang dieliminasi.' :
                'The vote was tied! No one was eliminated.',
                false
            );
        } else {
            this.ui.showVoteResult(
                langManager.currentLanguage === 'id' ?
                'Suara tidak cukup. Tidak ada yang dieliminasi.' :
                'Not enough votes. No one was eliminated.',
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