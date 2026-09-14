// ============ MULTIPLAYER SYSTEM - WEBSOCKET BASED ============

class MultiplayerManager {
    constructor() {
        this.socket = null;
        this.roomId = null;
        this.isHost = false;
        this.connectedPlayers = [];
        this.serverUrl = 'wss://haunted-town-server.vercel.app/ws'; // WebSocket server URL
        this.pingInterval = null;
        this.latency = 0;
        this.reconnectAttempts = 0;
        this.maxReconnectAttempts = 5;
        
        // Room settings
        this.roomSettings = {
            roomName: '',
            maxPlayers: 5,
            enabledRoles: ['ghost', 'foreseer', 'protector', 'villager'],
            gameDuration: 'normal', // 'quick' or 'normal' or 'long'
            discussionTime: 85
        };
    }

    // ============ CONNECTION ============
    connect() {
        return new Promise((resolve, reject) => {
            try {
                this.socket = new WebSocket(this.serverUrl);
                
                this.socket.onopen = () => {
                    console.log('🟢 Connected to game server');
                    this.startPing();
                    resolve();
                };
                
                this.socket.onclose = () => {
                    console.log('🔴 Disconnected from server');
                    this.stopPing();
                    this.attemptReconnect();
                };
                
                this.socket.onerror = (error) => {
                    console.error('WebSocket error:', error);
                    reject(error);
                };
                
                this.socket.onmessage = (event) => {
                    const data = JSON.parse(event.data);
                    this.handleMessage(data);
                };
            } catch (e) {
                reject(e);
            }
        });
    }

    disconnect() {
        if (this.socket) {
            this.socket.close();
        }
        this.stopPing();
    }

    attemptReconnect() {
        if (this.reconnectAttempts < this.maxReconnectAttempts) {
            this.reconnectAttempts++;
            console.log(`Reconnecting... Attempt ${this.reconnectAttempts}`);
            setTimeout(() => this.connect(), 2000 * this.reconnectAttempts);
        }
    }

    // ============ PING SYSTEM ============
    startPing() {
        this.stopPing();
        this.pingInterval = setInterval(() => {
            const startTime = Date.now();
            this.send({ type: 'ping', timestamp: startTime });
        }, 3000);
    }

    stopPing() {
        if (this.pingInterval) {
            clearInterval(this.pingInterval);
            this.pingInterval = null;
        }
    }

    handlePong(startTime) {
        this.latency = Date.now() - startTime;
        this.updatePingDisplay();
    }

    updatePingDisplay() {
        const pingElement = document.getElementById('network-ping');
        if (pingElement) {
            pingElement.textContent = `${this.latency}ms`;
            pingElement.style.color = this.latency < 50 ? '#44ff44' : 
                                      this.latency < 100 ? '#ffaa00' : '#ff4444';
        }
    }

    // ============ ROOM MANAGEMENT ============
    createRoom(settings) {
        this.isHost = true;
        this.roomSettings = { ...this.roomSettings, ...settings };
        this.send({
            type: 'createRoom',
            settings: this.roomSettings,
            player: {
                name: gameState.player.name,
                avatar: gameState.player.avatar,
                id: gameState.player.id
            }
        });
    }

    joinRoom(roomId) {
        this.isHost = false;
        this.roomId = roomId;
        this.send({
            type: 'joinRoom',
            roomId: roomId,
            player: {
                name: gameState.player.name,
                avatar: gameState.player.avatar,
                id: gameState.player.id
            }
        });
    }

    leaveRoom() {
        this.send({ type: 'leaveRoom', roomId: this.roomId });
        this.connectedPlayers = [];
    }

    startGame() {
        if (this.isHost) {
            this.send({ type: 'startGame', roomId: this.roomId });
        }
    }

    // ============ GAME ACTIONS ============
    sendNightAction(action) {
        this.send({
            type: 'nightAction',
            roomId: this.roomId,
            playerId: gameState.player.id,
            action: action
        });
    }

