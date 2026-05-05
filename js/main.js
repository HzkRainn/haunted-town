// ============ MAIN GAME CONTROLLER - MULTIPLAYER SUPPORT ============

class Game {
    constructor() {
        this.isMultiplayer = false;
        this.multiplayerSessionId = null;
        this.otherPlayers = new Map(); // Track other human players
        this.init();
    }

    init() {
        console.log('👻 Haunted Town initialized');
        console.log('Mode:', this.isMultiplayer ? 'Multiplayer' : 'VS AI');
        
        // Initialize phases
        window.nightPhase = new NightPhase(gameState, uiManager);
        window.discussionPhase = new DiscussionPhase(gameState, uiManager);
        window.votingPhase = new VotingPhase(gameState, uiManager);
        
        // Setup event listeners
        this.setupProfileListeners();
        this.setupMenuListeners();
        this.setupOptionsListeners();
        this.setupPlayerSelectListeners();
        this.setupGameListeners();
        
        // Add hover sound effects to buttons
        this.setupSoundEffects();
        
        // Load saved profile if exists
        this.loadProfile();
        
        // Start background music
        audioManager.playTrack('profile');
        
        // Show profile screen
        uiManager.showScreen('profile');
        
        console.log('Game ready! Enter your name and start playing.');
    }

