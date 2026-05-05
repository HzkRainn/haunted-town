// ============ DISCUSSION PHASE LOGIC ============

class DiscussionPhase {
    constructor(gameState, uiManager) {
        this.gameState = gameState;
        this.ui = uiManager;
        this.aiPlayers = [];
        this.messageInterval = null;
        this.chatContainer = null;
        this.chatInput = null;
        this.sendButton = null;
        this.discussionEnded = false;
    }

    async startDiscussion() {
        console.log('Discussion phase begins...');
        this.discussionEnded = false;
        
        // Update game state
        this.gameState.currentPhase = 'discussion';
        this.gameState.discussionMessages = [];
        this.gameState.player.hasVoted = false;
        this.gameState.player.voteTarget = null;
        
        // Update UI
        this.ui.updatePhaseIndicator('DISCUSSION 💬');
        this.ui.updateRound(this.gameState.round);
        this.ui.showDiscussionUI();
        this.ui.updateLobbyPlayers(this.gameState.players);
        this.ui.updatePlayerRoleInfo();
        
        // Clear any existing intervals
        if (this.messageInterval) {
            clearInterval(this.messageInterval);
        }
        
        // Setup chat interface
        this.setupChatInterface();
        
        // Determine discussion time based on mode
        let discussionTime;
        if (this.gameState.mode === 'quick-play') {
            discussionTime = this.gameState.quickPlayTime;
        } else {
            discussionTime = this.gameState.discussionTime;
        }
        
        this.gameState.timeRemaining = discussionTime;
        this.ui.updateTimer(this.gameState.timeRemaining);
        
        // Show timer bar
        this.ui.showTimerBar(discussionTime);
        
        // Add system message
        this.addSystemMessage('Discussion has started. Share your thoughts!');
        
        // Start AI discussions
        this.startAIDiscussions();
        
        // Start countdown
        this.startDiscussionTimer();
        
        // AI makes opening statements
        setTimeout(() => {
            this.makeAIOpeningStatements();
        }, 2000);
    }

    setupChatInterface() {
        // Remove existing discussion chat if any
        const existingChat = document.getElementById('discussion-chat');
        if (existingChat) {
            existingChat.classList.remove('hidden');
        }
        
        // Get references
        this.chatContainer = document.getElementById('chat-messages');
        this.chatInput = document.getElementById('chat-input');
        this.sendButton = document.getElementById('send-message');
        
        // Clear previous messages
        if (this.chatContainer) {
            this.chatContainer.innerHTML = '';
        }
        
        // Enable chat input
        if (this.chatInput) {
            this.chatInput.disabled = false;
            this.chatInput.value = '';
            this.chatInput.focus();
        }
        
        if (this.sendButton) {
            this.sendButton.disabled = false;
        }
        
        // Setup event listeners
        this.setupChatListeners();
    }

