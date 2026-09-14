// ============ MAIN GAME CONTROLLER v2.0 - LEAVE MATCH & ROLE DISTRIBUTION ============

class Game {
    constructor() {
        this.isMultiplayer = false;
        this.isOnlineMode = false;
        this.multiplayerSessionId = null;
        this.otherPlayers = new Map();
        this.matchmakingTimer = null;
        this.matchmakingTimeLeft = 180;
        this.matchmakingActive = false;
        this.customRoomActive = false;
        this.isHost = false;
        this.pingInterval = null;
        this.currentPing = 0;
        this.onlinePlayerCount = 1;
        this.pendingCampaignStart = false;
        this.campaignRolesAssigned = false;
        this.existingRoomIds = new Set();
        this.gameActive = false; // Track if game is active for leave button
        this.init();
    }

    init() {
        console.log('👻 Haunted Town v2.0 initialized');
        console.log('Language:', langManager.currentLanguage);
        
        // Register all screens
        this.registerAllScreens();
        
        // Initialize phases
        window.nightPhase = new NightPhase(gameState, uiManager);
        window.discussionPhase = new DiscussionPhase(gameState, uiManager);
        window.votingPhase = new VotingPhase(gameState, uiManager);
        
        // Setup all event listeners
        this.setupAllListeners();
        
        // Load saved data
        this.loadProfile();
        
        // Apply language
        this.applyLanguage();
        
        // Start ping measurement
        this.startPingMeasurement();
        
        // Update online count
        this.updateOnlineCount();
        
        // Start background music
        audioManager.playTrack('profile');
        
        // Show profile screen
        uiManager.showScreen('profile');
        
        // Setup leave match button
        this.setupLeaveMatchButton();
        
        console.log('Game ready! All systems initialized.');
    }

    // ============ LEAVE MATCH BUTTON ============
    setupLeaveMatchButton() {
        const leaveBtn = document.getElementById('leave-match-btn');
        if (leaveBtn) {
            leaveBtn.addEventListener('click', () => {
                this.confirmLeaveMatch();
            });
        }
    }

    confirmLeaveMatch() {
        const isId = langManager.currentLanguage === 'id';
        const confirmMsg = isId ? 
            'Apakah kamu yakin ingin meninggalkan permainan? Semua progress akan hilang.' : 
            'Are you sure you want to leave the match? All progress will be lost.';
        
        if (confirm(confirmMsg)) {
            this.leaveMatch();
        }
    }

    leaveMatch() {
        console.log('Player left the match');
        gameState.stopTimer();
        this.gameActive = false;
        
        // Hide leave button
        const leaveBtn = document.getElementById('leave-match-btn');
        if (leaveBtn) leaveBtn.style.display = 'none';
        
        // Clean up
        if (window.discussionPhase && window.discussionPhase.messageInterval) {
            clearInterval(window.discussionPhase.messageInterval);
        }
        
        this.goToMenu();
    }

    showLeaveMatchButton() {
        const leaveBtn = document.getElementById('leave-match-btn');
        if (leaveBtn) {
            leaveBtn.style.display = 'flex';
        }
    }

    hideLeaveMatchButton() {
        const leaveBtn = document.getElementById('leave-match-btn');
        if (leaveBtn) {
            leaveBtn.style.display = 'none';
        }
    }

    // ============ REGISTER ALL SCREENS ============
    registerAllScreens() {
        const screenIds = {
            'profile': 'profile-screen',
            'menu': 'menu-screen',
            'options': 'options-screen',
            'playerSelect': 'player-select-screen',
            'story': 'story-screen',
            'lobby': 'lobby-screen',
            'result': 'result-screen',
            'customRoom': 'custom-room-screen',
            'matchmaking': 'matchmaking-screen'
        };
        
        for (const [name, elementId] of Object.entries(screenIds)) {
            const element = document.getElementById(elementId);
            if (element) {
                uiManager.screens[name] = element;
            } else {
                console.warn(`Screen not found: ${elementId}`);
            }
        }
    }

    // ============ PING MEASUREMENT ============
    startPingMeasurement() {
        this.measurePing();
        this.pingInterval = setInterval(() => this.measurePing(), 5000);
    }

    async measurePing() {
        const startTime = performance.now();
        try {
            await fetch('/api/ping', { method: 'HEAD', cache: 'no-cache', mode: 'no-cors' });
            const endTime = performance.now();
            this.currentPing = Math.round(endTime - startTime);
        } catch (e) {
            this.currentPing = Math.floor(Math.random() * 30) + 5;
        }
        this.updatePingDisplay();
    }

    updatePingDisplay() {
        const pingElement = document.getElementById('network-ping');
        const dotElement = document.getElementById('network-dot');
        
        if (pingElement) {
            pingElement.textContent = `${this.currentPing}ms`;
            pingElement.style.color = this.currentPing < 50 ? '#44ff44' : 
                                      this.currentPing < 100 ? '#ffaa00' : '#ff4444';
        }
        
        if (dotElement) {
            dotElement.style.background = this.currentPing < 50 ? '#44ff44' : 
                                          this.currentPing < 100 ? '#ffaa00' : '#ff4444';
        }
    }

    // ============ ONLINE COUNT ============
    updateOnlineCount() {
        const countElement = document.getElementById('online-count');
        if (countElement) {
            countElement.textContent = this.onlinePlayerCount;
        }
        setTimeout(() => this.updateOnlineCount(), 30000);
    }