    // ============ EVENT LISTENERS SETUP ============
    setupProfileListeners() {
        // Avatar selection
        document.querySelectorAll('.avatar-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const avatar = btn.getAttribute('data-avatar');
                gameState.player.avatar = avatar;
                uiManager.updateAvatarPreview(avatar);
                uiManager.selectAvatar(btn);
                audioManager.playSoundEffect('click');
            });
        });
        
        // Start button
        const startBtn = document.getElementById('start-profile-btn');
        if (startBtn) {
            startBtn.addEventListener('click', () => {
                const name = uiManager.getPlayerName();
                if (name.length < 1) {
                    alert('👋 Please enter your name first!');
                    return;
                }
                
                gameState.player.name = name;
                this.saveProfile();
                this.goToMenu();
                audioManager.playSoundEffect('click');
            });
        }
        
        // Back button from menu to profile
        const backBtn = document.getElementById('back-to-profile');
        if (backBtn) {
            backBtn.addEventListener('click', () => {
                uiManager.showScreen('profile');
                audioManager.playTrack('profile');
            });
        }
        
        // Enter key to start
        const nameInput = document.getElementById('player-name');
        if (nameInput) {
            nameInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    startBtn.click();
                }
            });
        }
    }

    setupMenuListeners() {
        const menuCards = document.querySelectorAll('.menu-card');
        menuCards.forEach(card => {
            card.addEventListener('click', () => {
                const menuType = card.getAttribute('data-menu');
                this.handleMenuSelection(menuType);
                audioManager.playSoundEffect('click');
            });
            
            // Add hover sound
            card.addEventListener('mouseenter', () => {
                audioManager.playSoundEffect('hover');
            });
        });
        
        // Back from options
        const backFromOptions = document.getElementById('back-to-menu');
        if (backFromOptions) {
            backFromOptions.addEventListener('click', () => {
                this.goToMenu();
            });
        }
    }

    setupOptionsListeners() {
        const volumeSlider = document.getElementById('volume-slider');
        const volumeValue = document.getElementById('volume-value');
        
        if (volumeSlider && volumeValue) {
            volumeSlider.value = audioManager.getVolume();
            volumeValue.textContent = `${audioManager.getVolume()}%`;
            
            volumeSlider.addEventListener('input', (e) => {
                const volume = parseInt(e.target.value);
                audioManager.setVolume(volume);
                volumeValue.textContent = `${volume}%`;
            });
        }
    }

    setupPlayerSelectListeners() {
        const playerCountBtns = document.querySelectorAll('.player-count-btn');
        playerCountBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const count = parseInt(btn.getAttribute('data-count'));
                gameState.playerCount = count;
                audioManager.playSoundEffect('click');
                
                // Cek mode - multiplayer atau AI
                if (gameState.mode === 'vs-ai') {
                    this.startGame();
                } else if (gameState.mode === 'campaign') {
                    this.startCampaignGame();
                } else {
                    this.startGame();
                }
            });
        });
        
        const backBtn = document.getElementById('back-from-select');
        if (backBtn) {
            backBtn.addEventListener('click', () => {
                this.goToMenu();
            });
        }
    }

    setupGameListeners() {
        // Play again button
        const playAgainBtn = document.getElementById('play-again');
        if (playAgainBtn) {
            playAgainBtn.addEventListener('click', () => {
                audioManager.playSoundEffect('click');
                this.restartGame();
            });
        }
        
        // Back to menu button
        const backToMenuBtn = document.getElementById('back-to-menu-btn');
        if (backToMenuBtn) {
            backToMenuBtn.addEventListener('click', () => {
                audioManager.playSoundEffect('click');
                this.goToMenu();
            });
        }
        
        // Continue story button
        const continueStoryBtn = document.getElementById('continue-story');
        if (continueStoryBtn) {
            continueStoryBtn.addEventListener('click', () => {
                audioManager.playSoundEffect('click');
                this.onStoryContinue();
            });
        }
        
        // Skip story button
        const skipStoryBtn = document.getElementById('skip-story');
        if (skipStoryBtn) {
            skipStoryBtn.addEventListener('click', () => {
                audioManager.playSoundEffect('click');
                this.onStoryContinue();
            });
        }
    }

    setupSoundEffects() {
        // Add hover sound to all buttons and interactive elements
        document.addEventListener('mouseover', (e) => {
            if (e.target.matches('button:not(:disabled), .menu-card, .player-slot.selectable, .vote-btn')) {
                audioManager.playSoundEffect('hover');
            }
        });
    }

    // ============ MENU HANDLING ============
    handleMenuSelection(menuType) {
        switch(menuType) {
            case 'vs-ai':
                gameState.mode = 'vs-ai';
                gameState.discussionTime = 85;
                this.isMultiplayer = false;
                uiManager.showScreen('playerSelect');
                audioManager.playTrack('menu');
                break;
                
            case 'campaign':
                gameState.mode = 'campaign';
                gameState.discussionTime = 85;
                this.isMultiplayer = true; // Campaign = multiplayer
                audioManager.playTrack('menu');
                // Ke player select dulu, nanti story muncul setelah role assignment
                uiManager.showScreen('playerSelect');
                break;
                
            case 'quick-play':
                gameState.mode = 'quick-play';
                gameState.discussionTime = 35;
                gameState.playerCount = 5;
                this.isMultiplayer = true; // Quick play = multiplayer
                this.startGame();
                break;
                
            case 'options':
                uiManager.showScreen('options');
                audioManager.playTrack('menu');
                break;
                
            default:
                console.log('Unknown menu type:', menuType);
        }
    }

    // ============ CAMPAIGN STORY SYSTEM (FIXED) ============
    startCampaignGame() {
        console.log('Starting campaign game...');
        
        gameState.reset();
        
        // Create players first
        this.createPlayers();
        
        // Assign roles
        this.assignRoles();
        
        // Now show story based on assigned role
        this.showCampaignStoryForRole(gameState.player.role);
    }

    showCampaignStoryForRole(role) {
        if (!role) return;
        
        const roleData = ROLES[role];
        uiManager.showScreen('story');
        
        const storyAvatar = document.getElementById('story-avatar');
        const storyRoleName = document.getElementById('story-role-name');
        const storyText = document.getElementById('story-text');
        
        if (storyAvatar && storyRoleName && storyText) {
            storyAvatar.textContent = roleData.icon;
            storyRoleName.textContent = roleData.name;
            storyText.textContent = roleData.story;
            
            // Play role-specific music
            audioManager.playTrack(role);
        }
        
        // Store that we're in campaign mode waiting to start
        this.pendingCampaignStart = true;
    }

    onStoryContinue() {
        if (this.pendingCampaignStart) {
            this.pendingCampaignStart = false;
            this.startGameAfterStory();
        }
    }

    startGameAfterStory() {
        console.log('Starting campaign game after story...');
        
        // Show lobby screen
        uiManager.showScreen('lobby');
        audioManager.playTrack('night');
        
        // Make lobby container full width
        const lobbyScreen = document.getElementById('lobby-screen');
        if (lobbyScreen) {
            lobbyScreen.style.padding = '10px';
        }
        
        // Show role to player
        this.showRoleReveal();
        
        // Update lobby UI
        uiManager.updateLobbyPlayers(gameState.players);
        uiManager.updateRound(gameState.round);
        uiManager.updatePlayerRoleInfo();
        
        // Start first night phase after role reveal
        setTimeout(() => {
            if (window.nightPhase) {
                window.nightPhase.startNight();
            }
        }, 4000);
    }

    // ============ GAME FLOW ============
    goToMenu() {
        gameState.reset();
        this.isMultiplayer = false;
        this.pendingCampaignStart = false;
        uiManager.showScreen('menu');
        audioManager.playTrack('menu');
        console.log('Returned to main menu');
    }

    startGame() {
        console.log(`Starting game: ${gameState.mode}, Players: ${gameState.playerCount}`);
        console.log(`Mode: ${this.isMultiplayer ? 'Multiplayer (no AI)' : 'VS AI'}`);
        
        gameState.reset();
        
        // Show lobby screen
        uiManager.showScreen('lobby');
        audioManager.playTrack('night');
        
        // Make lobby container full width
        const lobbyScreen = document.getElementById('lobby-screen');
        if (lobbyScreen) {
            lobbyScreen.style.padding = '10px';
        }
        
        // Create players based on mode
        this.createPlayers();
        
        // Assign roles
        this.assignRoles();
        
        // Show role to player
        this.showRoleReveal();
        
        // Update lobby UI
        uiManager.updateLobbyPlayers(gameState.players);
        uiManager.updateRound(gameState.round);
        uiManager.updatePlayerRoleInfo();
        
        // Start first night phase after role reveal
        setTimeout(() => {
            if (window.nightPhase) {
                window.nightPhase.startNight();
            }
        }, 4000);
    }

    createPlayers() {
        gameState.players = [];
        
        // Add human player (host)
        gameState.players.push({
            id: gameState.player.id,
            name: gameState.player.name,
            avatar: gameState.player.avatar,
            role: null,
            isAlive: true,
            hasVoted: false,
            voteTarget: null,
            isProtected: false,
            protectionType: null,
            extraLife: false,
            isInfected: false,
            infectedBy: null,
            infectedRound: 0,
            transformationPending: false,
            promotedBy: null,
            isHuman: true,
            isHost: true
        });
        
        if (this.isMultiplayer) {
            // Multiplayer mode - create placeholder slots for other humans
            this.createMultiplayerSlots();
        } else {
            // VS AI mode - create AI players
            this.createAIPlayers();
        }
        
        console.log(`Created ${gameState.players.length} players (${this.isMultiplayer ? 'Multiplayer' : 'VS AI'})`);
    }

    createMultiplayerSlots() {
        // Create slots for other human players
        const playerNames = ['Player 2', 'Player 3', 'Player 4', 'Player 5', 
                            'Player 6', 'Player 7', 'Player 8', 'Player 9', 'Player 10'];
        const defaultAvatars = ['🧑', '👩', '🧔', '👱', '👴', '👵', '🧑', '👩', '🧔'];
        
        for (let i = 1; i < gameState.playerCount; i++) {
            gameState.players.push({
                id: `player_${i}`,
                name: playerNames[i - 1] || `Player ${i + 1}`,
                avatar: defaultAvatars[i - 1] || '👤',
                role: null,
                isAlive: true,
                hasVoted: false,
                voteTarget: null,
                isProtected: false,
                protectionType: null,
                extraLife: false,
                isInfected: false,
                infectedBy: null,
                infectedRound: 0,
                transformationPending: false,
                promotedBy: null,
                isHuman: true,
                isHost: false,
                isConnected: false // Will be true when they join
            });
        }
        
        console.log(`Multiplayer: Created ${gameState.players.length - 1} player slots`);
        this.showMultiplayerWaitingMessage();
    }

    createAIPlayers() {
        // Create AI players for VS AI mode
        const aiNames = [
            'Sarah', 'Michael', 'Emily', 'David', 'Jessica',
            'James', 'Amanda', 'Robert', 'Lisa', 'William'
        ];
        
        const aiAvatars = ['🧑', '👩', '🧔', '👱', '👴', '👵', '🧑', '👩', '🧔', '👱'];
        
        for (let i = 1; i < gameState.playerCount; i++) {
            gameState.players.push({
                id: `player_${i}`,
                name: aiNames[(i - 1) % aiNames.length],
                avatar: aiAvatars[(i - 1) % aiAvatars.length],
                role: null,
                isAlive: true,
                hasVoted: false,
                voteTarget: null,
                isProtected: false,
                protectionType: null,
                extraLife: false,
                isInfected: false,
                infectedBy: null,
                infectedRound: 0,
                transformationPending: false,
                promotedBy: null,
                isHuman: false,
                isAI: true
            });
        }
        
        console.log(`VS AI: Created ${gameState.players.length - 1} AI players`);
    }

    showMultiplayerWaitingMessage() {
        // Show message that other players need to join
        const actionButtons = document.getElementById('action-buttons');
        if (actionButtons) {
            actionButtons.innerHTML = `
                <div style="text-align: center; padding: 20px; width: 100%;">
                    <p style="color: var(--gold); font-size: 18px; margin-bottom: 10px;">
                        🌐 Multiplayer Mode
                    </p>
                    <p style="color: var(--text-muted); font-size: 14px;">
                        Waiting for other players to join...
                    </p>
                    <p style="color: var(--text-muted); font-size: 12px; margin-top: 10px;">
                        Session ID: <span style="color: var(--ghost-glow);">${this.generateSessionId()}</span>
                    </p>
                </div>
            `;
        }
    }

    generateSessionId() {
        if (!this.multiplayerSessionId) {
            this.multiplayerSessionId = Math.random().toString(36).substring(2, 8).toUpperCase();
        }
        return this.multiplayerSessionId;
    }

    // Method untuk menambahkan player yang join (untuk multiplayer)
    addJoinedPlayer(playerSlot, playerName, playerAvatar) {
        const player = gameState.players.find(p => p.id === playerSlot);
        if (player && player.isHuman && !player.isHost) {
            player.name = playerName;
            player.avatar = playerAvatar;
            player.isConnected = true;
            uiManager.updateLobbyPlayers(gameState.players);
            console.log(`${playerName} joined as ${playerSlot}`);
        }
    }

    // Method untuk menghandle action dari player lain (multiplayer)
    handleRemotePlayerAction(playerId, action) {
        if (window.nightPhase) {
            window.nightPhase.submitNightAction(playerId, action);
        }
    }

    // Method untuk menghandle vote dari player lain (multiplayer)
    handleRemotePlayerVote(playerId, targetId) {
        if (window.votingPhase) {
            window.votingPhase.castVote(playerId, targetId);
        }
    }

    assignRoles() {
        const roles = assignRoles(gameState.playerCount);
        
        for (let i = 0; i < gameState.players.length; i++) {
            gameState.players[i].role = roles[i];
            
            // Update human player's role
            if (gameState.players[i].id === gameState.player.id) {
                gameState.player.role = roles[i];
            }
        }
        
        console.log('Roles assigned:', gameState.players.map(p => `${p.name}: ${p.role}`).join(', '));
    }

    showRoleReveal() {
        const role = gameState.player.role;
        if (!role) return;
        
        const roleData = ROLES[role];
        
        const overlay = document.createElement('div');
        overlay.className = 'role-reveal-overlay';
        overlay.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.9);
            display: flex;
            justify-content: center;
            align-items: center;
            z-index: 3000;
            animation: fadeIn 0.5s ease;
        `;
        
        overlay.innerHTML = `
            <div style="
                background: rgba(15, 15, 30, 0.95);
                border: 2px solid var(--gold);
                border-radius: 20px;
                padding: 40px;
                max-width: 500px;
                width: 90%;
                text-align: center;
                box-shadow: 0 0 30px rgba(201, 168, 76, 0.3);
            ">
                <div style="font-size: 80px; margin-bottom: 20px;">${roleData.icon}</div>
                <h2 style="color: var(--gold); font-size: 22px; margin-bottom: 8px;">Your Role:</h2>
                <h1 style="color: var(--ghost-glow); font-size: 32px; margin-bottom: 15px; text-shadow: 0 0 20px rgba(126, 200, 227, 0.5);">
                    ${roleData.name}
                </h1>
                <p style="color: var(--text-light); margin-bottom: 15px; line-height: 1.5;">
                    ${roleData.description}
                </p>
                <p style="color: var(--text-muted); margin-bottom: 20px; font-style: italic; font-size: 14px;">
                    ${roleData.abilityDetail}
                </p>
                <p style="color: var(--text-muted); font-size: 12px; margin-bottom: 20px;">
                    Team: ${roleData.team === 'evil' ? '👻 Evil (Ghosts)' : '🏘️ Good (Town)'}
                </p>
                <button class="haunted-btn" style="margin-top: 10px;" 
                        onclick="this.closest('[style*=\\'fixed\\']').remove();">
                    UNDERSTOOD
                </button>
            </div>
        `;
        
        document.body.appendChild(overlay);
        
        // Auto dismiss after 6 seconds
        setTimeout(() => {
            if (overlay.parentNode) {
                overlay.style.animation = 'fadeOut 0.3s ease forwards';
                setTimeout(() => overlay.remove(), 300);
            }
        }, 6000);
        
        // Play role-specific sound
        if (role === 'ghost' || role === 'spectre') {
            audioManager.playSoundEffect('night_transition');
        } else {
            audioManager.playSoundEffect('protect');
        }
    }

    restartGame() {
        console.log('Restarting game...');
        gameState.reset();
        this.startGame();
    }

    // ============ LOCAL STORAGE ============
    saveProfile() {
        const profile = {
            name: gameState.player.name,
            avatar: gameState.player.avatar
        };
        localStorage.setItem('hauntedTown_profile', JSON.stringify(profile));
        console.log('Profile saved');
    }

    loadProfile() {
        const saved = localStorage.getItem('hauntedTown_profile');
        if (saved) {
            try {
                const profile = JSON.parse(saved);
                gameState.player.name = profile.name || '';
                gameState.player.avatar = profile.avatar || '👤';
                
                // Update UI
                const nameInput = document.getElementById('player-name');
                if (nameInput) {
                    nameInput.value = profile.name || '';
                }
                uiManager.updateAvatarPreview(profile.avatar || '👤');
                console.log('Profile loaded');
            } catch (e) {
                console.log('Failed to load profile');
            }
        }
    }
}

// Initialize game when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    console.log('👻 DOM loaded, initializing Haunted Town...');
    window.game = new Game();
});

// Handle page unload
window.addEventListener('beforeunload', () => {
    gameState.stopTimer();
    audioManager.stopMusic();
});