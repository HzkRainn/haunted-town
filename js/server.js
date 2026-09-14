// ============ HAUNTED TOWN WEB SOCKET SERVER ============
// Deploy ke Vercel sebagai Serverless Function atau Node.js server

const WebSocket = require('ws');

class GameServer {
    constructor(server) {
        this.wss = new WebSocket.Server({ server });
        this.rooms = new Map();
        this.onlinePlayers = new Set();
        this.playerData = new Map();
        
        this.init();
    }

    init() {
        this.wss.on('connection', (ws) => {
            const playerId = this.generatePlayerId();
            this.onlinePlayers.add(playerId);
            this.playerData.set(playerId, { ws, name: '', avatar: '', roomId: null });
            
            console.log(`Player connected: ${playerId}. Online: ${this.onlinePlayers.size}`);
            
            // Send welcome message
            this.send(ws, { 
                type: 'connected', 
                playerId: playerId,
                onlineCount: this.onlinePlayers.size 
            });
            
            // Broadcast online count
            this.broadcastOnlineCount();
            
            ws.on('message', (data) => {
                try {
                    const message = JSON.parse(data);
                    this.handleMessage(playerId, ws, message);
                } catch (e) {
                    console.error('Invalid message:', e);
                }
            });
            
            ws.on('close', () => {
                this.handleDisconnect(playerId);
            });
            
            ws.on('error', (error) => {
                console.error('WebSocket error:', error);
                this.handleDisconnect(playerId);
            });
            
            // Ping/pong for latency measurement
            ws.isAlive = true;
            ws.on('pong', () => { ws.isAlive = true; });
        });
        
        // Ping interval to keep connections alive
        this.pingInterval = setInterval(() => {
            this.wss.clients.forEach((ws) => {
                if (ws.isAlive === false) return ws.terminate();
                ws.isAlive = false;
                ws.ping();
            });
        }, 30000);
    }

    handleMessage(playerId, ws, message) {
        switch(message.type) {
            case 'ping':
                this.send(ws, { type: 'pong', timestamp: message.timestamp });
                break;
                
            case 'setProfile':
                const playerData = this.playerData.get(playerId);
                if (playerData) {
                    playerData.name = message.name;
                    playerData.avatar = message.avatar;
                }
                break;
                
            case 'createRoom':
                this.createRoom(playerId, ws, message);
                break;
                
            case 'joinRoom':
                this.joinRoom(playerId, ws, message);
                break;
                
            case 'leaveRoom':
                this.leaveRoom(playerId);
                break;
                
            case 'startGame':
                this.startGame(playerId, message);
                break;
                
            case 'nightAction':
                this.handleNightAction(playerId, message);
                break;
                
            case 'chatMessage':
                this.handleChatMessage(playerId, message);
                break;
                
            case 'vote':
                this.handleVote(playerId, message);
                break;
                
            case 'playerReady':
                this.handlePlayerReady(playerId);
                break;
        }
    }

    createRoom(playerId, ws, message) {
        const roomId = this.generateRoomId();
        const playerData = this.playerData.get(playerId);
        
        this.rooms.set(roomId, {
            id: roomId,
            host: playerId,
            settings: message.settings,
            players: new Map(),
            gameState: null,
            readyPlayers: new Set()
        });
        
        this.rooms.get(roomId).players.set(playerId, {
            id: playerId,
            name: playerData?.name || 'Host',
            avatar: playerData?.avatar || '👤',
            isHost: true,
            isReady: false
        });
        
        if (playerData) playerData.roomId = roomId;
        
        this.send(ws, { 
            type: 'roomCreated', 
            roomId: roomId,
            players: Array.from(this.rooms.get(roomId).players.values())
        });
        
        console.log(`Room created: ${roomId} by ${playerId}`);
    }

