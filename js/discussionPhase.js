// ============ DISCUSSION PHASE - DEAD CHAT RESTRICTION FIX ============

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
        this.lastMessages = [];
    }

    async startDiscussion() {
        console.log('Discussion phase begins...');
        this.discussionEnded = false;
        
        this.gameState.currentPhase = 'discussion';
        this.gameState.discussionMessages = [];
        this.gameState.player.hasVoted = false;
        this.gameState.player.voteTarget = null;
        
        this.ui.updatePhaseIndicator('DISCUSSION 💬');
        this.ui.updateRound(this.gameState.round);
        this.ui.showDiscussionUI();
        this.ui.updateLobbyPlayers(this.gameState.players);
        this.ui.updatePlayerRoleInfo();
        
        if (this.messageInterval) clearInterval(this.messageInterval);
        
        this.setupChatInterface();
        
        let discussionTime = this.gameState.mode === 'quick-play' ? 
            this.gameState.quickPlayTime : this.gameState.discussionTime;
        
        this.gameState.timeRemaining = discussionTime;
        this.ui.updateTimer(this.gameState.timeRemaining);
        this.ui.showTimerBar(discussionTime);
        
        const isId = langManager.currentLanguage === 'id';
        this.addSystemMessage(isId ? 'Diskusi dimulai! Bagikan pendapatmu!' : 'Discussion has started. Share your thoughts!');
        
        // DEAD PLAYER CHECK - Cannot chat
        if (!this.gameState.player.isAlive) {
            this.addSystemMessage(isId ? '💀 Kamu sudah mati dan tidak bisa berpartisipasi dalam diskusi.' : '💀 You are dead and cannot participate in discussions.');
            if (this.chatInput) {
                this.chatInput.disabled = true;
                this.chatInput.placeholder = isId ? 'Kamu sudah mati...' : 'You are dead...';
                this.chatInput.style.opacity = '0.4';
                this.chatInput.style.cursor = 'not-allowed';
            }
            if (this.sendButton) {
                this.sendButton.disabled = true;
                this.sendButton.style.opacity = '0.4';
                this.sendButton.style.cursor = 'not-allowed';
            }
        }
        
        // Start AI discussions (only alive AIs)
        this.startAIDiscussions();
        
        this.startDiscussionTimer();
        
        setTimeout(() => this.makeAIOpeningStatements(), 2000);
    }

    setupChatInterface() {
        const existingChat = document.getElementById('discussion-chat');
        if (existingChat) existingChat.classList.remove('hidden');
        
        this.chatContainer = document.getElementById('chat-messages');
        this.chatInput = document.getElementById('chat-input');
        this.sendButton = document.getElementById('send-message');
        
        if (this.chatContainer) this.chatContainer.innerHTML = '';
        
        const isDead = !this.gameState.player.isAlive;
        
        if (this.chatInput) {
            this.chatInput.disabled = isDead;
            this.chatInput.value = '';
            this.chatInput.style.opacity = isDead ? '0.4' : '1';
            this.chatInput.style.cursor = isDead ? 'not-allowed' : 'text';
            if (!isDead) {
                setTimeout(() => this.chatInput.focus(), 500);
            }
        }
        
        if (this.sendButton) {
            this.sendButton.disabled = isDead;
            this.sendButton.style.opacity = isDead ? '0.4' : '1';
            this.sendButton.style.cursor = isDead ? 'not-allowed' : 'pointer';
        }
        
        this.setupChatListeners();
    }

    setupChatListeners() {
        if (this.sendButton && this.chatInput) {
            const newSendButton = this.sendButton.cloneNode(true);
            this.sendButton.parentNode.replaceChild(newSendButton, this.sendButton);
            this.sendButton = newSendButton;
            
            const newChatInput = this.chatInput.cloneNode(true);
            this.chatInput.parentNode.replaceChild(newChatInput, this.chatInput);
            this.chatInput = newChatInput;
            
            this.sendButton.addEventListener('click', () => this.sendPlayerMessage());
            
            this.chatInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') this.sendPlayerMessage();
            });
        }
    }

    sendPlayerMessage() {
        // STRICT DEAD CHECK - Cannot send message if dead
        if (!this.gameState.player.isAlive) {
            console.log('Dead player attempted to chat - blocked');
            return;
        }
        if (this.discussionEnded) return;
        if (!this.chatInput) return;
        
        const message = this.chatInput.value.trim();
        if (message) {
            this.addDiscussionMessage(this.gameState.player, message, true);
            this.chatInput.value = '';
            this.chatInput.focus();
            
            this.lastMessages.push({
                playerId: this.gameState.player.id,
                playerName: this.gameState.player.name,
                message: message,
                timestamp: Date.now()
            });
            
            if (window.game && window.game.isOnlineMode && multiplayerManager) {
                multiplayerManager.sendChatMessage(message);
            }
            
            if (this.lastMessages.length > 10) {
                this.lastMessages = this.lastMessages.slice(-10);
            }
        }
    }

    addRemoteMessage(data) {
        const player = this.gameState.getPlayerById(data.playerId);
        if (player && player.isAlive) {
            this.addDiscussionMessage(player, data.message, false);
        }
    }

    startDiscussionTimer() {
        if (this.gameState.timer) clearInterval(this.gameState.timer);
        
        this.gameState.timer = setInterval(() => {
            this.gameState.timeRemaining--;
            this.ui.updateTimer(this.gameState.timeRemaining);
            this.ui.updateTimerBar(this.gameState.timeRemaining);
            
            if (this.gameState.timeRemaining <= 10) {
                this.ui.showUrgentTimer();
                
                if (this.gameState.timeRemaining === 5) {
                    const isId = langManager.currentLanguage === 'id';
                    this.addSystemMessage(isId ? '⚠️ 5 detik tersisa! Selesaikan diskusimu.' : '⚠️ 5 seconds remaining! Wrap up your discussions.');
                }
            }
            
            if (this.gameState.timeRemaining <= 0) {
                clearInterval(this.gameState.timer);
                this.gameState.timer = null;
                if (!this.discussionEnded) this.endDiscussion();
            }
        }, 1000);
    }

    startAIDiscussions() {
        const aiPlayersData = this.gameState.players.filter(p => 
            p.id !== this.gameState.player.id && p.isAlive && p.isAI
        );
        
        this.aiPlayers = aiPlayersData.map(p => new AIPlayer(p, this.gameState));
        
        if (this.aiPlayers.length === 0) {
            console.log('No AI players available for discussion');
            return;
        }
        
        this.messageInterval = setInterval(() => {
            if (this.discussionEnded) return;
            if (this.aiPlayers.length === 0) return;
            
            const randomAI = this.aiPlayers[Math.floor(Math.random() * this.aiPlayers.length)];
            const messages = randomAI.generateDiscussionMessage(this.lastMessages);
            
            const count = Math.random() < 0.3 ? 2 : 1;
            for (let i = 0; i < count; i++) {
                if (messages[i]) {
                    this.addDiscussionMessage(randomAI.data, messages[i], false);
                    
                    this.lastMessages.push({
                        playerId: randomAI.data.id,
                        playerName: randomAI.data.name,
                        message: messages[i],
                        timestamp: Date.now()
                    });
                }
            }
            
            if (this.lastMessages.length > 10) {
                this.lastMessages = this.lastMessages.slice(-10);
            }
        }, 4000 + Math.random() * 4000);
    }

    async makeAIOpeningStatements() {
        const speakersCount = Math.min(3, this.aiPlayers.length);
        const shuffled = [...this.aiPlayers].sort(() => Math.random() - 0.5);
        
        for (let i = 0; i < speakersCount; i++) {
            if (this.discussionEnded) break;
            await this.sleep(2000);
            const ai = shuffled[i];
            const messages = ai.generateDiscussionMessage();
            if (messages.length > 0) {
                this.addDiscussionMessage(ai.data, messages[0], false);
            }
        }
    }

    addDiscussionMessage(player, message, isPlayer = false) {
        const chatMessage = {
            player: player,
            message: message,
            timestamp: Date.now(),
            isPlayer: isPlayer
        };
        
        this.gameState.discussionMessages.push(chatMessage);
        
        if (this.chatContainer) {
            const messageElement = document.createElement('div');
            messageElement.className = 'chat-message';
            
            if (isPlayer) messageElement.classList.add('player-message');
            
            const avatarUrl = uiManager.getAvatarUrl(player);
            const avatarHtml = avatarUrl 
                ? `<img src="${avatarUrl}" alt="" class="chat-avatar" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">`
                : '';
            const avatarFallback = `<span class="chat-avatar-emoji" style="${avatarUrl ? 'display:none;' : ''}">${player.avatar || '👤'}</span>`;
            
            messageElement.innerHTML = `
                ${avatarHtml}
                ${avatarFallback}
                <div class="chat-content">
                    <div class="speaker">${player.name}${!player.isAlive ? ' 💀' : ''}</div>
                    <div class="message">${this.escapeHtml(message)}</div>
                </div>
            `;
            
            this.chatContainer.appendChild(messageElement);
            
            setTimeout(() => {
                this.chatContainer.scrollTop = this.chatContainer.scrollHeight;
            }, 50);
        }
    }

    addSystemMessage(message) {
        if (this.chatContainer) {
            const messageElement = document.createElement('div');
            messageElement.className = 'chat-message system-message';
            messageElement.innerHTML = `<div class="message">${message}</div>`;
            this.chatContainer.appendChild(messageElement);
            
            setTimeout(() => {
                this.chatContainer.scrollTop = this.chatContainer.scrollHeight;
            }, 50);
        }
    }

    endDiscussion() {
        if (this.discussionEnded) return;
        this.discussionEnded = true;
        
        if (this.messageInterval) {
            clearInterval(this.messageInterval);
            this.messageInterval = null;
        }
        
        const isId = langManager.currentLanguage === 'id';
        this.addSystemMessage('⚖️ ' + (isId ? 'Waktu diskusi habis! Siapkan untuk voting.' : 'Discussion time is over! Prepare to vote.'));
        this.addSystemMessage(isId ? 'Pilih dengan bijak... Nasib kota bergantung pada keputusanmu.' : 'Choose wisely... The fate of the town depends on your decision.');
        
        if (this.chatInput) {
            this.chatInput.disabled = true;
            this.chatInput.placeholder = isId ? 'Diskusi telah berakhir...' : 'Discussion has ended...';
        }
        if (this.sendButton) this.sendButton.disabled = true;
        
        setTimeout(() => {
            const discussionChat = document.getElementById('discussion-chat');
            if (discussionChat) discussionChat.classList.add('hidden');
        }, 2000);
        
        setTimeout(() => {
            this.gameState.switchPhase();
            if (window.votingPhase) window.votingPhase.startVoting();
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