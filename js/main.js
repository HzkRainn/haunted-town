// ============ MAIN GAME CONTROLLER - AVATAR INDEX FOR AI ============

class Game {
    constructor() {
        this.isMultiplayer = false;
        this.multiplayerSessionId = null;
        this.otherPlayers = new Map();
        this.init();
    }

    init() {
        console.log('👻 Haunted Town initialized');
        console.log('Language:', langManager.currentLanguage);
        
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
        this.setupLanguageListeners();
        
        this.setupSoundEffects();
        
        // Load saved data
        this.loadProfile();
        
        // Apply language
        this.applyLanguage();
        
        // Start background music
        audioManager.playTrack('profile');
        
        // Show profile screen
        uiManager.showScreen('profile');
        
        console.log('Game ready!');
    }

    // ============ LANGUAGE SYSTEM ============
    applyLanguage() {
        const translations = {
            'profile-title': 'profile_title',
            'profile-subtitle': 'profile_subtitle',
            'profile-choose-avatar': 'profile_choose_avatar',
            'profile-your-name': 'profile_your_name',
            'profile-enter-town': 'profile_enter_town',
            'profile-version': 'profile_version',
            'menu-title': 'menu_title',
            'menu-subtitle': 'menu_subtitle',
            'menu-vs-ai': 'menu_vs_ai',
            'menu-vs-ai-desc': 'menu_vs_ai_desc',
            'menu-vs-ai-detail1': 'menu_vs_ai_detail1',
            'menu-vs-ai-detail2': 'menu_vs_ai_detail2',
            'menu-campaign': 'menu_campaign',
            'menu-campaign-desc': 'menu_campaign_desc',
            'menu-campaign-detail1': 'menu_campaign_detail1',
            'menu-campaign-detail2': 'menu_campaign_detail2',
            'menu-quick-play': 'menu_quick_play',
            'menu-quick-play-desc': 'menu_quick_play_desc',
            'menu-quick-play-detail1': 'menu_quick_play_detail1',
            'menu-quick-play-detail2': 'menu_quick_play_detail2',
            'menu-options': 'menu_options',
            'menu-options-desc': 'menu_options_desc',
            'menu-options-detail1': 'menu_options_detail1',
            'menu-options-detail2': 'menu_options_detail2',
            'menu-hint': 'menu_hint',
            'menu-back-to-profile': 'menu_back_to_profile',
            'options-title': 'options_title',
            'options-back': 'options_back',
            'options-volume': 'options_volume',
            'options-language': 'options_language',
            'options-game-settings': 'options_game_settings',
            'options-coming-soon': 'options_coming_soon',
            'options-saved': 'options_saved',
            'player-select-title': 'player_select_title',
            'player-select-desc': 'player_select_desc',
            'player-select-5': 'player_select_5',
            'player-select-5-desc': 'player_select_5_desc',
            'player-select-10': 'player_select_10',
            'player-select-10-desc': 'player_select_10_desc',
            'player-select-back': 'player_select_back',
            'story-title': 'story_title',
            'story-continue': 'story_continue',
            'story-skip': 'story_skip',
            'lobby-round': 'lobby_round',
            'lobby-time': 'lobby_time',
            'lobby-your-role': 'lobby_your_role',
            'lobby-chat-title': 'lobby_chat_title',
            'lobby-chat-hint': 'lobby_chat_hint',
            'lobby-vote-title': 'lobby_vote_title',
            'lobby-vote-instruction': 'lobby_vote_instruction',
            'lobby-skip-vote': 'lobby_skip_vote',
            'lobby-skip-vote-btn': 'lobby_skip_vote_btn',
            'result-play-again': 'result_play_again',
            'result-main-menu': 'result_main_menu'
        };
        
        for (const [elementId, translationKey] of Object.entries(translations)) {
            const element = document.getElementById(elementId);
            if (element) {
                element.textContent = langManager.get(translationKey);
            }
        }
        
        // Update placeholders
        const playerNameInput = document.getElementById('player-name');
        if (playerNameInput) {
            playerNameInput.placeholder = langManager.get('profile_enter_name');
        }
        
        const chatInput = document.getElementById('chat-input');
        if (chatInput) {
            chatInput.placeholder = langManager.get('lobby_chat_placeholder');
        }
        
        const sendBtn = document.getElementById('send-message');
        if (sendBtn) {
            sendBtn.textContent = langManager.get('lobby_send');
        }
        
        // Update language buttons
        document.querySelectorAll('.language-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        const activeLangBtn = document.getElementById(`lang-${langManager.currentLanguage}-btn`);
        if (activeLangBtn) {
            activeLangBtn.classList.add('active');
        }
    }

    setupLanguageListeners() {
        document.querySelectorAll('.language-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const lang = btn.getAttribute('data-lang');
                langManager.setLanguage(lang);
                this.applyLanguage();
                audioManager.playSoundEffect('click');
                console.log('Language changed to:', lang);
            });
        });
    }

    // ============ EVENT LISTENERS SETUP ============
    setupProfileListeners() {
        document.querySelectorAll('.avatar-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const avatar = btn.getAttribute('data-avatar');
                gameState.player.avatar = avatar;
                uiManager.updateAvatarPreview(avatar);
                uiManager.selectAvatar(btn);
                audioManager.playSoundEffect('click');
            });
        });
        
        const startBtn = document.getElementById('start-profile-btn');
        if (startBtn) {
            startBtn.addEventListener('click', () => {
                const name = uiManager.getPlayerName();
                if (name.length < 1) {
                    const alertMsg = langManager.currentLanguage === 'id' ? 
                        '👋 Silakan masukkan namamu terlebih dahulu!' : 
                        '👋 Please enter your name first!';
                    alert(alertMsg);
                    return;
                }
                
                gameState.player.name = name;
                this.saveProfile();
                this.goToMenu();
                audioManager.playSoundEffect('click');
            });
        }
        
        const backBtn = document.getElementById('back-to-profile');
        if (backBtn) {
            backBtn.addEventListener('click', () => {
                uiManager.showScreen('profile');
                audioManager.playTrack('profile');
                this.applyLanguage();
            });
        }
        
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
            
            card.addEventListener('mouseenter', () => {
                audioManager.playSoundEffect('hover');
            });
        });
        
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
        const playAgainBtn = document.getElementById('play-again');
        if (playAgainBtn) {
            playAgainBtn.addEventListener('click', () => {
                audioManager.playSoundEffect('click');
                this.restartGame();
            });
        }
        
        const backToMenuBtn = document.getElementById('back-to-menu-btn');
        if (backToMenuBtn) {
            backToMenuBtn.addEventListener('click', () => {
                audioManager.playSoundEffect('click');
                this.goToMenu();
            });
        }
        
        const continueStoryBtn = document.getElementById('continue-story');
        if (continueStoryBtn) {
            continueStoryBtn.addEventListener('click', () => {
                audioManager.playSoundEffect('click');
                this.onStoryContinue();
            });
        }
        
        const skipStoryBtn = document.getElementById('skip-story');
        if (skipStoryBtn) {
            skipStoryBtn.addEventListener('click', () => {
                audioManager.playSoundEffect('click');
                this.onStoryContinue();
            });
        }
    }

    setupSoundEffects() {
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
                this.applyLanguage();
                break;
                
            case 'campaign':
                gameState.mode = 'campaign';
                gameState.discussionTime = 85;
                this.isMultiplayer = true;
                audioManager.playTrack('menu');
                uiManager.showScreen('playerSelect');
                this.applyLanguage();
                break;
                
            case 'quick-play':
                gameState.mode = 'quick-play';
                gameState.discussionTime = 35;
                gameState.playerCount = 5;
                this.isMultiplayer = true;
                this.startGame();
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

    // ============ CAMPAIGN STORY SYSTEM ============
    startCampaignGame() {
        console.log('Starting campaign game...');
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
        console.log('Starting campaign game after story...');
        uiManager.showScreen('lobby');
        audioManager.playTrack('night');
        this.applyLanguage();
        
        const lobbyScreen = document.getElementById('lobby-screen');
        if (lobbyScreen) {
            lobbyScreen.style.padding = '10px';
        }
        
        this.showRoleReveal();
        uiManager.updateLobbyPlayers(gameState.players);
        uiManager.updateRound(gameState.round);
        uiManager.updatePlayerRoleInfo();
        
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
        this.applyLanguage();
        console.log('Returned to main menu');
    }

    startGame() {
        console.log(`Starting game: ${gameState.mode}, Players: ${gameState.playerCount}`);
        console.log(`Mode: ${this.isMultiplayer ? 'Multiplayer (no AI)' : 'VS AI'}`);
        
        gameState.reset();
        uiManager.showScreen('lobby');
        audioManager.playTrack('night');
        this.applyLanguage();
        
        const lobbyScreen = document.getElementById('lobby-screen');
        if (lobbyScreen) {
            lobbyScreen.style.padding = '10px';
        }
        
        this.createPlayers();
        this.assignRoles();
        this.showRoleReveal();
        
        uiManager.updateLobbyPlayers(gameState.players);
        uiManager.updateRound(gameState.round);
        uiManager.updatePlayerRoleInfo();
        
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
            isHost: true,
            isAI: false
        });
        
        if (this.isMultiplayer) {
            this.createMultiplayerSlots();
        } else {
            this.createAIPlayers();
        }
        
        console.log(`Created ${gameState.players.length} players (${this.isMultiplayer ? 'Multiplayer' : 'VS AI'})`);
    }

    createMultiplayerSlots() {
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
                isConnected: false,
                isAI: false
            });
        }
        
        console.log(`Multiplayer: Created ${gameState.players.length - 1} player slots`);
        this.showMultiplayerWaitingMessage();
    }

    createAIPlayers() {
        const aiNames = [
            'Sarah', 'Michael', 'Emily', 'David', 'Jessica',
            'James', 'Amanda', 'Robert', 'Lisa', 'William'
        ];
        
        const aiAvatars = ['🧑', '👩', '🧔', '👱', '👴', '👵', '🧑', '👩', '🧔', '👱'];
        
        for (let i = 1; i < gameState.playerCount; i++) {
            const aiIndex = i - 1;
            gameState.players.push({
                id: `player_${i}`,
                name: aiNames[aiIndex % aiNames.length],
                avatar: aiAvatars[aiIndex % aiAvatars.length],
                avatarIndex: aiIndex, // Untuk mengambil avatar URL dari uiManager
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
        const actionButtons = document.getElementById('action-buttons');
        if (actionButtons) {
            const modeText = langManager.get('multiplayer_mode');
            const waitingText = langManager.get('multiplayer_waiting');
            const sessionText = langManager.get('multiplayer_session');
            
            actionButtons.innerHTML = `
                <div style="text-align: center; padding: 20px; width: 100%;">
                    <p style="color: var(--gold); font-size: 18px; margin-bottom: 10px;">
                        🌐 ${modeText}
                    </p>
                    <p style="color: var(--text-muted); font-size: 14px;">
                        ${waitingText}
                    </p>
                    <p style="color: var(--text-muted); font-size: 12px; margin-top: 10px;">
                        ${sessionText} <span style="color: var(--ghost-glow);">${this.generateSessionId()}</span>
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

    handleRemotePlayerAction(playerId, action) {
        if (window.nightPhase) {
            window.nightPhase.submitNightAction(playerId, action);
        }
    }

    handleRemotePlayerVote(playerId, targetId) {
        if (window.votingPhase) {
            window.votingPhase.castVote(playerId, targetId);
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
        
        const iconHtml = roleData.iconUrl 
            ? `<img src="${roleData.iconUrl}" alt="${roleData.name}" class="role-icon-img-large" onerror="this.style.display='none';" style="width:120px;height:120px;object-fit:contain;margin:0 auto 20px;animation: ghostFloat 3s ease-in-out infinite;filter: drop-shadow(0 0 15px rgba(126, 200, 227, 0.5));">`
            : '';
        
        const teamText = roleData.team === 'evil' ? 
            (isId ? '👻 Jahat (Hantu)' : '👻 Evil (Ghosts)') : 
            (isId ? '🏘️ Baik (Kota)' : '🏘️ Good (Town)');
        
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
                ${iconHtml}
                <div class="role-icon-fallback" style="font-size:80px;margin-bottom:20px;${roleData.iconUrl ? 'display:none;' : ''}">${roleData.icon}</div>
                <h2 style="color: var(--gold); font-size: 22px; margin-bottom: 8px;">
                    ${isId ? 'Peranmu:' : 'Your Role:'}
                </h2>
                <h1 style="color: var(--ghost-glow); font-size: 32px; margin-bottom: 15px; text-shadow: 0 0 20px rgba(126, 200, 227, 0.5);">
                    ${langManager.getRoleName(role)}
                </h1>
                <p style="color: var(--text-light); margin-bottom: 15px; line-height: 1.5;">
                    ${langManager.getRoleDescription(role)}
                </p>
                <p style="color: var(--text-muted); margin-bottom: 20px; font-style: italic; font-size: 14px;">
                    ${langManager.getRoleAbilityDetail(role)}
                </p>
                <p style="color: var(--text-muted); font-size: 12px; margin-bottom: 20px;">
                    Team: ${teamText}
                </p>
                <button class="haunted-btn" style="margin-top: 10px;" 
                        onclick="this.closest('.role-reveal-overlay').remove();">
                    ${isId ? 'MENGERTI' : 'UNDERSTOOD'}
                </button>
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