    setOnlineCount(count) {
        this.onlinePlayerCount = count;
        const countElement = document.getElementById('online-count');
        if (countElement) countElement.textContent = count;
    }

    // ============ LANGUAGE SYSTEM ============
    applyLanguage() {
        const translations = {
            'profile-title': 'profile_title', 'profile-subtitle': 'profile_subtitle',
            'profile-choose-avatar': 'profile_choose_avatar', 'profile-your-name': 'profile_your_name',
            'profile-enter-town': 'profile_enter_town', 'profile-version': 'profile_version',
            'menu-title': 'menu_title', 'menu-subtitle': 'menu_subtitle',
            'menu-vs-ai': 'menu_vs_ai', 'menu-vs-ai-desc': 'menu_vs_ai_desc',
            'menu-vs-ai-detail1': 'menu_vs_ai_detail1', 'menu-vs-ai-detail2': 'menu_vs_ai_detail2',
            'menu-campaign': 'menu_campaign', 'menu-campaign-desc': 'menu_campaign_desc',
            'menu-campaign-detail1': 'menu_campaign_detail1', 'menu-campaign-detail2': 'menu_campaign_detail2',
            'menu-quick-play': 'menu_quick_play', 'menu-quick-play-desc': 'menu_quick_play_desc',
            'menu-quick-play-detail1': 'menu_quick_play_detail1', 'menu-quick-play-detail2': 'menu_quick_play_detail2',
            'menu-custom-room': 'menu_custom_room', 'menu-custom-room-desc': 'menu_custom_room_desc',
            'menu-custom-room-detail1': 'menu_custom_room_detail1', 'menu-custom-room-detail2': 'menu_custom_room_detail2',
            'menu-options': 'menu_options', 'menu-options-desc': 'menu_options_desc',
            'menu-hint': 'menu_hint', 'menu-back-to-profile': 'menu_back_to_profile',
            'options-title': 'options_title', 'options-back': 'options_back',
            'options-volume': 'options_volume', 'options-language': 'options_language',
            'options-game-settings': 'options_game_settings', 'options-coming-soon': 'options_coming_soon',
            'options-saved': 'options_saved', 'custom-room-title': 'custom_room_title',
            'custom-room-back': 'custom_room_back',
            'player-select-title': 'player_select_title', 'player-select-desc': 'player_select_desc',
            'player-select-5': 'player_select_5', 'player-select-5-desc': 'player_select_5_desc',
            'player-select-10': 'player_select_10', 'player-select-10-desc': 'player_select_10_desc',
            'player-select-back': 'player_select_back',
            'story-title': 'story_title', 'story-continue': 'story_continue', 'story-skip': 'story_skip',
            'lobby-round': 'lobby_round', 'lobby-time': 'lobby_time', 'lobby-your-role': 'lobby_your_role',
            'lobby-chat-title': 'lobby_chat_title', 'lobby-chat-hint': 'lobby_chat_hint',
            'lobby-vote-title': 'lobby_vote_title', 'lobby-vote-instruction': 'lobby_vote_instruction',
            'lobby-skip-vote': 'lobby_skip_vote', 'lobby-skip-vote-btn': 'lobby_skip_vote_btn',
            'result-play-again': 'result_play_again', 'result-main-menu': 'result_main_menu'
        };
        
        for (const [elementId, translationKey] of Object.entries(translations)) {
            const element = document.getElementById(elementId);
            if (element) element.textContent = langManager.get(translationKey);
        }
        
        const playerNameInput = document.getElementById('player-name');
        if (playerNameInput) playerNameInput.placeholder = langManager.get('profile_enter_name');
        
        const chatInput = document.getElementById('chat-input');
        if (chatInput) chatInput.placeholder = langManager.get('lobby_chat_placeholder');
        
        const sendBtn = document.getElementById('send-message');
        if (sendBtn) sendBtn.textContent = langManager.get('lobby_send');
        
        document.querySelectorAll('.language-btn').forEach(btn => btn.classList.remove('active'));
        const activeLangBtn = document.getElementById(`lang-${langManager.currentLanguage}-btn`);
        if (activeLangBtn) activeLangBtn.classList.add('active');
    }

    // ============ SETUP ALL LISTENERS ============
    setupAllListeners() {
        this.setupProfileListeners();
        this.setupMenuListeners();
        this.setupOptionsListeners();
        this.setupPlayerSelectListeners();
        this.setupGameListeners();
        this.setupLanguageListeners();
        this.setupCustomRoomListeners();
        this.setupMatchmakingListeners();
        this.setupSoundEffects();
    }

