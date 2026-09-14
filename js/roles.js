// ============ ROLE DEFINITIONS - ROLE DISTRIBUTION FIX ============

const ROLES = {
    ghost: {
        name: 'Ghost',
        nameId: 'Hantu',
        icon: '👻',
        iconUrl: 'https://img.magnific.com/premium-vector/halloween-ghost-icon-transparent-background_929446-153.jpg',
        team: 'evil',
        description: 'A restless spirit that haunts the town. Can kill one player each night. Cooldown: 1 round.',
        descriptionId: 'Jiwa gelisah yang menghantui kota. Dapat membunuh satu pemain setiap malam. Cooldown: 1 ronde.',
        ability: 'Haunt - Kill one player during night phase (1 round cooldown)',
        abilityId: 'Hantui - Membunuh satu pemain saat fase malam (cooldown 1 ronde)',
        abilityDetail: 'Choose one player to haunt and eliminate during the night. 1 round cooldown after use.',
        abilityDetailId: 'Pilih satu pemain untuk dihantui dan dieliminasi saat malam. Cooldown 1 ronde setelah digunakan.',
        cooldown: 1,
        maxUses: Infinity,
        story: 'You were once a peaceful soul, but the darkness of this town has corrupted you. Now you wander the streets at night, seeking vengeance on the living...',
        storyId: 'Kau dulunya jiwa yang damai, namun kegelapan kota ini telah merusakmu. Kini kau berkeliaran di jalanan malam hari, mencari pembalasan pada yang hidup...'
    },
    spectre: {
        name: 'Spectre',
        nameId: 'Spekter',
        icon: '💀',
        iconUrl: 'https://game-icons.net/icons/ffffff/000000/1x1/lorc/spectre.png',
        team: 'evil',
        description: 'Ancient evil that haunts players, turning them into ghosts after 1 round. Only available in 10-player games.',
        descriptionId: 'Kejahatan kuno yang menghantui pemain, mengubah mereka menjadi hantu setelah 1 ronde. Hanya tersedia di game 10 pemain.',
        ability: 'Haunt - Target transforms into a ghost next round (2 round cooldown). 10-player only.',
        abilityId: 'Hantui - Target berubah menjadi hantu di ronde berikutnya (cooldown 2 ronde). Khusus 10 pemain.',
        abilityDetail: 'Haunt a player. After 1 full round, they transform into a ghost. 2 round cooldown. Only available in 10-player games.',
        abilityDetailId: 'Hantui seorang pemain. Setelah 1 ronde penuh, mereka berubah menjadi hantu. Cooldown 2 ronde. Hanya tersedia di game 10 pemain.',
        cooldown: 2,
        maxUses: Infinity,
        playerCountRequired: 10,
        story: 'Older than the town itself, you are a primordial darkness that feeds on souls. Your haunt plants a seed of darkness that blossoms into undeath...',
        storyId: 'Lebih tua dari kota itu sendiri, kau adalah kegelapan purba yang memakan jiwa. Hantuanmu menanam benih kegelapan yang mekar menjadi kematian...'
    },
    foreseer: {
        name: 'Foreseer',
        nameId: 'Peramal',
        icon: '🔮',
        iconUrl: 'https://cdn-icons-png.flaticon.com/512/17378/17378367.png',
        team: 'good',
        description: 'Can investigate players. 100% accurate in 5-player games. Available in all modes.',
        descriptionId: 'Dapat menyelidiki pemain. 100% akurat di game 5 pemain. Tersedia di semua mode.',
        ability: 'Vision (1 round cooldown) - 100% accurate in 5p, 70% in 10p',
        abilityId: 'Visi (cooldown 1 ronde) - 100% akurat di 5p, 70% di 10p',
        abilityDetail: 'Investigate one player per night. 100% accuracy in 5-player games. In 10-player: 70% accuracy. Instant Predict available if Village Chief is in game (1x use, 100% accurate).',
        abilityDetailId: 'Selidiki satu pemain per malam. Akurasi 100% di game 5 pemain. Di 10 pemain: Akurasi 70%. Instant Predict tersedia jika Kepala Desa ada di game (1x pakai, 100% akurat).',
        cooldown: 1,
        maxUses: Infinity,
        hasSpecialSkill: true,
        specialSkillName: 'Instant Predict',
        specialSkillNameId: 'Prediksi Instan',
        specialSkillMaxUses: 1,
        story: 'The visions came to you as a child - flashes of darkness in people\'s souls...',
        storyId: 'Penglihatan datang padamu sejak kecil - kilasan kegelapan dalam jiwa orang...'
    },
    guardian_angel: {
        name: 'Guardian Angel',
        nameId: 'Malaikat Pelindung',
        icon: '😇',
        iconUrl: 'https://static.vecteezy.com/system/resources/previews/061/681/146/non_2x/a-solid-style-icon-of-guardian-angel-symbol-vector.jpg',
        team: 'good',
        description: 'Can bless players with protection or extra life. Only available in 10-player games.',
        descriptionId: 'Dapat memberkati pemain dengan perlindungan atau nyawa tambahan. Hanya tersedia di game 10 pemain.',
        ability: 'Blessing - Grant shield OR extra life (2 round cooldown each). 10-player only.',
        abilityId: 'Berkat - Berikan perisai ATAU nyawa tambahan (cooldown 2 ronde). Khusus 10 pemain.',
        abilityDetail: 'Shield blocks one night kill. Extra life saves from one elimination vote. Separate 2 round cooldowns. Can still act when dead. Only available in 10-player games.',
        abilityDetailId: 'Perisai memblokir satu pembunuhan malam. Nyawa tambahan menyelamatkan dari satu voting eliminasi. Cooldown 2 ronde terpisah. Tetap bisa bertindak saat mati. Hanya tersedia di game 10 pemain.',
        cooldown: 2,
        maxUses: Infinity,
        playerCountRequired: 10,
        story: 'Sent from above to protect the innocent, you walk among mortals in disguise. Even death cannot stop your divine mission...',
        storyId: 'Dikirim dari atas untuk melindungi yang tak bersalah, kau berjalan di antara manusia dalam samaran. Bahkan kematian tidak bisa menghentikan misi ilahimu...'
    },
    protector: {
        name: 'Protector',
        nameId: 'Pelindung',
        icon: '🛡️',
        iconUrl: 'https://i.pinimg.com/736x/d1/6e/65/d16e656b8d40f345d574cf3485ffeb00.jpg',
        team: 'good',
        description: 'Can protect any player from being killed at night. Cooldown: 1 round. Available in all modes.',
        descriptionId: 'Dapat melindungi pemain manapun dari pembunuhan di malam hari. Cooldown: 1 ronde. Tersedia di semua mode.',
        ability: 'Protect - Choose one player to protect (1 round cooldown)',
        abilityId: 'Lindungi - Pilih satu pemain untuk dilindungi (cooldown 1 ronde)',
        abilityDetail: 'Select any player to protect. They cannot be killed during this night. 1 round cooldown after use.',
        abilityDetailId: 'Pilih pemain manapun untuk dilindungi. Mereka tidak dapat dibunuh malam ini. Cooldown 1 ronde setelah digunakan.',
        cooldown: 1,
        maxUses: Infinity,
        story: 'You\'ve dedicated your life to protecting others, regardless of their nature...',
        storyId: 'Kau telah mendedikasikan hidupmu untuk melindungi orang lain, terlepas dari sifat mereka...'
    },
    village_chief: {
        name: 'Village Chief',
        nameId: 'Kepala Desa',
        icon: '👑',
        iconUrl: 'https://cdn-icons-png.flaticon.com/512/6721/6721447.png',
        team: 'good',
        description: 'Can promote villagers to Protector. Only available in 10-player games.',
        descriptionId: 'Dapat mempromosikan penduduk menjadi Pelindung. Hanya tersedia di game 10 pemain.',
        ability: 'Promote - Upgrade a villager to Protector (2x for 10p). 10-player only.',
        abilityId: 'Promosi - Tingkatkan penduduk ke Pelindung (2x untuk 10p). Khusus 10 pemain.',
        abilityDetail: 'Promote a regular villager to Protector role. 2 uses in 10-player games. Only available in 10-player games.',
        abilityDetailId: 'Promosikan penduduk biasa ke peran Pelindung. 2 kali di game 10 pemain. Hanya tersedia di game 10 pemain.',
        cooldown: 0,
        maxUses: 2,
        playerCountRequired: 10,
        story: 'As the leader, you can elevate villagers to protectors. Your authority is needed when the town is large...',
        storyId: 'Sebagai pemimpin, kau dapat mengangkat penduduk menjadi pelindung. Otoritasmu diperlukan saat kota sedang besar...'
    },
    villager: {
        name: 'Villager',
        nameId: 'Penduduk',
        icon: '🧑‍🌾',
        iconUrl: 'https://cdn-icons-png.flaticon.com/512/9194/9194272.png',
        team: 'good',
        description: 'A simple townsperson. Can be promoted by Village Chief (in 10-player games).',
        descriptionId: 'Penduduk kota sederhana. Dapat dipromosikan oleh Kepala Desa (di game 10 pemain).',
        ability: 'None - Can be promoted to Protector by Village Chief (10p only)',
        abilityId: 'Tidak ada - Dapat dipromosikan ke Pelindung oleh Kepala Desa (hanya 10p)',
        abilityDetail: 'No special abilities. Participate in discussions and vote. May be promoted in 10-player games.',
        abilityDetailId: 'Tidak ada kemampuan spesial. Berpartisipasilah dalam diskusi dan voting. Mungkin dipromosikan di game 10 pemain.',
        cooldown: 0,
        maxUses: 0,
        story: 'You are an ordinary resident of this cursed town...',
        storyId: 'Kau adalah penduduk biasa di kota terkutuk ini...'
    }
};