    joinRoom(playerId, ws, message) {
        const room = this.rooms.get(message.roomId);
        
        if (!room) {
            this.send(ws, { type: 'error', message: 'Room not found' });
            return;
        }
        
        if (room.players.size >= room.settings.maxPlayers) {
            this.send(ws, { type: 'error', message: 'Room is full' });
            return;
        }
        
        const playerData = this.playerData.get(playerId);
        room.players.set(playerId, {
            id: playerId,
            name: playerData?.name || message.player?.name || 'Player',
            avatar: playerData?.avatar || message.player?.avatar || '👤',
            isHost: false,
            isReady: false
        });
        
        if (playerData) playerData.roomId = message.roomId;
        
        // Notify all players in room
        const playersList = Array.from(room.players.values());
        room.players.forEach((player, pid) => {
            const playerWs = this.playerData.get(pid)?.ws;
            if (playerWs && playerWs.readyState === WebSocket.OPEN) {
                this.send(playerWs, {
                    type: 'playerJoined',
                    newPlayer: room.players.get(playerId),
                    players: playersList
                });
            }
        });
        
        console.log(`${playerId} joined room ${message.roomId}`);
    }

    leaveRoom(playerId) {
        const playerData = this.playerData.get(playerId);
        if (!playerData || !playerData.roomId) return;
        
        const room = this.rooms.get(playerData.roomId);
        if (!room) return;
        
        const wasHost = room.players.get(playerId)?.isHost;
        room.players.delete(playerId);
        playerData.roomId = null;
        
        if (room.players.size === 0) {
            this.rooms.delete(room.id);
        } else {
            // If host left, assign new host
            if (wasHost) {
                const newHost = room.players.values().next().value;
                if (newHost) {
                    newHost.isHost = true;
                    room.host = newHost.id;
                }
            }
            
            // Notify remaining players
            const playersList = Array.from(room.players.values());
            room.players.forEach((player, pid) => {
                const playerWs = this.playerData.get(pid)?.ws;
                if (playerWs && playerWs.readyState === WebSocket.OPEN) {
                    this.send(playerWs, {
                        type: 'playerLeft',
                        leftPlayerId: playerId,
                        players: playersList
                    });
                }
            });
        }
    }

    startGame(playerId, message) {
        const playerData = this.playerData.get(playerId);
        if (!playerData || !playerData.roomId) return;
        
        const room = this.rooms.get(playerData.roomId);
        if (!room || room.host !== playerId) return;
        
        // Assign roles randomly
        const players = Array.from(room.players.values());
        const roles = this.assignRoles(players.length, room.settings?.enabledRoles);
        
        players.forEach((player, index) => {
            player.role = roles[index];
        });
        
        // Notify all players
        room.players.forEach((player, pid) => {
            const playerWs = this.playerData.get(pid)?.ws;
            if (playerWs && playerWs.readyState === WebSocket.OPEN) {
                this.send(playerWs, {
                    type: 'gameStarting',
                    yourRole: player.role,
                    players: players.map(p => ({
                        id: p.id,
                        name: p.name,
                        avatar: p.avatar,
                        role: pid === p.id ? p.role : 'hidden'
                    }))
                });
            }
        });
    }

    handleNightAction(playerId, message) {
        const playerData = this.playerData.get(playerId);
        if (!playerData || !playerData.roomId) return;
        
        const room = this.rooms.get(playerData.roomId);
        if (!room) return;
        
        // Broadcast action to host
        const hostWs = this.playerData.get(room.host)?.ws;
        if (hostWs && hostWs.readyState === WebSocket.OPEN) {
            this.send(hostWs, {
                type: 'nightActionReceived',
                playerId: playerId,
                action: message.action
            });
        }
    }

    handleChatMessage(playerId, message) {
        const playerData = this.playerData.get(playerId);
        if (!playerData || !playerData.roomId) return;
        
        const room = this.rooms.get(playerData.roomId);
        if (!room) return;
        
        // Broadcast to all players in room
        room.players.forEach((player, pid) => {
            const playerWs = this.playerData.get(pid)?.ws;
            if (playerWs && playerWs.readyState === WebSocket.OPEN) {
                this.send(playerWs, {
                    type: 'chatMessageReceived',
                    playerId: playerId,
                    playerName: playerData.name,
                    playerAvatar: playerData.avatar,
                    message: message.message
                });
            }
        });
    }