    setupLanguageListeners() {
        document.querySelectorAll('.language-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const lang = btn.getAttribute('data-lang');
                if (lang) {
                    langManager.setLanguage(lang);
                    this.applyLanguage();
                    audioManager.playSoundEffect('click');
                }
            });
        });
    }

    setupCustomRoomListeners() {
        document.querySelectorAll('.room-tab').forEach(tab => {
            tab.addEventListener('click', () => {
                document.querySelectorAll('.room-tab').forEach(t => t.classList.remove('active'));
                tab.classList.add('active');
                const tabName = tab.getAttribute('data-tab');
                document.querySelectorAll('.room-panel').forEach(p => p.classList.remove('active'));
                const panel = document.getElementById(`${tabName}-room-panel`);
                if (panel) panel.classList.add('active');
            });
        });
        
        document.querySelectorAll('.count-toggle-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.count-toggle-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                const count = parseInt(btn.getAttribute('data-count'));
                if (count) multiplayerManager.roomSettings.maxPlayers = count;
                this.updateRolesGrid();
            });
        });
        
        document.querySelectorAll('.duration-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.duration-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                const duration = btn.getAttribute('data-duration');
                switch(duration) {
                    case 'quick': multiplayerManager.roomSettings.gameDuration = 'quick'; multiplayerManager.roomSettings.discussionTime = 35; break;
                    case 'normal': multiplayerManager.roomSettings.gameDuration = 'normal'; multiplayerManager.roomSettings.discussionTime = 85; break;
                    case 'long': multiplayerManager.roomSettings.gameDuration = 'long'; multiplayerManager.roomSettings.discussionTime = 120; break;
                }
            });
        });
        
        const createRoomBtn = document.getElementById('create-room-btn');
        if (createRoomBtn) {
            createRoomBtn.addEventListener('click', () => {
                const roomName = document.getElementById('room-name-input')?.value.trim();
                if (!roomName) {
                    this.showNotification(langManager.get('custom_room_error_name'), 'error');
                    return;
                }
                multiplayerManager.roomSettings.roomName = roomName;
                const enabledRoles = multiplayerManager.roomSettings.enabledRoles;
                const hasEvil = enabledRoles.some(r => ['ghost', 'spectre'].includes(r));
                const hasGood = enabledRoles.some(r => ['foreseer', 'guardian_angel', 'protector', 'village_chief', 'villager'].includes(r));
                if (!hasEvil || !hasGood) {
                    this.showNotification(langManager.get('custom_room_error_invalid'), 'error');
                    return;
                }
                this.isOnlineMode = true;
                this.isMultiplayer = true;
                this.isHost = true;
                this.customRoomActive = true;
                this.multiplayerSessionId = this.generateSessionId();
                this.existingRoomIds.add(this.multiplayerSessionId);
                gameState.playerCount = multiplayerManager.roomSettings.maxPlayers;
                gameState.discussionTime = multiplayerManager.roomSettings.discussionTime;
                uiManager.showScreen('lobby');
                this.showMultiplayerLobby();
            });
        }
        
        const joinRoomBtn = document.getElementById('join-room-btn');
        if (joinRoomBtn) {
            joinRoomBtn.addEventListener('click', () => {
                const roomCode = document.getElementById('room-code-input')?.value.trim().toUpperCase();
                if (!roomCode) {
                    this.showNotification(
                        langManager.currentLanguage === 'id' ? 'Masukkan kode room!' : 'Please enter a room code!',
                        'error'
                    );
                    return;
                }
                
                if (!this.existingRoomIds.has(roomCode)) {
                    this.showNotification(
                        langManager.currentLanguage === 'id' ? 
                        'Kode room tidak valid! Room tidak ditemukan.' : 
                        'Invalid room code! Room not found.',
                        'error'
                    );
                    const errorDiv = document.getElementById('join-error');
                    if (errorDiv) {
                        errorDiv.textContent = langManager.currentLanguage === 'id' ? 
                            'Room tidak ditemukan. Pastikan kode room benar.' : 
                            'Room not found. Make sure the room code is correct.';
                        errorDiv.classList.remove('hidden');
                    }
                    return;
                }
                
                this.isOnlineMode = true;
                this.isMultiplayer = true;
                this.isHost = false;
                this.customRoomActive = true;
                this.multiplayerSessionId = roomCode;
                uiManager.showScreen('lobby');
                this.showMultiplayerLobby();
            });
        }
        
        const backBtn = document.getElementById('back-from-custom-room');
        if (backBtn) backBtn.addEventListener('click', () => this.goToMenu());
        
        this.updateRolesGrid();
    }

    updateRolesGrid() {
        const rolesGrid = document.getElementById('roles-grid');
        if (!rolesGrid) return;
        
        const allRoles = [
            { id: 'ghost', name: 'Ghost', icon: '👻', team: 'evil' },
            { id: 'spectre', name: 'Spectre', icon: '💀', team: 'evil' },
            { id: 'foreseer', name: 'Foreseer', icon: '🔮', team: 'good' },
            { id: 'guardian_angel', name: 'Guardian Angel', icon: '😇', team: 'good' },
            { id: 'protector', name: 'Protector', icon: '🛡️', team: 'good' },
            { id: 'village_chief', name: 'Village Chief', icon: '👑', team: 'good' },
            { id: 'villager', name: 'Villager', icon: '🧑‍🌾', team: 'good' }
        ];
        
        rolesGrid.innerHTML = '';
        
        allRoles.forEach(role => {
            const isEnabled = multiplayerManager.roomSettings.enabledRoles.includes(role.id);
            const roleCard = document.createElement('div');
            roleCard.className = `role-card ${isEnabled ? 'enabled' : 'disabled'}`;
            roleCard.setAttribute('data-role', role.id);
            roleCard.innerHTML = `
                <span class="role-card-icon">${role.icon}</span>
                <span class="role-card-name">${role.name}</span>
                <span class="role-card-team">${role.team === 'evil' ? '👿' : '😇'}</span>
            `;
            
            roleCard.addEventListener('click', () => {
                if (roleCard.classList.contains('enabled')) {
                    roleCard.classList.remove('enabled');
                    roleCard.classList.add('disabled');
                    multiplayerManager.roomSettings.enabledRoles = 
                        multiplayerManager.roomSettings.enabledRoles.filter(r => r !== role.id);
                } else {
                    roleCard.classList.remove('disabled');
                    roleCard.classList.add('enabled');
                    if (!multiplayerManager.roomSettings.enabledRoles.includes(role.id)) {
                        multiplayerManager.roomSettings.enabledRoles.push(role.id);
                    }
                }
            });
            
            rolesGrid.appendChild(roleCard);
        });
    }

    setupMatchmakingListeners() {
        const skipBtn = document.getElementById('skip-matchmaking-btn');
        if (skipBtn) {
            skipBtn.addEventListener('click', () => {
                this.stopMatchmaking();
                this.isOnlineMode = false;
                this.isMultiplayer = false;
                
                if (gameState.mode === 'campaign' && this.campaignRolesAssigned) {
                    this.showCampaignStoryForRole(gameState.player.role);
                } else if (gameState.mode === 'campaign') {
                    this.startCampaignGame();
                } else {
                    this.startGame();
                }
            });
        }
        
        const backBtn = document.getElementById('back-from-matchmaking');
        if (backBtn) {
            backBtn.addEventListener('click', () => {
                this.stopMatchmaking();
                this.goToMenu();
            });
        }
    }

    startMatchmaking() {
        this.matchmakingActive = true;
        this.matchmakingTimeLeft = 180;
        this.isOnlineMode = true;
        this.isMultiplayer = true;
        
        uiManager.showScreen('matchmaking');
        this.updateMatchmakingDisplay();
        this.updateMatchmakingPlayers();
        
        this.matchmakingTimer = setInterval(() => {
            this.matchmakingTimeLeft--;
            this.updateMatchmakingDisplay();
            
            if (this.matchmakingTimeLeft <= 0) {
                this.stopMatchmaking();
                this.isOnlineMode = false;
                this.isMultiplayer = false;
                
                if (gameState.mode === 'campaign' && this.campaignRolesAssigned) {
                    this.showCampaignStoryForRole(gameState.player.role);
                } else if (gameState.mode === 'campaign') {
                    this.startCampaignGame();
                } else {
                    this.startGame();
                }
            }
        }, 1000);
    }

    stopMatchmaking() {
        this.matchmakingActive = false;
        if (this.matchmakingTimer) {
            clearInterval(this.matchmakingTimer);
            this.matchmakingTimer = null;
        }
    }

    updateMatchmakingDisplay() {
        const timeDisplay = document.getElementById('matchmaking-time');
        if (timeDisplay) {
            const minutes = Math.floor(this.matchmakingTimeLeft / 60);
            const seconds = this.matchmakingTimeLeft % 60;
            timeDisplay.textContent = `${minutes}:${seconds.toString().padStart(2, '0')}`;
        }
        
        const statusDisplay = document.getElementById('matchmaking-status');
        if (statusDisplay) {
            const isId = langManager.currentLanguage === 'id';
            const requiredPlayers = gameState.playerCount;
            const currentPlayers = this.otherPlayers.size + 1;
            
            if (currentPlayers >= requiredPlayers) {
                statusDisplay.textContent = isId ? 'Pemain cukup! Memulai permainan...' : 'Enough players! Starting game...';
                this.stopMatchmaking();
                setTimeout(() => {
                    if (gameState.mode === 'campaign') {
                        this.showCampaignStoryForRole(gameState.player.role);
                    } else {
                        this.startGame();
                    }
                }, 1500);
            } else {
                statusDisplay.textContent = isId ? 
                    `Menunggu pemain... (${currentPlayers}/${requiredPlayers})` : 
                    `Waiting for players... (${currentPlayers}/${requiredPlayers})`;
            }
        }
    }

    updateMatchmakingPlayers() {
        const container = document.getElementById('matchmaking-players');
        if (!container) return;
        
        let html = '';
        
        const hostAvatarUrl = uiManager.getAvatarUrl(gameState.player);
        html += `
            <div class="matchmaking-player-slot filled">
                <img src="${hostAvatarUrl}" alt="" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
                <span style="font-size:30px;display:none;">${gameState.player.avatar}</span>
                <span>${gameState.player.name} (Host)</span>
            </div>
        `;
        
        this.otherPlayers.forEach(player => {
            const avatarUrl = player.avatarUrl || uiManager.getAvatarUrl(player);
            html += `
                <div class="matchmaking-player-slot filled">
                    <img src="${avatarUrl}" alt="" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
                    <span style="font-size:30px;display:none;">${player.avatar}</span>
                    <span>${player.name}</span>
                </div>
            `;
        });
        
        const totalSlots = gameState.playerCount;
        const filledSlots = this.otherPlayers.size + 1;
        for (let i = filledSlots; i < totalSlots; i++) {
            html += `
                <div class="matchmaking-player-slot empty">
                    <span style="font-size:30px;">❓</span>
                    <span>Waiting...</span>
                </div>
            `;
        }
        
        container.innerHTML = html;
    }

    // ============ PROFILE LISTENERS ============
    setupProfileListeners() {
        document.querySelectorAll('.avatar-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const avatar = btn.getAttribute('data-avatar');
                if (avatar) {
                    gameState.player.avatar = avatar;
                    uiManager.updateAvatarPreview(avatar);
                    uiManager.selectAvatar(btn);
                    audioManager.playSoundEffect('click');
                }
            });
        });
        
        const startBtn = document.getElementById('start-profile-btn');
        if (startBtn) {
            startBtn.addEventListener('click', () => {
                const name = uiManager.getPlayerName();
                if (name.length < 1) {
                    this.showNotification(
                        langManager.currentLanguage === 'id' ? '👋 Silakan masukkan namamu!' : '👋 Please enter your name!',
                        'error'
                    );
                    return;
                }
                gameState.player.name = name;
                this.saveProfile();
                this.goToMenu();
                audioManager.playSoundEffect('click');
            });
        }
        
        const backBtn = document.getElementById('back-to-profile');
        if (backBtn) backBtn.addEventListener('click', () => { uiManager.showScreen('profile'); audioManager.playTrack('profile'); this.applyLanguage(); });
        
        const nameInput = document.getElementById('player-name');
        if (nameInput && startBtn) nameInput.addEventListener('keypress', (e) => { if (e.key === 'Enter') startBtn.click(); });
    }

    // ============ MENU LISTENERS ============
    setupMenuListeners() {
        const menuCards = document.querySelectorAll('.menu-card');
        menuCards.forEach(card => {
            card.addEventListener('click', () => {
                const menuType = card.getAttribute('data-menu');
                if (menuType) {
                    this.handleMenuSelection(menuType);
                    audioManager.playSoundEffect('click');
                }
            });
            card.addEventListener('mouseenter', () => audioManager.playSoundEffect('hover'));
        });
        
        const backFromOptions = document.getElementById('back-to-menu');
        if (backFromOptions) backFromOptions.addEventListener('click', () => this.goToMenu());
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
                if (count) {
                    gameState.playerCount = count;
                    audioManager.playSoundEffect('click');
                    
                    if (gameState.mode === 'vs-ai') {
                        this.startGame();
                    } else if (gameState.mode === 'campaign') {
                        this.campaignRolesAssigned = true;
                        gameState.reset();
                        this.createPlayers();
                        this.assignRoles();
                        this.updateMatchmakingPlayers();
                        this.startMatchmaking();
                    } else {
                        this.updateMatchmakingPlayers();
                        this.startMatchmaking();
                    }
                }
            });
        });
        
        const backBtn = document.getElementById('back-from-select');
        if (backBtn) backBtn.addEventListener('click', () => this.goToMenu());
    }

    setupGameListeners() {
        const playAgainBtn = document.getElementById('play-again');
        if (playAgainBtn) playAgainBtn.addEventListener('click', () => { audioManager.playSoundEffect('click'); this.restartGame(); });
        
        const backToMenuBtn = document.getElementById('back-to-menu-btn');
        if (backToMenuBtn) backToMenuBtn.addEventListener('click', () => { audioManager.playSoundEffect('click'); this.goToMenu(); });
        
        const continueStoryBtn = document.getElementById('continue-story');
        if (continueStoryBtn) continueStoryBtn.addEventListener('click', () => { audioManager.playSoundEffect('click'); this.onStoryContinue(); });
        
        const skipStoryBtn = document.getElementById('skip-story');
        if (skipStoryBtn) skipStoryBtn.addEventListener('click', () => { audioManager.playSoundEffect('click'); this.onStoryContinue(); });
    }

    setupSoundEffects() {
        document.addEventListener('mouseover', (e) => {
            if (e.target.matches('button:not(:disabled), .menu-card, .player-slot.selectable, .vote-btn, .role-card')) {
                audioManager.playSoundEffect('hover');
            }
        });
    }

    // ============ MENU HANDLING ============
    handleMenuSelection(menuType) {
        console.log('Handling menu:', menuType);
        
        switch(menuType) {
            case 'vs-ai':
                gameState.mode = 'vs-ai';
                gameState.discussionTime = 85;
                this.isMultiplayer = false;
                this.isOnlineMode = false;
                this.campaignRolesAssigned = false;
                this.hideLeaveMatchButton();
                uiManager.showScreen('playerSelect');
                audioManager.playTrack('menu');
                this.applyLanguage();
                break;
                
            case 'campaign':
                gameState.mode = 'campaign';
                gameState.discussionTime = 85;
                this.isMultiplayer = true;
                this.isOnlineMode = true;
                this.campaignRolesAssigned = false;
                this.hideLeaveMatchButton();
                audioManager.playTrack('menu');
                uiManager.showScreen('playerSelect');
                this.applyLanguage();
                break;
                
            case 'quick-play':
                gameState.mode = 'quick-play';
                gameState.discussionTime = 35;
                gameState.playerCount = 5;
                this.isMultiplayer = true;
                this.isOnlineMode = true;
                this.hideLeaveMatchButton();
                this.updateMatchmakingPlayers();
                this.startMatchmaking();
                break;
                
            case 'custom-room':
                gameState.mode = 'custom-room';
                this.isMultiplayer = true;
                this.isOnlineMode = true;
                this.customRoomActive = true;
                this.hideLeaveMatchButton();
                uiManager.showScreen('customRoom');
                audioManager.playTrack('menu');
                this.applyLanguage();
                this.updateRolesGrid();
                break;
                
            case 'options':
                uiManager.showScreen('options');
                audioManager.playTrack('menu');
                this.applyLanguage();
                const volumeValue = document.getElementById('volume-value');
                const volumeSlider = document.getElementById('volume-slider');
                if (volumeValue && volumeSlider) {
                    volumeSlider.value = audioManager.getVolume();
                    volumeValue.textContent = `${audioManager.getVolume()}%`;
                }
                break;
        }
    }

    // ============ CAMPAIGN STORY ============
    startCampaignGame() {
        gameState.reset();
        this.createPlayers();
        this.assignRoles();
        this.showCampaignStoryForRole(gameState.player.role);
    }

    showCampaignStoryForRole(role) {
        if (!role) return;
        
        const roleData = ROLES[role];
        uiManager.showScreen('story');
        this.applyLanguage();
        
        const storyAvatar = document.getElementById('story-avatar');
        const storyRoleName = document.getElementById('story-role-name');
        const storyText = document.getElementById('story-text');
        
        if (storyAvatar && storyRoleName && storyText) {
            if (roleData.iconUrl) {
                storyAvatar.innerHTML = `<img src="${roleData.iconUrl}" alt="${roleData.name}" class="story-avatar-img" onerror="this.parentElement.innerHTML='${roleData.icon}'">`;
            } else {
                storyAvatar.textContent = roleData.icon;
            }
            storyRoleName.textContent = langManager.getRoleName(role);
            storyText.textContent = langManager.getStory(role);
            audioManager.playTrack(role);
        }
        
        this.pendingCampaignStart = true;
    }

    onStoryContinue() {
        if (this.pendingCampaignStart) {
            this.pendingCampaignStart = false;
            this.startGameAfterStory();
        }
    }

    startGameAfterStory() {
        this.gameActive = true;
        this.showLeaveMatchButton();
        uiManager.showScreen('lobby');
        audioManager.playTrack('night');
        this.applyLanguage();
        this.showRoleReveal();
        uiManager.updateLobbyPlayers(gameState.players);
        uiManager.updateRound(gameState.round);
        uiManager.updatePlayerRoleInfo();
        
        setTimeout(() => { if (window.nightPhase) window.nightPhase.startNight(); }, 4000);
    }

    // ============ GAME FLOW ============
    goToMenu() {
        gameState.reset();
        this.isMultiplayer = false;
        this.isOnlineMode = false;
        this.pendingCampaignStart = false;
        this.customRoomActive = false;
        this.campaignRolesAssigned = false;
        this.gameActive = false;
        this.stopMatchmaking();
        this.hideLeaveMatchButton();
        uiManager.showScreen('menu');
        audioManager.playTrack('menu');
        this.applyLanguage();
    }

    startGame() {
        console.log(`Starting game: ${gameState.mode}, Players: ${gameState.playerCount}`);
        
        gameState.reset();
        this.gameActive = true;
        this.showLeaveMatchButton();
        uiManager.showScreen('lobby');
        audioManager.playTrack('night');
        this.applyLanguage();
        
        this.createPlayers();
        this.assignRoles();
        this.showRoleReveal();
        
        uiManager.updateLobbyPlayers(gameState.players);
        uiManager.updateRound(gameState.round);
        uiManager.updatePlayerRoleInfo();
        
        setTimeout(() => { if (window.nightPhase) window.nightPhase.startNight(); }, 4000);
    }

    showMultiplayerLobby() {
        uiManager.showScreen('lobby');
        this.applyLanguage();
        
        gameState.players = [{
            id: gameState.player.id,
            name: gameState.player.name,
            avatar: gameState.player.avatar,
            role: null, isAlive: true,
            isHuman: true, isHost: this.isHost, isAI: false
        }];
        
        uiManager.updateLobbyPlayers(gameState.players);
        
        const actionButtons = document.getElementById('action-buttons');
        const isId = langManager.currentLanguage === 'id';
        
        if (actionButtons) {
            actionButtons.innerHTML = `
                <div style="text-align: center; padding: 20px; width: 100%;">
                    <p style="color: var(--gold); font-size: 18px; margin-bottom: 10px;">
                        🌐 ${langManager.get('multiplayer_room_title')}
                    </p>
                    <p style="color: var(--text-muted); font-size: 14px;">
                        ${langManager.get('multiplayer_room_code')} 
                        <span style="color: var(--ghost-glow); font-size: 32px; font-weight: bold; letter-spacing: 3px;">${this.multiplayerSessionId}</span>
                    </p>
                    <p style="color: var(--text-muted); font-size: 12px; margin-top: 10px;">
                        ${langManager.get('multiplayer_share')}
                    </p>
                    ${this.isHost ? `
                        <button class="haunted-btn" style="margin-top: 20px;" id="start-multiplayer-btn">
                            ${langManager.get('multiplayer_start_btn')}
                        </button>
                    ` : `
                        <p style="color: var(--text-muted); font-size: 14px; margin-top: 15px;">
                            ${langManager.get('multiplayer_waiting_host')}
                        </p>
                    `}
                </div>
            `;
            
            const startBtn = document.getElementById('start-multiplayer-btn');
            if (startBtn && this.isHost) {
                startBtn.addEventListener('click', () => {
                    gameState.playerCount = multiplayerManager.roomSettings.maxPlayers;
                    gameState.discussionTime = multiplayerManager.roomSettings.discussionTime;
                    this.startGame();
                });
            }
        }
    }

    createPlayers() {
        gameState.players = [];
        
        gameState.players.push({
            id: gameState.player.id,
            name: gameState.player.name,
            avatar: gameState.player.avatar,
            role: null, isAlive: true, hasVoted: false, voteTarget: null,
            isProtected: false, protectionType: null, extraLife: false,
            isHaunted: false, hauntedBy: null, hauntedRound: 0,
            promotedBy: null,
            isHuman: true, isHost: true, isAI: false
        });
        
        if (this.isMultiplayer && !this.isOnlineMode) {
            this.createMultiplayerSlots();
        } else if (this.isOnlineMode && this.otherPlayers.size > 0) {
            this.otherPlayers.forEach((playerData, playerId) => {
                gameState.players.push({
                    id: playerId, name: playerData.name, avatar: playerData.avatar,
                    role: null, isAlive: true, hasVoted: false, voteTarget: null,
                    isProtected: false, protectionType: null, extraLife: false,
                    isHaunted: false, hauntedBy: null, hauntedRound: 0,
                    promotedBy: null,
                    isHuman: true, isHost: false, isAI: false, isConnected: true
                });
            });
            const remainingSlots = gameState.playerCount - gameState.players.length;
            if (remainingSlots > 0) this.createAIPlayersForRemaining(remainingSlots);
        } else {
            this.createAIPlayers();
        }
    }

    createMultiplayerSlots() {
        const playerNames = ['Player 2', 'Player 3', 'Player 4', 'Player 5', 'Player 6', 'Player 7', 'Player 8', 'Player 9', 'Player 10'];
        const defaultAvatars = ['🧑', '👩', '🧔', '👱', '👴', '👵', '🧑', '👩', '🧔'];
        
        for (let i = 1; i < gameState.playerCount; i++) {
            gameState.players.push({
                id: `player_${i}`, name: playerNames[i-1] || `Player ${i+1}`, avatar: defaultAvatars[i-1] || '👤',
                role: null, isAlive: true, hasVoted: false, voteTarget: null,
                isProtected: false, protectionType: null, extraLife: false,
                isHaunted: false, hauntedBy: null, hauntedRound: 0,
                promotedBy: null,
                isHuman: true, isHost: false, isConnected: false, isAI: false
            });
        }
    }

    createAIPlayers() {
        const aiNames = ['Sarah', 'Michael', 'Emily', 'David', 'Jessica', 'James', 'Amanda', 'Robert', 'Lisa', 'William'];
        const aiAvatars = ['🧑', '👩', '🧔', '👱', '👴', '👵', '🧑', '👩', '🧔', '👱'];
        
        for (let i = 1; i < gameState.playerCount; i++) {
            const aiIndex = i - 1;
            gameState.players.push({
                id: `player_${i}`, name: aiNames[aiIndex % aiNames.length], avatar: aiAvatars[aiIndex % aiAvatars.length],
                avatarIndex: aiIndex,
                role: null, isAlive: true, hasVoted: false, voteTarget: null,
                isProtected: false, protectionType: null, extraLife: false,
                isHaunted: false, hauntedBy: null, hauntedRound: 0,
                promotedBy: null,
                isHuman: false, isAI: true
            });
        }
    }

    createAIPlayersForRemaining(count) {
        const aiNames = ['Bot Sarah', 'Bot Michael', 'Bot Emily', 'Bot David', 'Bot Jessica'];
        const aiAvatars = ['🧑', '👩', '🧔', '👱', '👴'];
        const startIndex = gameState.players.length;
        
        for (let i = 0; i < count; i++) {
            const aiIndex = startIndex + i;
            gameState.players.push({
                id: `player_${aiIndex}`, name: aiNames[i % aiNames.length], avatar: aiAvatars[i % aiAvatars.length],
                avatarIndex: aiIndex,
                role: null, isAlive: true, hasVoted: false, voteTarget: null,
                isProtected: false, protectionType: null, extraLife: false,
                isHaunted: false, hauntedBy: null, hauntedRound: 0,
                promotedBy: null,
                isHuman: false, isAI: true
            });
        }
    }

    assignRoles() {
        const roles = assignRoles(gameState.playerCount);
        
        for (let i = 0; i < gameState.players.length; i++) {
            gameState.players[i].role = roles[i];
            if (gameState.players[i].id === gameState.player.id) {
                gameState.player.role = roles[i];
            }
        }
        
        // Set max promotions based on player count
        if (gameState.playerCount === 5) gameState.villageChiefMaxPromotions = 0; // No chief in 5p
        else if (gameState.playerCount === 10) gameState.villageChiefMaxPromotions = 2;
        
        gameState.hasVillageChief = gameState.players.some(p => p.role === 'village_chief');
        gameState.hasForeseer = gameState.players.some(p => p.role === 'foreseer');
        gameState.hasSpectre = gameState.players.some(p => p.role === 'spectre');
        
        console.log('Roles assigned:', gameState.players.map(p => `${p.name}: ${p.role}`).join(', '));
    }

    showRoleReveal() {
        const role = gameState.player.role;
        if (!role) return;
        
        const roleData = ROLES[role];
        const isId = langManager.currentLanguage === 'id';
        
        const overlay = document.createElement('div');
        overlay.className = 'role-reveal-overlay';
        overlay.style.cssText = `
            position: fixed; top: 0; left: 0; width: 100%; height: 100%;
            background: rgba(0, 0, 0, 0.9); display: flex; justify-content: center;
            align-items: center; z-index: 3000; animation: fadeIn 0.5s ease;
        `;
        
        const iconHtml = roleData.iconUrl 
            ? `<img src="${roleData.iconUrl}" alt="${roleData.name}" style="width:120px;height:120px;object-fit:contain;margin:0 auto 20px;animation: ghostFloat 3s ease-in-out infinite;filter: drop-shadow(0 0 15px rgba(126, 200, 227, 0.5));">`
            : `<div style="font-size:80px;margin-bottom:20px;">${roleData.icon}</div>`;
        
        const teamText = roleData.team === 'evil' ? 
            (isId ? '👻 Jahat (Hantu)' : '👻 Evil (Ghosts)') : 
            (isId ? '🏘️ Baik (Kota)' : '🏘️ Good (Town)');
        
        overlay.innerHTML = `
            <div style="background: rgba(15, 15, 30, 0.95); border: 2px solid var(--gold); border-radius: 20px; padding: 40px; max-width: 500px; width: 90%; text-align: center; box-shadow: 0 0 30px rgba(201, 168, 76, 0.3);">
                ${iconHtml}
                <h2 style="color: var(--gold); font-size: 22px; margin-bottom: 8px;">${isId ? 'Peranmu:' : 'Your Role:'}</h2>
                <h1 style="color: var(--ghost-glow); font-size: 32px; margin-bottom: 15px;">${langManager.getRoleName(role)}</h1>
                <p style="color: var(--text-light); margin-bottom: 15px; line-height: 1.5;">${langManager.getRoleDescription(role)}</p>
                <p style="color: var(--text-muted); margin-bottom: 20px; font-style: italic; font-size: 14px;">${langManager.getRoleAbilityDetail(role)}</p>
                <p style="color: var(--text-muted); font-size: 12px; margin-bottom: 20px;">Team: ${teamText}</p>
                <button class="haunted-btn" style="margin-top: 10px;" onclick="this.closest('.role-reveal-overlay').remove();">${isId ? 'MENGERTI' : 'UNDERSTOOD'}</button>
            </div>
        `;
        
        document.body.appendChild(overlay);
        
        setTimeout(() => {
            if (overlay.parentNode) {
                overlay.style.animation = 'fadeOut 0.3s ease forwards';
                setTimeout(() => overlay.remove(), 300);
            }
        }, 6000);
        
        if (role === 'ghost' || role === 'spectre') {
            audioManager.playSoundEffect('night_transition');
        } else {
            audioManager.playSoundEffect('protect');
        }
    }

    // ============ REMOTE PLAYER HANDLERS ============
    handleRemotePlayerAction(playerId, action) {
        if (window.nightPhase) window.nightPhase.submitNightAction(playerId, action);
    }

    handleRemotePlayerVote(playerId, targetId) {
        if (window.votingPhase) window.votingPhase.castVote(playerId, targetId);
    }

    addJoinedPlayer(playerSlot, playerName, playerAvatar) {
        const player = gameState.players.find(p => p.id === playerSlot);
        if (player && player.isHuman && !player.isHost) {
            player.name = playerName;
            player.avatar = playerAvatar;
            player.isConnected = true;
            uiManager.updateLobbyPlayers(gameState.players);
        }
    }

    generateSessionId() {
        if (!this.multiplayerSessionId) {
            this.multiplayerSessionId = Math.random().toString(36).substring(2, 8).toUpperCase();
        }
        return this.multiplayerSessionId;
    }

    showNotification(message, type = 'info') {
        const area = document.getElementById('notification-area');
        if (!area) return;
        
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.textContent = message;
        area.appendChild(notification);
        
        setTimeout(() => {
            notification.style.animation = 'fadeOut 0.3s ease forwards';
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }

    restartGame() {
        gameState.reset();
        this.campaignRolesAssigned = false;
        this.startGame();
    }

    // ============ LOCAL STORAGE ============
    saveProfile() {
        const profile = { name: gameState.player.name, avatar: gameState.player.avatar };
        localStorage.setItem('hauntedTown_profile', JSON.stringify(profile));
    }

    loadProfile() {
        const saved = localStorage.getItem('hauntedTown_profile');
        if (saved) {
            try {
                const profile = JSON.parse(saved);
                gameState.player.name = profile.name || '';
                gameState.player.avatar = profile.avatar || '👤';
                
                const nameInput = document.getElementById('player-name');
                if (nameInput) nameInput.value = profile.name || '';
                uiManager.updateAvatarPreview(profile.avatar || '👤');
            } catch (e) {
                console.log('Failed to load profile');
            }
        }
    }
}

// Initialize game when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    console.log('👻 DOM loaded, initializing Haunted Town v2.0...');
    window.game = new Game();
});

// Handle page unload
window.addEventListener('beforeunload', () => {
    gameState.stopTimer();
    audioManager.stopMusic();
    if (window.game && window.game.pingInterval) {
        clearInterval(window.game.pingInterval);
    }
});