    sendChatMessage(message) {
        this.send({
            type: 'chatMessage',
            roomId: this.roomId,
            playerId: gameState.player.id,
            playerName: gameState.player.name,
            playerAvatar: gameState.player.avatar,
            message: message
        });
    }

    sendVote(targetId) {
        this.send({
            type: 'vote',
            roomId: this.roomId,
            playerId: gameState.player.id,
            targetId: targetId
        });
    }

    sendReadyStatus() {
        this.send({
            type: 'playerReady',
            roomId: this.roomId,
            playerId: gameState.player.id
        });
    }

    // ============ MESSAGE HANDLING ============
    handleMessage(data) {
        switch(data.type) {
            case 'pong':
                this.handlePong(data.timestamp);
                break;
                
            case 'roomCreated':
                this.roomId = data.roomId;
                this.onRoomCreated(data);
                break;
                
            case 'roomJoined':
                this.connectedPlayers = data.players;
                this.onRoomJoined(data);
                break;
                
            case 'playerJoined':
                this.connectedPlayers = data.players;
                this.onPlayerJoined(data);
                break;
                
            case 'playerLeft':
                this.connectedPlayers = data.players;
                this.onPlayerLeft(data);
                break;
                
            case 'gameStarting':
                this.onGameStarting(data);
                break;
                
            case 'nightActionReceived':
                if (window.nightPhase && !this.isHost) {
                    // Only process if not host (host processes locally)
                }
                window.game.handleRemotePlayerAction(data.playerId, data.action);
                break;
                
            case 'chatMessageReceived':
                if (window.discussionPhase) {
                    window.discussionPhase.addRemoteMessage(data);
                }
                break;
                
            case 'voteReceived':
                if (window.votingPhase) {
                    window.votingPhase.castVote(data.playerId, data.targetId);
                }
                break;
                
            case 'phaseChange':
                this.onPhaseChange(data);
                break;
                
            case 'onlineCount':
                this.updateOnlineCount(data.count);
                break;
                
            case 'error':
                console.error('Server error:', data.message);
                break;
        }
    }

    // ============ EVENT HANDLERS ============
    onRoomCreated(data) {
        console.log('Room created:', data.roomId);
        uiManager.showRoomCreatedUI(data.roomId, this.roomSettings);
    }

    onRoomJoined(data) {
        console.log('Joined room:', this.roomId);
        uiManager.updateLobbyFromMultiplayer(data.players);
    }

    onPlayerJoined(data) {
        console.log('Player joined:', data.newPlayer.name);
        uiManager.addMultiplayerPlayer(data.newPlayer);
        this.updateOnlineCount(data.players.length);
    }

    onPlayerLeft(data) {
        console.log('Player left:', data.leftPlayer.name);
        uiManager.removeMultiplayerPlayer(data.leftPlayer.id);
        this.updateOnlineCount(data.players.length);
    }

    onGameStarting(data) {
        console.log('Game starting!');
        // Host has assigned roles
        if (!this.isHost) {
            gameState.player.role = data.yourRole;
            gameState.players = data.players;
        }
        window.game.startMultiplayerGame();
    }

    onPhaseChange(data) {
        // Sync phase changes across all clients
        gameState.currentPhase = data.phase;
        switch(data.phase) {
            case 'night':
                if (window.nightPhase) window.nightPhase.startNight();
                break;
            case 'discussion':
                if (window.discussionPhase) window.discussionPhase.startDiscussion();
                break;
            case 'voting':
                if (window.votingPhase) window.votingPhase.startVoting();
                break;
        }
    }

    // ============ UI UPDATES ============
    updateOnlineCount(count) {
        const onlineElement = document.getElementById('online-count');
        if (onlineElement) {
            onlineElement.textContent = count;
        }
    }

    // ============ SEND ============
    send(data) {
        if (this.socket && this.socket.readyState === WebSocket.OPEN) {
            this.socket.send(JSON.stringify(data));
        }
    }
}

// Global multiplayer manager
const multiplayerManager = new MultiplayerManager();