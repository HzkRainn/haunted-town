// ============ LANGUAGE SYSTEM ============

class LanguageManager {
    constructor() {
        this.currentLanguage = 'en'; // Default English
        this.loadLanguage();
    }

    // All game text translations
    translations = {
        en: {
            // Profile
            profile_title: 'HAUNTED TOWN',
            profile_subtitle: 'Mystery Survival Game',
            profile_choose_avatar: 'Choose Your Avatar',
            profile_your_name: 'Your Name',
            profile_enter_name: 'Enter your name...',
            profile_enter_town: 'ENTER TOWN',
            profile_version: 'v1.0 - Beta',
            
            // Menu
            menu_title: 'HAUNTED TOWN',
            menu_subtitle: 'Choose Your Destiny',
            menu_vs_ai: 'VS AI',
            menu_vs_ai_desc: 'Practice against cunning AI opponents',
            menu_vs_ai_detail1: '85s Discussion Time',
            menu_vs_ai_detail2: '5-10 Players',
            menu_campaign: 'CAMPAIGN',
            menu_campaign_desc: 'Story-driven mystery adventure',
            menu_campaign_detail1: 'Character Backstories',
            menu_campaign_detail2: '85s Discussion Time',
            menu_quick_play: 'QUICK PLAY',
            menu_quick_play_desc: 'Fast 35-second discussion rounds',
            menu_quick_play_detail1: '5 Players Only',
            menu_quick_play_detail2: 'No Backstory',
            menu_options: 'OPTIONS',
            menu_options_desc: 'Settings & Volume Control',
            menu_options_detail1: 'Background Music',
            menu_options_detail2: 'Language Settings',
            menu_hint: 'Select a game mode to begin your haunted adventure...',
            menu_back_to_profile: '← Back to Profile',
            
            // Options
            options_title: 'OPTIONS',
            options_back: '← Back to Menu',
            options_volume: 'Background Music Volume',
            options_language: 'Language',
            options_language_en: 'English',
            options_language_id: 'Bahasa Indonesia',
            options_game_settings: 'Game Settings',
            options_coming_soon: 'Additional game settings will be available in future updates.',
            options_saved: 'Changes are saved automatically',
            
            // Player Select
            player_select_title: 'SELECT PLAYERS',
            player_select_desc: 'Choose how many players will be in the game',
            player_select_5: 'Players',
            player_select_5_desc: 'Faster game, 1 Ghost',
            player_select_10: 'Players',
            player_select_10_desc: 'Full experience, 2 Ghosts + Spectre',
            player_select_back: '← Back to Menu',
            
            // Story
            story_title: 'Character Story',
            story_continue: 'CONTINUE',
            story_skip: 'Skip Story',
            
            // Game Lobby
            lobby_round: 'Round',
            lobby_night: 'NIGHT 🌙',
            lobby_discussion: 'DISCUSSION 💬',
            lobby_voting: 'VOTING 🗳️',
            lobby_time: 'Time',
            lobby_your_role: 'Your Role:',
            lobby_unknown: 'Unknown',
            lobby_select_target: 'Select a target during night phase',
            lobby_chat_title: 'TOWN DISCUSSION',
            lobby_chat_hint: 'Share your thoughts...',
            lobby_chat_placeholder: 'Type your message...',
            lobby_send: 'Send',
            lobby_vote_title: 'VOTE TO ELIMINATE',
            lobby_vote_instruction: 'Select a player to vote out of the town',
            lobby_skip_vote: 'Cast your decision...',
            lobby_skip_vote_btn: '⏭️ Skip Voting This Round',
            lobby_voted: '✓ Voted',
            
            // Actions
            action_haunt: 'Haunt a Player',
            action_infect: 'Infect a Player',
            action_investigate: 'Investigate',
            action_shield: 'Grant Shield',
            action_extra_life: 'Extra Life',
            action_protect: 'Protect a Player',
            action_promote: 'Promote a Villager',
            action_cancel: '✕ Cancel',
            action_submitted: '✓ Action submitted. Waiting for dawn...',
            action_cooldown: 'Cooldown: rounds',
            action_no_actions: 'No actions available',
            action_villager_wait: 'Night falls over the town...',
            action_villager_no_action: 'You have no night actions. Wait for dawn.',
            
            // Night Results
            night_dawn: 'Dawn Breaks',
            night_peace: 'The night passed peacefully. Everyone survived.',
            night_death: 'was found dead this morning.',
            night_relief: 'The town breathes a collective sigh of relief...',
            night_fear: 'Fear and paranoia grip the remaining townspeople...',
            night_continue: 'Click anywhere to continue',
            
            // Voting
            vote_eliminated: 'was eliminated by the town\'s vote!',
            vote_saved: 'had an extra life and survived elimination!',
            vote_tie: 'The vote was tied! No one was eliminated.',
            vote_no_votes: 'Not enough votes. No one was eliminated.',
            vote_skip: '✓ Vote Skipped',
            
            // Discussion
            discussion_start: 'Discussion has started. Share your thoughts!',
            discussion_end: 'Discussion time is over! Prepare to vote.',
            discussion_choose: 'Choose wisely... The fate of the town depends on your decision.',
            discussion_warning: '5 seconds remaining! Wrap up your discussions.',
            discussion_hurry: 'Hurry! Cast your vote or skip!',
            discussion_vote_time: 'Time to vote! Choose who to eliminate from the town.',
            
            // Results
            result_villagers_win: '🎉 TOWN SURVIVES!',
            result_villagers_sub: 'The darkness has been vanquished... for now.',
            result_ghosts_win: '👻 DARKNESS PREVAILS',
            result_ghosts_sub: 'The town has fallen into shadow...',
            result_role_reveals: 'Role Reveals:',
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
            
            // Multiplayer
            multiplayer_mode: 'Multiplayer Mode',
            multiplayer_waiting: 'Waiting for other players to join...',
            multiplayer_session: 'Session ID:'
        },
        id: {
            // Profile
            profile_title: 'KOTA BERHANTU',
            profile_subtitle: 'Game Misteri Bertahan Hidup',
            profile_choose_avatar: 'Pilih Avatarmu',
            profile_your_name: 'Namamu',
            profile_enter_name: 'Masukkan namamu...',
            profile_enter_town: 'MASUK KOTA',
            profile_version: 'v1.0 - Beta',
            
            // Menu
            menu_title: 'KOTA BERHANTU',
            menu_subtitle: 'Pilih Takdirmu',
            menu_vs_ai: 'VS AI',
            menu_vs_ai_desc: 'Berlatih melawan lawan AI yang licik',
            menu_vs_ai_detail1: 'Waktu Diskusi 85 detik',
            menu_vs_ai_detail2: '5-10 Pemain',
            menu_campaign: 'KAMPANYE',
            menu_campaign_desc: 'Petualangan misteri berbasis cerita',
            menu_campaign_detail1: 'Latar Belakang Karakter',
            menu_campaign_detail2: 'Waktu Diskusi 85 detik',
            menu_quick_play: 'PERMAINAN CEPAT',
            menu_quick_play_desc: 'Ronde diskusi cepat 35 detik',
            menu_quick_play_detail1: 'Hanya 5 Pemain',
            menu_quick_play_detail2: 'Tanpa Latar Belakang',
            menu_options: 'PENGATURAN',
            menu_options_desc: 'Pengaturan & Kontrol Volume',
            menu_options_detail1: 'Musik Latar',
            menu_options_detail2: 'Pengaturan Bahasa',
            menu_hint: 'Pilih mode permainan untuk memulai petualangan berhantumu...',
            menu_back_to_profile: '← Kembali ke Profil',
            
            // Options
            options_title: 'PENGATURAN',
            options_back: '← Kembali ke Menu',
            options_volume: 'Volume Musik Latar',
            options_language: 'Bahasa',
            options_language_en: 'English',
            options_language_id: 'Bahasa Indonesia',
            options_game_settings: 'Pengaturan Game',
            options_coming_soon: 'Pengaturan game tambahan akan tersedia di pembaruan mendatang.',
            options_saved: 'Perubahan disimpan otomatis',
            
            // Player Select
            player_select_title: 'PILIH PEMAIN',
            player_select_desc: 'Pilih berapa banyak pemain yang akan bermain',
            player_select_5: 'Pemain',
            player_select_5_desc: 'Permainan cepat, 1 Hantu',
            player_select_10: 'Pemain',
            player_select_10_desc: 'Pengalaman penuh, 2 Hantu + Spekter',
            player_select_back: '← Kembali ke Menu',
            
            // Story
            story_title: 'Cerita Karakter',
            story_continue: 'LANJUTKAN',
            story_skip: 'Lewati Cerita',
            
            // Game Lobby
            lobby_round: 'Ronde',
            lobby_night: 'MALAM 🌙',
            lobby_discussion: 'DISKUSI 💬',
            lobby_voting: 'VOTING 🗳️',
            lobby_time: 'Waktu',
            lobby_your_role: 'Peranmu:',
            lobby_unknown: 'Tidak Diketahui',
            lobby_select_target: 'Pilih target selama fase malam',
            lobby_chat_title: 'DISKUSI KOTA',
            lobby_chat_hint: 'Bagikan pendapatmu...',
            lobby_chat_placeholder: 'Ketik pesanmu...',
            lobby_send: 'Kirim',
            lobby_vote_title: 'VOTING UNTUK ELIMINASI',
            lobby_vote_instruction: 'Pilih pemain untuk dikeluarkan dari kota',
            lobby_skip_vote: 'Tentukan pilihanmu...',
            lobby_skip_vote_btn: '⏭️ Lewati Voting Ronde Ini',
            lobby_voted: '✓ Sudah Voting',
            
            // Actions
            action_haunt: 'Hantui Pemain',
            action_infect: 'Infeksi Pemain',
            action_investigate: 'Selidiki',
            action_shield: 'Berikan Perisai',
            action_extra_life: 'Nyawa Tambahan',
            action_protect: 'Lindungi Pemain',
            action_promote: 'Promosikan Penduduk',
            action_cancel: '✕ Batal',
            action_submitted: '✓ Aksi dikirim. Menunggu fajar...',
            action_cooldown: 'Cooldown: ronde',
            action_no_actions: 'Tidak ada aksi tersedia',
            action_villager_wait: 'Malam tiba di kota...',
            action_villager_no_action: 'Kamu tidak memiliki aksi malam. Tunggu fajar.',
            
            // Night Results
            night_dawn: 'Fajar Tiba',
            night_peace: 'Malam berlalu dengan damai. Semua selamat.',
            night_death: 'ditemukan tewas pagi ini.',
            night_relief: 'Kota bernapas lega...',
            night_fear: 'Ketakutan dan paranoia mencengkeram penduduk yang tersisa...',
            night_continue: 'Klik di mana saja untuk melanjutkan',
            
            // Voting
            vote_eliminated: 'dieliminasi oleh voting kota!',
            vote_saved: 'memiliki nyawa tambahan dan selamat dari eliminasi!',
            vote_tie: 'Voting seri! Tidak ada yang dieliminasi.',
            vote_no_votes: 'Suara tidak cukup. Tidak ada yang dieliminasi.',
            vote_skip: '✓ Voting Dilewati',
            
            // Discussion
            discussion_start: 'Diskusi dimulai! Bagikan pendapatmu!',
            discussion_end: 'Waktu diskusi habis! Siapkan untuk voting.',
            discussion_choose: 'Pilih dengan bijak... Nasib kota bergantung pada keputusanmu.',
            discussion_warning: '5 detik tersisa! Selesaikan diskusimu.',
            discussion_hurry: 'Cepat! Berikan suaramu atau lewati!',
            discussion_vote_time: 'Waktunya voting! Pilih siapa yang akan dieliminasi dari kota.',
            
            // Results
            result_villagers_win: '🎉 KOTA SELAMAT!',
            result_villagers_sub: 'Kegelapan telah dikalahkan... untuk sekarang.',
            result_ghosts_win: '👻 KEGELAPAN MENANG',
            result_ghosts_sub: 'Kota telah jatuh ke dalam bayangan...',
            result_role_reveals: 'Pengungkapan Peran:',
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
            
            // Multiplayer
            multiplayer_mode: 'Mode Multiplayer',
            multiplayer_waiting: 'Menunggu pemain lain bergabung...',
            multiplayer_session: 'ID Sesi:'
        }
    };

    setLanguage(lang) {
        this.currentLanguage = lang;
        this.saveLanguage();
    }

    get(key) {
        const translation = this.translations[this.currentLanguage];
        return translation[key] || this.translations['en'][key] || key;
    }

    getRoleName(role) {
        if (this.currentLanguage === 'id') {
            return ROLES[role]?.nameId || role;
        }
        return ROLES[role]?.name || role;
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

// Global language manager
const langManager = new LanguageManager();