// ============ LANGUAGE SYSTEM - COMPLETE KEYS ============

class LanguageManager {
    constructor() {
        this.currentLanguage = 'en';
        this.loadLanguage();
    }

    translations = {
        en: {
            // Profile
            profile_title: '👻 HAUNTED TOWN 🏚️',
            profile_subtitle: 'Mystery Survival Game',
            profile_choose_avatar: 'Choose Your Avatar',
            profile_your_name: 'Your Name',
            profile_enter_name: 'Enter your name...',
            profile_enter_town: 'ENTER TOWN',
            profile_version: 'v2.0 - Multiplayer',
            
            // Menu
            menu_title: 'HAUNTED TOWN',
            menu_subtitle: 'Choose Your Destiny',
            menu_vs_ai: 'VS AI',
            menu_vs_ai_desc: 'Practice against cunning AI opponents',
            menu_vs_ai_detail1: '• 85s Discussion Time',
            menu_vs_ai_detail2: '• 5-10 Players',
            menu_campaign: 'CAMPAIGN',
            menu_campaign_desc: 'Story-driven mystery adventure',
            menu_campaign_detail1: '• Character Backstories',
            menu_campaign_detail2: '• 85s Discussion + Matchmaking',
            menu_quick_play: 'QUICK PLAY',
            menu_quick_play_desc: 'Fast 35-second discussion rounds',
            menu_quick_play_detail1: '• 5 Players + Matchmaking',
            menu_quick_play_detail2: '• No Backstory',
            menu_custom_room: 'CUSTOM ROOM',
            menu_custom_room_desc: 'Create or join online rooms',
            menu_custom_room_detail1: '• Full Multiplayer',
            menu_custom_room_detail2: '• Custom Rules & Settings',
            menu_options: 'OPTIONS',
            menu_options_desc: 'Settings, Audio & Language',
            menu_options_detail1: '• Background Music',
            menu_options_detail2: '• Language Settings',
            menu_hint: 'Select a game mode to begin your haunted adventure...',
            menu_back_to_profile: 'Back to Profile',
            
            // Options
            options_title: '⚙️ OPTIONS',
            options_back: 'Back to Menu',
            options_volume: 'Background Music Volume',
            options_language: 'Language / Bahasa',
            options_game_settings: '🎮 Game Settings',
            options_coming_soon: 'Additional game settings will be available in future updates.',
            options_saved: 'Changes are saved automatically',
            
            // Custom Room
            custom_room_title: '🌐 CUSTOM ROOM',
            custom_room_back: 'Back to Menu',
            custom_room_create_tab: 'Create Room',
            custom_room_join_tab: 'Join Room',
            custom_room_name_label: 'Room Name',
            custom_room_name_placeholder: 'Enter room name...',
            custom_room_players_label: 'Max Players',
            custom_room_duration_label: 'Game Duration',
            custom_room_duration_quick: 'Quick (35s)',
            custom_room_duration_normal: 'Normal (85s)',
            custom_room_duration_long: 'Long (120s)',
            custom_room_roles_label: 'Enabled Roles',
            custom_room_create_btn: 'CREATE ROOM',
            custom_room_join_btn: 'JOIN ROOM',
            custom_room_code_label: 'Room Code',
            custom_room_code_placeholder: 'Enter room code...',
            custom_room_error_not_found: 'Room not found!',
            custom_room_error_full: 'Room is full!',
            custom_room_error_invalid: 'Must have at least 1 evil and 1 good role!',
            custom_room_error_name: 'Please enter a room name!',
            
            // Player Select
            player_select_title: '👥 SELECT PLAYERS',
            player_select_desc: 'Choose how many players will be in the game',
            player_select_5: 'Players',
            player_select_5_desc: 'Faster game, 1 Ghost',
            player_select_10: 'Players',
            player_select_10_desc: 'Full experience, 2 Ghosts + Spectre',
            player_select_back: 'Back to Menu',
            
            // Story
            story_title: '📜 Character Story',
            story_continue: 'CONTINUE',
            story_skip: 'Skip Story',
            
            // Matchmaking
            matchmaking_title: '🔍 Finding Players...',
            matchmaking_waiting: 'Waiting for players to join...',
            matchmaking_time: 'Time remaining:',
            matchmaking_skip: 'Skip & Play with AI',
            
            // Game Lobby
            lobby_round: 'Round',
            lobby_night: 'NIGHT 🌙',
            lobby_discussion: 'DISCUSSION 💬',
            lobby_voting: 'VOTING 🗳️',
            lobby_time: 'Time',
            lobby_your_role: 'Your Role:',
            lobby_unknown: 'Unknown',
            lobby_chat_title: '💬 TOWN DISCUSSION',
            lobby_chat_hint: 'Share your thoughts...',
            lobby_chat_placeholder: 'Type your message...',
            lobby_send: 'Send',
            lobby_vote_title: '🗳️ VOTE TO ELIMINATE',
            lobby_vote_instruction: 'Select a player to vote out of the town',
            lobby_skip_vote: 'Cast your decision...',
            lobby_skip_vote_btn: 'Skip Voting This Round',
            lobby_voted: '✓ Voted',
            
            // Multiplayer Lobby
            multiplayer_room_title: '🌐 Multiplayer Room',
            multiplayer_room_code: 'Room Code:',
            multiplayer_share: 'Share this code with friends to join',
            multiplayer_players: 'Players:',
            multiplayer_start_btn: 'START GAME',
            multiplayer_waiting_host: 'Waiting for host to start the game...',
            
            // Actions
            action_haunt: '👻 Haunt a Player',
            action_infect: '💀 Infect a Player',
            action_investigate: '🔮 Investigate',
            action_instant_predict: '👁️ Instant Predict (100% Accurate)',
            action_shield: '🛡️ Grant Shield',
            action_extra_life: '💖 Extra Life',
            action_protect: '🛡️ Protect a Player',
            action_promote: '👑 Promote a Villager',
            action_cancel: '✕ Cancel',
            action_submitted: '✓ Action submitted. Waiting for dawn...',
            action_cooldown: 'Cooldown',
            action_no_actions: 'No actions available',
            action_villager_wait: '🌙 Night falls over the town...',
            action_villager_no_action: 'You have no night actions. Wait for dawn.',
            action_dead_message: 'You are dead. You can only observe.',
            
            // Night Results
            night_dawn: '🌅 Dawn Breaks',
            night_peace: 'The night passed peacefully. Everyone survived.',
            night_death: 'was found dead this morning.',
            night_relief: 'The town breathes a collective sigh of relief...',
            night_fear: 'Fear and paranoia grip the remaining townspeople...',
            night_continue: 'Click anywhere to continue',
            
            // Discussion
            discussion_start: 'Discussion has started. Share your thoughts!',
            discussion_end: '⚖️ Discussion time is over! Prepare to vote.',
            discussion_choose: 'Choose wisely... The fate of the town depends on your decision.',
            discussion_warning: '⚠️ 5 seconds remaining! Wrap up your discussions.',
            discussion_hurry: '⚠️ Hurry! Cast your vote or skip!',
            discussion_vote_time: 'Time to vote! Choose who to eliminate from the town.',
            discussion_dead_cant_chat: 'You are dead and cannot participate in discussions.',
            
            // Voting
            vote_eliminated: 'was eliminated by the town\'s vote!',
            vote_saved: 'had an extra life and survived elimination!',
            vote_tie: 'The vote was tied! No one was eliminated.',
            vote_no_votes: 'Not enough votes. No one was eliminated.',
            vote_skip: '✓ Vote Skipped',
            vote_decision_made: 'Decision has been made',
            vote_no_elimination: 'No elimination will occur',
            
            // Results
            result_villagers_win: '🎉 TOWN SURVIVES!',
            result_villagers_sub: 'The darkness has been vanquished... for now.',
            result_ghosts_win: '👻 DARKNESS PREVAILS',
            result_ghosts_sub: 'The town has fallen into shadow...',
            result_role_reveals: 'Role Reveals:',
            result_mvp: 'MVP',
            result_contribution_score: 'Contribution Score',
            result_play_again: '🔄 PLAY AGAIN',
            result_main_menu: '🏠 MAIN MENU',
            
            // Role names
            role_ghost: 'Ghost',
            role_spectre: 'Spectre',
            role_foreseer: 'Foreseer',
            role_guardian_angel: 'Guardian Angel',
            role_protector: 'Protector',
            role_village_chief: 'Village Chief',
            role_villager: 'Villager',
            
            // Misc
            multiplayer_mode: 'Multiplayer Mode',
            multiplayer_waiting: 'Waiting for other players to join...',
            multiplayer_session: 'Session ID:',
            dead_player: '💀 Dead',
            protected_player: '🛡️ Protected',
            extra_life_player: '💖 Extra Life'
        },
        id: {
            // Profile
            profile_title: '👻 KOTA BERHANTU 🏚️',
            profile_subtitle: 'Game Misteri Bertahan Hidup',
            profile_choose_avatar: 'Pilih Avatarmu',
            profile_your_name: 'Namamu',
            profile_enter_name: 'Masukkan namamu...',
            profile_enter_town: 'MASUK KOTA',
            profile_version: 'v2.0 - Multiplayer',
            
            // Menu
            menu_title: 'KOTA BERHANTU',
            menu_subtitle: 'Pilih Takdirmu',
            menu_vs_ai: 'VS AI',
            menu_vs_ai_desc: 'Berlatih melawan lawan AI yang licik',
            menu_vs_ai_detail1: '• Waktu Diskusi 85 detik',
            menu_vs_ai_detail2: '• 5-10 Pemain',
            menu_campaign: 'KAMPANYE',
            menu_campaign_desc: 'Petualangan misteri berbasis cerita',
            menu_campaign_detail1: '• Latar Belakang Karakter',
            menu_campaign_detail2: '• 85 detik + Matchmaking',
            menu_quick_play: 'PERMAINAN CEPAT',
            menu_quick_play_desc: 'Ronde diskusi cepat 35 detik',
            menu_quick_play_detail1: '• 5 Pemain + Matchmaking',
            menu_quick_play_detail2: '• Tanpa Latar Belakang',
            menu_custom_room: 'ROOM KUSTOM',
            menu_custom_room_desc: 'Buat atau gabung room online',
            menu_custom_room_detail1: '• Multiplayer Penuh',
            menu_custom_room_detail2: '• Aturan & Pengaturan Kustom',
            menu_options: 'PENGATURAN',
            menu_options_desc: 'Pengaturan, Audio & Bahasa',
            menu_options_detail1: '• Musik Latar',
            menu_options_detail2: '• Pengaturan Bahasa',
            menu_hint: 'Pilih mode permainan untuk memulai petualangan berhantumu...',
            menu_back_to_profile: 'Kembali ke Profil',
            
            // Options
            options_title: '⚙️ PENGATURAN',
            options_back: 'Kembali ke Menu',
            options_volume: 'Volume Musik Latar',
            options_language: 'Bahasa / Language',
            options_game_settings: '🎮 Pengaturan Game',
            options_coming_soon: 'Pengaturan game tambahan akan tersedia di pembaruan mendatang.',
            options_saved: 'Perubahan disimpan otomatis',
            
            // Custom Room
            custom_room_title: '🌐 ROOM KUSTOM',
            custom_room_back: 'Kembali ke Menu',
            custom_room_create_tab: 'Buat Room',
            custom_room_join_tab: 'Gabung Room',
            custom_room_name_label: 'Nama Room',
            custom_room_name_placeholder: 'Masukkan nama room...',
            custom_room_players_label: 'Maksimal Pemain',
            custom_room_duration_label: 'Durasi Game',
            custom_room_duration_quick: 'Cepat (35 detik)',
            custom_room_duration_normal: 'Normal (85 detik)',
            custom_room_duration_long: 'Lama (120 detik)',
            custom_room_roles_label: 'Role yang Diaktifkan',
            custom_room_create_btn: 'BUAT ROOM',
            custom_room_join_btn: 'GABUNG ROOM',
            custom_room_code_label: 'Kode Room',
            custom_room_code_placeholder: 'Masukkan kode room...',
            custom_room_error_not_found: 'Room tidak ditemukan!',
            custom_room_error_full: 'Room sudah penuh!',
            custom_room_error_invalid: 'Harus ada minimal 1 role jahat dan 1 role baik!',
            custom_room_error_name: 'Silakan masukkan nama room!',
            
            // Player Select
            player_select_title: '👥 PILIH PEMAIN',
            player_select_desc: 'Pilih berapa banyak pemain yang akan bermain',
            player_select_5: 'Pemain',
            player_select_5_desc: 'Permainan cepat, 1 Hantu',
            player_select_10: 'Pemain',
            player_select_10_desc: 'Pengalaman penuh, 2 Hantu + Spekter',
            player_select_back: 'Kembali ke Menu',
            
            // Story
            story_title: '📜 Cerita Karakter',
            story_continue: 'LANJUTKAN',
            story_skip: 'Lewati Cerita',
            
            // Matchmaking
            matchmaking_title: '🔍 Mencari Pemain...',
            matchmaking_waiting: 'Menunggu pemain bergabung...',
            matchmaking_time: 'Waktu tersisa:',
            matchmaking_skip: 'Lewati & Main dengan AI',
            
            // Game Lobby
            lobby_round: 'Ronde',
            lobby_night: 'MALAM 🌙',
            lobby_discussion: 'DISKUSI 💬',
            lobby_voting: 'VOTING 🗳️',
            lobby_time: 'Waktu',
            lobby_your_role: 'Peranmu:',
            lobby_unknown: 'Tidak Diketahui',
            lobby_chat_title: '💬 DISKUSI KOTA',
            lobby_chat_hint: 'Bagikan pendapatmu...',
            lobby_chat_placeholder: 'Ketik pesanmu...',
            lobby_send: 'Kirim',
            lobby_vote_title: '🗳️ VOTING UNTUK ELIMINASI',
            lobby_vote_instruction: 'Pilih pemain untuk dikeluarkan dari kota',
            lobby_skip_vote: 'Tentukan pilihanmu...',
            lobby_skip_vote_btn: 'Lewati Voting Ronde Ini',
            lobby_voted: '✓ Sudah Voting',
            
            // Multiplayer Lobby
            multiplayer_room_title: '🌐 Room Multiplayer',
            multiplayer_room_code: 'Kode Room:',
            multiplayer_share: 'Bagikan kode ini ke teman untuk bergabung',
            multiplayer_players: 'Pemain:',
            multiplayer_start_btn: 'MULAI PERMAINAN',
            multiplayer_waiting_host: 'Menunggu host memulai permainan...',
            
            // Actions
            action_haunt: '👻 Hantui Pemain',
            action_infect: '💀 Infeksi Pemain',
            action_investigate: '🔮 Selidiki',
            action_instant_predict: '👁️ Prediksi Instan (100% Akurat)',
            action_shield: '🛡️ Beri Perisai',
            action_extra_life: '💖 Nyawa Tambahan',
            action_protect: '🛡️ Lindungi Pemain',
            action_promote: '👑 Promosikan Penduduk',
            action_cancel: '✕ Batal',
            action_submitted: '✓ Aksi dikirim. Menunggu fajar...',
            action_cooldown: 'Cooldown',
            action_no_actions: 'Tidak ada aksi tersedia',
            action_villager_wait: '🌙 Malam tiba di kota...',
            action_villager_no_action: 'Kamu tidak memiliki aksi malam. Tunggu fajar.',
            action_dead_message: 'Kamu sudah mati. Hanya bisa mengamati.',
            
            // Night Results
            night_dawn: '🌅 Fajar Tiba',
            night_peace: 'Malam berlalu dengan damai. Semua selamat.',
            night_death: 'ditemukan tewas pagi ini.',
            night_relief: 'Kota bernapas lega...',
            night_fear: 'Ketakutan dan paranoia mencengkeram penduduk yang tersisa...',
            night_continue: 'Klik di mana saja untuk melanjutkan',
            
            // Discussion
            discussion_start: 'Diskusi dimulai! Bagikan pendapatmu!',
            discussion_end: '⚖️ Waktu diskusi habis! Siapkan untuk voting.',
            discussion_choose: 'Pilih dengan bijak... Nasib kota bergantung pada keputusanmu.',
            discussion_warning: '⚠️ 5 detik tersisa! Selesaikan diskusimu.',
            discussion_hurry: '⚠️ Cepat! Berikan suaramu atau lewati!',
            discussion_vote_time: 'Waktunya voting! Pilih siapa yang akan dieliminasi dari kota.',
            discussion_dead_cant_chat: 'Kamu sudah mati dan tidak bisa berpartisipasi dalam diskusi.',
            
            // Voting
            vote_eliminated: 'dieliminasi oleh voting kota!',
            vote_saved: 'memiliki nyawa tambahan dan selamat dari eliminasi!',
            vote_tie: 'Voting seri! Tidak ada yang dieliminasi.',
            vote_no_votes: 'Suara tidak cukup. Tidak ada yang dieliminasi.',
            vote_skip: '✓ Voting Dilewati',
            vote_decision_made: 'Keputusan telah dibuat',
            vote_no_elimination: 'Tidak akan ada eliminasi',
            
            // Results
            result_villagers_win: '🎉 KOTA SELAMAT!',
            result_villagers_sub: 'Kegelapan telah dikalahkan... untuk sekarang.',
            result_ghosts_win: '👻 KEGELAPAN MENANG',
            result_ghosts_sub: 'Kota telah jatuh ke dalam bayangan...',
            result_role_reveals: 'Pengungkapan Peran:',
            result_mvp: 'MVP',
            result_contribution_score: 'Skor Kontribusi',
            result_play_again: '🔄 MAIN LAGI',
            result_main_menu: '🏠 MENU UTAMA',
            
            // Role names
            role_ghost: 'Hantu',
            role_spectre: 'Spekter',
            role_foreseer: 'Peramal',
            role_guardian_angel: 'Malaikat Pelindung',
            role_protector: 'Pelindung',
            role_village_chief: 'Kepala Desa',
            role_villager: 'Penduduk',
            
            // Misc
            multiplayer_mode: 'Mode Multiplayer',
            multiplayer_waiting: 'Menunggu pemain lain bergabung...',
            multiplayer_session: 'ID Sesi:',
            dead_player: '💀 Mati',
            protected_player: '🛡️ Dilindungi',
            extra_life_player: '💖 Nyawa Tambahan'
        }
    };

    get(key) {
        const translation = this.translations[this.currentLanguage];
        return translation[key] || this.translations['en'][key] || key;
    }

    setLanguage(lang) {
        if (lang === 'en' || lang === 'id') {
            this.currentLanguage = lang;
            this.saveLanguage();
        }
    }

    getRoleName(role) {
        const key = `role_${role}`;
        return this.get(key);
    }

    getRoleDescription(role) {
        if (this.currentLanguage === 'id') {
            return ROLES[role]?.descriptionId || '';
        }
        return ROLES[role]?.description || '';
    }

    getRoleAbilityDetail(role) {
        if (this.currentLanguage === 'id') {
            return ROLES[role]?.abilityDetailId || '';
        }
        return ROLES[role]?.abilityDetail || '';
    }

    getStory(role) {
        if (this.currentLanguage === 'id') {
            return ROLES[role]?.storyId || '';
        }
        return ROLES[role]?.story || '';
    }

    saveLanguage() {
        localStorage.setItem('hauntedTown_language', this.currentLanguage);
    }

    loadLanguage() {
        const saved = localStorage.getItem('hauntedTown_language');
        if (saved && (saved === 'en' || saved === 'id')) {
            this.currentLanguage = saved;
        }
    }
}

const langManager = new LanguageManager();