// Role assignments based on player count - FIXED
function assignRoles(playerCount) {
    const roles = [];
    
    if (playerCount === 5) {
        // 5 players: 1 ghost, 1 foreseer, 1 protector, 2 villagers
        // NO Spectre, Guardian Angel, or Village Chief in 5-player games
        roles.push('ghost');
        roles.push('foreseer');
        roles.push('protector');
        roles.push('villager');
        roles.push('villager');
    } else if (playerCount === 10) {
        // 10 players: 2 ghosts, 1 spectre, 1 foreseer, 1 guardian_angel, 1 protector, 1 village_chief, 3 villagers
        roles.push('ghost');
        roles.push('ghost');
        roles.push('spectre');
        roles.push('foreseer');
        roles.push('guardian_angel');
        roles.push('protector');
        roles.push('village_chief');
        roles.push('villager');
        roles.push('villager');
        roles.push('villager');
    }
    
    // Shuffle roles using Fisher-Yates algorithm
    for (let i = roles.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [roles[i], roles[j]] = [roles[j], roles[i]];
    }
    
    return roles;
}

// Get role data safely
function getRoleData(role) {
    return ROLES[role] || {
        name: 'Unknown',
        nameId: 'Tidak Diketahui',
        icon: '❓',
        team: 'neutral',
        description: 'Unknown role',
        descriptionId: 'Peran tidak diketahui',
        ability: 'None',
        abilityId: 'Tidak ada',
        story: 'No story available.',
        storyId: 'Tidak ada cerita tersedia.'
    };
}