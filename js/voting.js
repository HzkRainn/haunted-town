// ============ VOTING PHASE LOGIC ============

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
        
        // Update game state
        this.gameState.currentPhase = 'voting';
        
        // Update UI
        this.ui.updatePhaseIndicator('VOTING 🗳️');
        this.ui.updateRound(this.gameState.round);
        this.ui.showVotingUI();
        this.ui.updateLobbyPlayers(this.gameState.players);
        this.ui.updatePlayerRoleInfo();
        
        // Set voting time
        this.gameState.timeRemaining = this.gameState.votingTime;
        this.ui.updateTimer(this.gameState.timeRemaining);
        
        // Add system message
        this.addSystemMessage('Time to vote! Choose who to eliminate from the town.');
        
        // Start voting timer
        this.startVotingTimer();
        
        // AI players vote after a short delay
        setTimeout(() => {
            this.aiVote();
        }, 2000 + Math.random() * 3000);
    }

    startVotingTimer() {
        if (this.gameState.timer) {
            clearInterval(this.gameState.timer);
        }
        
        this.gameState.timer = setInterval(() => {
            this.gameState.timeRemaining--;
            this.ui.updateTimer(this.gameState.timeRemaining);
            
            // Warning when time is running low
            if (this.gameState.timeRemaining <= 5) {
                this.ui.showUrgentTimer();
                
                if (this.gameState.timeRemaining === 3 && !this.playerVoted) {
                    this.addSystemMessage('⚠️ Hurry! Cast your vote or skip!');
                }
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
            p.id !== this.gameState.player.id && p.isAlive
        );
        
        for (const player of aiPlayersData) {
            if (this.votingComplete) return;
            
            const ai = new AIPlayer(player, this.gameState);
            const voteTarget = ai.decideVote();
            
            // Small delay between AI votes
            await this.sleep(500 + Math.random() * 1500);
            
            if (voteTarget) {
                this.castVote(player.id, voteTarget.id);
            } else {
                // AI skips vote
                this.castVote(player.id, null);
            }
            
            // Check if all voted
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
        
        const voter = this.gameState.players.find(p => p.id === voterId);
        if (!voter || !voter.isAlive || voter.hasVoted) return;
        
        voter.hasVoted = true;
        voter.voteTarget = targetId;
        
        // Count vote
        if (targetId !== null) {
            if (!this.votes[targetId]) {
                this.votes[targetId] = {
                    count: 0,
                    voters: []
                };
            }
            this.votes[targetId].count++;
            this.votes[targetId].voters.push(voterId);
            
            console.log(`${voter.name} voted for ${this.getPlayerName(targetId)}`);
        } else {
            console.log(`${voter.name} skipped voting`);
        }
        
        // Update UI
        this.ui.updateVoteCounts(this.votes);
        this.ui.markPlayerAsVoted(voterId);
    }

    playerVote(targetId) {
        if (this.votingComplete || this.playerVoted) return;
        
        this.playerVoted = true;
        this.castVote(this.gameState.player.id, targetId);
        
        // Show confirmation
        if (targetId) {
            const target = this.gameState.getPlayerById(targetId);
            this.ui.showActionFeedback(`You voted for ${target.name}`);
            this.addSystemMessage(`You voted for ${target.name}`);
        } else {
            this.ui.showActionFeedback('You skipped voting');
            this.addSystemMessage('You chose to skip voting');
        }
        
        // Check if all voted
        if (this.checkAllVoted()) {
            clearInterval(this.gameState.timer);
            this.gameState.timer = null;
            setTimeout(() => {
                this.processVotingResults();
            }, 1500);
        }
    }

    checkAllVoted() {
        const alivePlayers = this.gameState.getAlivePlayers();
        return alivePlayers.every(p => p.hasVoted);
    }

    processVotingResults() {
        if (this.votingComplete) return;
        this.votingComplete = true;
        
        console.log('Processing voting results...');
        
        // Find player with most votes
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
        
        // Handle ties (no elimination) or single elimination
        if (eliminatedPlayers.length === 1 && maxVotes > 0) {
            const eliminated = this.gameState.players.find(p => p.id === eliminatedPlayers[0]);
            
            if (eliminated) {
                // Check for extra life
                if (eliminated.extraLife) {
                    eliminated.extraLife = false;
                    this.ui.showVoteResult(
                        `${eliminated.name} had an extra life and survived elimination!`,
                        false
                    );
                    this.addSystemMessage(`✨ ${eliminated.name} was saved by their extra life!`);
                    
                    // Update AI knowledge
                    this.updateAIKnowledge(eliminated, false);
                } else {
                    eliminated.isAlive = false;
                    this.ui.showVoteResult(
                        `${eliminated.name} was eliminated by the town's vote!`,
                        true
                    );
                    this.addSystemMessage(`💀 ${eliminated.name} has been eliminated!`);
                    
                    // Reveal role
                    setTimeout(() => {
                        this.ui.revealRole(eliminated);
                    }, 1000);
                    
                    // Update AI knowledge
                    this.updateAIKnowledge(eliminated, true);
                }
            }
        } else if (eliminatedPlayers.length > 1) {
            this.ui.showVoteResult(
                'The vote was tied! No one was eliminated.',
                false
            );
            this.addSystemMessage('⚖️ The vote resulted in a tie. Everyone survives this round.');
        } else {
            this.ui.showVoteResult(
                'Not enough votes. No one was eliminated.',
                false
            );
            this.addSystemMessage('No decisive votes were cast. Everyone survives.');
        }
        
        // Update lobby players
        this.ui.updateLobbyPlayers(this.gameState.players);
        
        // Check game end
        if (this.gameState.checkGameEnd()) {
            setTimeout(() => {
                this.ui.showGameResult();
            }, 4000);
            return;
        }
        
        // Move to night phase
        setTimeout(() => {
            this.gameState.switchPhase();
            this.gameState.eliminatedTonight = [];
            
            // Start next night
            if (window.nightPhase) {
                window.nightPhase.startNight();
            }
        }, 4000);
    }

    updateAIKnowledge(eliminated, wasEliminated) {
        // Update AI knowledge based on elimination
        this.gameState.players.forEach(p => {
            if (p.id !== this.gameState.player.id && p.isAlive) {
                const ai = new AIPlayer(p, this.gameState);
                ai.updateKnowledge({
                    type: 'player_eliminated_by_vote',
                    player: eliminated,
                    wasEliminated: wasEliminated
                });
            }
        });
    }

    addSystemMessage(message) {
        // Add system message to discussion if chat is still visible
        const chatContainer = document.getElementById('chat-messages');
        if (chatContainer) {
            const messageElement = document.createElement('div');
            messageElement.className = 'chat-message system-message';
            messageElement.innerHTML = `
                <div class="message">${message}</div>
            `;
            chatContainer.appendChild(messageElement);
            
            setTimeout(() => {
                chatContainer.scrollTop = chatContainer.scrollHeight;
            }, 50);
        }
    }

    getPlayerName(playerId) {
        const player = this.gameState.players.find(p => p.id === playerId);
        return player ? player.name : 'Unknown';
    }

    sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}