    handleVote(playerId, message) {
        const playerData = this.playerData.get(playerId);
        if (!playerData || !playerData.roomId) return;
        
        const room = this.rooms.get(playerData.roomId);
        if (!room) return;
        
        const hostWs = this.playerData.get(room.host)?.ws;
        if (hostWs && hostWs.readyState === WebSocket.OPEN) {
            this.send(hostWs, {
                type: 'voteReceived',
                playerId: playerId,
                targetId: message.targetId
            });
        }
    }

    handlePlayerReady(playerId) {
        const playerData = this.playerData.get(playerId);
        if (!playerData || !playerData.roomId) return;
        
        const room = this.rooms.get(playerData.roomId);
        if (!room) return;
        
        const player = room.players.get(playerId);
        if (player) {
            player.isReady = true;
            room.readyPlayers.add(playerId);
        }
        
        // Check if all players ready
        if (room.readyPlayers.size === room.players.size) {
            this.startGame(room.host, {});
        }
    }

    handleDisconnect(playerId) {
        this.onlinePlayers.delete(playerId);
        this.leaveRoom(playerId);
        this.playerData.delete(playerId);
        this.broadcastOnlineCount();
        console.log(`Player disconnected: ${playerId}. Online: ${this.onlinePlayers.size}`);
    }

    broadcastOnlineCount() {
        const count = this.onlinePlayers.size;
        this.wss.clients.forEach((client) => {
            if (client.readyState === WebSocket.OPEN) {
                this.send(client, { type: 'onlineCount', count: count });
            }
        });
    }

    assignRoles(playerCount, enabledRoles) {
        const roles = [];
        // Default role assignment based on player count
        if (playerCount === 5) {
            roles.push('ghost', 'foreseer', 'protector', 'villager', 'villager');
        } else if (playerCount === 10) {
            roles.push('ghost', 'ghost', 'spectre', 'foreseer', 'guardian_angel', 'protector', 'village_chief', 'villager', 'villager', 'villager');
        }
        
        // Shuffle
        for (let i = roles.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [roles[i], roles[j]] = [roles[j], roles[i]];
        }
        
        return roles;
    }

    generatePlayerId() {
        return 'p_' + Math.random().toString(36).substring(2, 10);
    }

    generateRoomId() {
        return Math.random().toString(36).substring(2, 8).toUpperCase();
    }

    send(ws, data) {
        if (ws.readyState === WebSocket.OPEN) {
            ws.send(JSON.stringify(data));
        }
    }
}

// Export untuk Vercel serverless function
module.exports = (req, res) => {
    if (req.headers.upgrade === 'websocket') {
        // Handle WebSocket upgrade (Vercel doesn't support this natively)
        // Use a separate server like Railway or Render for WebSocket
        res.status(426).send('WebSocket server requires a dedicated deployment');
    } else if (req.url === '/api/ping') {
        // HTTP ping endpoint
        res.status(200).json({ status: 'ok', time: Date.now() });
    } else {
        res.status(200).json({ 
            status: 'Haunted Town Server',
            version: '2.0',
            online: 0
        });
    }
};

// Jika dijalankan sebagai standalone server
if (require.main === module) {
    const http = require('http');
    const server = http.createServer((req, res) => {
        if (req.url === '/api/ping') {
            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ status: 'ok', time: Date.now() }));
        } else {
            res.writeHead(200, { 'Content-Type': 'text/plain' });
            res.end('Haunted Town Game Server');
        }
    });
    
    const gameServer = new GameServer(server);
    const PORT = process.env.PORT || 3000;
    
    server.listen(PORT, () => {
        console.log(`👻 Haunted Town server running on port ${PORT}`);
    });
}