    setupChatListeners() {
        if (this.sendButton && this.chatInput) {
            // Remove old listeners by cloning
            const newSendButton = this.sendButton.cloneNode(true);
            this.sendButton.parentNode.replaceChild(newSendButton, this.sendButton);
            this.sendButton = newSendButton;
            
            const newChatInput = this.chatInput.cloneNode(true);
            this.chatInput.parentNode.replaceChild(newChatInput, this.chatInput);
            this.chatInput = newChatInput;
            
            // Add new listeners
            this.sendButton.addEventListener('click', () => {
                this.sendPlayerMessage();
            });
            
            this.chatInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    this.sendPlayerMessage();
                }
            });
        }
    }

    sendPlayerMessage() {
        if (this.discussionEnded) return;
        if (!this.chatInput) return;
        
        const message = this.chatInput.value.trim();
        if (message) {
            this.addDiscussionMessage(this.gameState.player, message);
            this.chatInput.value = '';
            this.chatInput.focus();
        }
    }

    startDiscussionTimer() {
        if (this.gameState.timer) {
            clearInterval(this.gameState.timer);
        }
        
        this.gameState.timer = setInterval(() => {
            this.gameState.timeRemaining--;
            this.ui.updateTimer(this.gameState.timeRemaining);
            this.ui.updateTimerBar(this.gameState.timeRemaining);
            
            // Warning when time is running low
            if (this.gameState.timeRemaining <= 10) {
                this.ui.showUrgentTimer();
                
                if (this.gameState.timeRemaining === 5) {
                    this.addSystemMessage('⚠️ 5 seconds remaining! Wrap up your discussions.');
                }
            }
            
            if (this.gameState.timeRemaining <= 0) {
                clearInterval(this.gameState.timer);
                this.gameState.timer = null;
                
                if (!this.discussionEnded) {
                    this.endDiscussion();
                }
            }
        }, 1000);
    }

    startAIDiscussions() {
        // Initialize AI players for discussion
        const aiPlayersData = this.gameState.players.filter(p => 
            p.id !== this.gameState.player.id && p.isAlive
        );
        
        this.aiPlayers = aiPlayersData.map(p => {
            const ai = new AIPlayer(p, this.gameState);
            // Update AI knowledge based on recent events
            if (this.gameState.eliminatedTonight.length > 0) {
                ai.updateKnowledge({
                    type: 'player_killed',
                    players: this.gameState.eliminatedTonight
                });
            }
            return ai;
        });
        
        // AI players speak at random intervals
        this.messageInterval = setInterval(() => {
            if (this.discussionEnded) return;
            if (this.aiPlayers.length === 0) return;
            
            const randomAI = this.aiPlayers[Math.floor(Math.random() * this.aiPlayers.length)];
            const messages = randomAI.generateDiscussionMessage();
            
            // Send one or two messages
            const messageCount = Math.random() < 0.3 ? 2 : 1;
            for (let i = 0; i < messageCount; i++) {
                if (messages[i]) {
                    this.addDiscussionMessage(randomAI.data, messages[i]);
                }
            }
        }, 4000 + Math.random() * 4000);
    }

    async makeAIOpeningStatements() {
        // Have some AI players make opening statements
        const speakersCount = Math.min(3, this.aiPlayers.length);
        const shuffled = [...this.aiPlayers].sort(() => Math.random() - 0.5);
        
        for (let i = 0; i < speakersCount; i++) {
            if (this.discussionEnded) break;
            
            await this.sleep(2000);
            const ai = shuffled[i];
            const messages = ai.generateDiscussionMessage();
            if (messages.length > 0) {
                this.addDiscussionMessage(ai.data, messages[0]);
            }
        }
    }

    addDiscussionMessage(player, message) {
        const chatMessage = {
            player: player,
            message: message,
            timestamp: Date.now(),
            isPlayer: player.id === this.gameState.player.id
        };
        
        this.gameState.discussionMessages.push(chatMessage);
        
        // Add to chat UI
        if (this.chatContainer) {
            const messageElement = document.createElement('div');
            messageElement.className = 'chat-message';
            
            if (chatMessage.isPlayer) {
                messageElement.classList.add('player-message');
            }
            
            messageElement.innerHTML = `
                <div class="speaker">${player.avatar || '👤'} ${player.name}</div>
                <div class="message">${this.escapeHtml(message)}</div>
            `;
            
            this.chatContainer.appendChild(messageElement);
            
            // Smooth scroll to bottom
            setTimeout(() => {
                this.chatContainer.scrollTop = this.chatContainer.scrollHeight;
            }, 50);
        }
    }

    addSystemMessage(message) {
        if (this.chatContainer) {
            const messageElement = document.createElement('div');
            messageElement.className = 'chat-message system-message';
            messageElement.innerHTML = `
                <div class="message">${message}</div>
            `;
            this.chatContainer.appendChild(messageElement);
            
            setTimeout(() => {
                this.chatContainer.scrollTop = this.chatContainer.scrollHeight;
            }, 50);
        }
    }

    endDiscussion() {
        if (this.discussionEnded) return;
        this.discussionEnded = true;
        
        // Stop AI discussions
        if (this.messageInterval) {
            clearInterval(this.messageInterval);
            this.messageInterval = null;
        }
        
        console.log('Discussion ended. Moving to voting phase...');
        
        // Add system message
        this.addSystemMessage('⚖️ Discussion time is over! Prepare to vote.');
        this.addSystemMessage('Choose wisely... The fate of the town depends on your decision.');
        
        // Disable chat input
        if (this.chatInput) {
            this.chatInput.disabled = true;
            this.chatInput.placeholder = 'Discussion has ended...';
        }
        if (this.sendButton) {
            this.sendButton.disabled = true;
        }
        
        // Hide discussion after a moment
        setTimeout(() => {
            const discussionChat = document.getElementById('discussion-chat');
            if (discussionChat) {
                discussionChat.classList.add('hidden');
            }
        }, 2000);
        
        // Move to voting phase
        setTimeout(() => {
            this.gameState.switchPhase();
            if (window.votingPhase) {
                window.votingPhase.startVoting();
            }
        }, 2500);
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}