// ============ ROLE DEFINITIONS & ABILITIES ============

const ROLES = {
    ghost: {
        name: 'Ghost',
        nameId: 'Hantu',
        icon: '👻',
        iconUrl: 'https://img.magnific.com/premium-vector/halloween-ghost-icon-transparent-background_929446-153.jpg',
        team: 'evil',
        description: 'A restless spirit that haunts the town. Can kill one player each night.',
        descriptionId: 'Jiwa gelisah yang menghantui kota. Dapat membunuh satu pemain setiap malam.',
        ability: 'Haunt - Kill one player during night phase',
        abilityId: 'Hantui - Membunuh satu pemain saat fase malam',
        abilityDetail: 'Choose one player to haunt and eliminate during the night.',
        abilityDetailId: 'Pilih satu pemain untuk dihantui dan dieliminasi saat malam.',
        cooldown: 0,
        maxUses: Infinity,
        story: 'You were once a peaceful soul, but the darkness of this town has corrupted you. Now you wander the streets at night, seeking vengeance on the living. The cold embrace of death has given you powers beyond mortal understanding, but at what cost? Your humanity fades with each passing night...\n\nEach evening, as the moon rises over the haunted buildings, you feel the hunger grow stronger. You must choose carefully - kill too many and the town will surely discover you. But hesitate, and the living might root out the darkness before it spreads...',
        storyId: 'Kau dulunya jiwa yang damai, namun kegelapan kota ini telah merusakmu. Kini kau berkeliaran di jalanan malam hari, mencari pembalasan pada yang hidup. Pelukan dingin kematian memberimu kekuatan melampaui pemahaman fana, tapi berapa harganya? Kemanusiaanmu memudar seiring berlalunya malam...\n\nSetiap senja, saat bulan terbit di atas bangunan berhantu, kau merasakan lapar yang semakin kuat. Kau harus memilih dengan hati-hati - bunuh terlalu banyak dan kota pasti akan menemukanmu. Tapi ragu, dan yang hidup mungkin akan membasmi kegelapan sebelum menyebar...'
    },
    spectre: {
        name: 'Spectre',
        nameId: 'Spekter',
        icon: '💀',
        iconUrl: 'https://game-icons.net/icons/ffffff/000000/1x1/lorc/spectre.png',
        team: 'evil',
        description: 'Ancient evil that can infect players, turning them into ghosts. Cooldown: 2 rounds.',
        descriptionId: 'Kejahatan kuno yang dapat menginfeksi pemain, mengubah mereka menjadi hantu. Cooldown: 2 ronde.',
        ability: 'Infect - Transform one player into a ghost (2 round cooldown)',
        abilityId: 'Infeksi - Ubah satu pemain menjadi hantu (cooldown 2 ronde)',
        abilityDetail: 'Infect a player. After 1 round, they will transform into a ghost. 2 round cooldown after use.',
        abilityDetailId: 'Infeksi seorang pemain. Setelah 1 ronde, mereka akan berubah menjadi hantu. Cooldown 2 ronde setelah digunakan.',
        cooldown: 2,
        maxUses: 1,
        story: 'Older than the town itself, you are a primordial darkness that feeds on souls. Your touch doesn\'t kill - it transforms, spreading your corruption like a plague. Once every two nights, you can reach into a mortal\'s soul and plant the seed of undeath.\n\nUnlike your ghost brethren who simply kill, you create. Each infection spreads your influence further. But be patient - your power takes time to manifest. The infected will seem normal at first, until the darkness within them awakens...',
        storyId: 'Lebih tua dari kota itu sendiri, kau adalah kegelapan purba yang memakan jiwa. Sentuhanmu tidak membunuh - ia mengubah, menyebarkan korupsimu seperti wabah. Setiap dua malam, kau dapat meraih jiwa fana dan menanam benih kematian.\n\nBerbeda dengan saudara hantumu yang hanya membunuh, kau mencipta. Setiap infeksi memperluas pengaruhmu. Tapi bersabarlah - kekuatanmu butuh waktu untuk terwujud. Yang terinfeksi akan tampak normal pada awalnya, hingga kegelapan di dalam diri mereka bangkit...'
    },
    foreseer: {
        name: 'Foreseer',
        nameId: 'Peramal',
        icon: '🔮',
        iconUrl: 'https://cdn-icons-png.flaticon.com/512/17378/17378367.png',
        team: 'good',
        description: 'Can see glimpses of players\' dark past. Vision may be clouded by false memories.',
        descriptionId: 'Dapat melihat kilasan masa lalu kelam pemain. Penglihatan bisa tertutup oleh ingatan palsu.',
        ability: 'Vision - See if a player has a dark secret (may be inaccurate)',
        abilityId: 'Visi - Melihat apakah pemain memiliki rahasia kelam (mungkin tidak akurat)',
        abilityDetail: 'Investigate one player per night. 70% accuracy - some innocent players may appear evil, and some ghosts may hide their true nature.',
        abilityDetailId: 'Selidiki satu pemain per malam. Akurasi 70% - beberapa pemain polos mungkin tampak jahat, dan beberapa hantu mungkin menyembunyikan sifat asli mereka.',
        cooldown: 0,
        maxUses: Infinity,
        story: 'The visions came to you as a child - flashes of darkness in people\'s souls. You see the shadows that cling to them, the secrets they hide. But the gift is not perfect; sometimes the shadows are merely echoes of past traumas, not signs of evil.\n\nYou\'ve learned to trust your instincts, but always with caution. Each night, you can focus your gift on one person, peering into the darkness within them. What you see may guide the town to safety, or it may lead them astray...',
        storyId: 'Penglihatan datang padamu sejak kecil - kilasan kegelapan dalam jiwa orang. Kau melihat bayangan yang melekat pada mereka, rahasia yang mereka sembunyikan. Tapi karunia ini tidak sempurna; terkadang bayangan hanyalah gema trauma masa lalu, bukan tanda kejahatan.\n\nKau telah belajar mempercayai nalurimu, tapi selalu dengan hati-hati. Setiap malam, kau dapat memfokuskan karuniamu pada satu orang, mengintip ke dalam kegelapan di dalam diri mereka. Apa yang kau lihat mungkin membimbing kota menuju keselamatan, atau mungkin menyesatkan mereka...'
    },
    guardian_angel: {
        name: 'Guardian Angel',
        nameId: 'Malaikat Pelindung',
        icon: '😇',
        iconUrl: 'https://static.vecteezy.com/system/resources/previews/061/681/146/non_2x/a-solid-style-icon-of-guardian-angel-symbol-vector.jpg',
        team: 'good',
        description: 'Can bless players with protection or extra life. Each ability has 2 round cooldown.',
        descriptionId: 'Dapat memberkati pemain dengan perlindungan atau nyawa tambahan. Setiap kemampuan memiliki cooldown 2 ronde.',
        ability: 'Blessing - Grant shield (blocks 1 kill) OR extra life (survive elimination vote once)',
        abilityId: 'Berkat - Berikan perisai (blok 1 pembunuhan) ATAU nyawa tambahan (selamat dari voting eliminasi sekali)',
        abilityDetail: 'Shield blocks one night kill. Extra life saves from one elimination vote. Each ability has separate 2 round cooldown.',
        abilityDetailId: 'Perisai memblokir satu pembunuhan malam. Nyawa tambahan menyelamatkan dari satu voting eliminasi. Setiap kemampuan memiliki cooldown 2 ronde terpisah.',
        cooldown: 2,
        maxUses: Infinity,
        story: 'Sent from above to protect the innocent, you walk among mortals in disguise. Your blessings can shield the faithful from harm, or grant them a second chance at life. But divine power is limited - you must choose wisely who deserves your protection.\n\nA shield of light can deflect even the darkest spirit\'s attack, while the gift of extra life can pull someone back from the brink of being voted out. But after using either power, you must wait for your divine energy to replenish...',
        storyId: 'Dikirim dari atas untuk melindungi yang tak bersalah, kau berjalan di antara manusia dalam samaran. Berkatmu dapat melindungi yang setia dari bahaya, atau memberi mereka kesempatan kedua untuk hidup. Tapi kekuatan ilahi terbatas - kau harus memilih dengan bijak siapa yang pantas menerima perlindunganmu.\n\nPerisai cahaya dapat menangkis bahkan serangan roh paling gelap, sementara karunia nyawa tambahan dapat menarik seseorang kembali dari ambang pemusnahan. Tapi setelah menggunakan kedua kekuatan, kau harus menunggu energi ilahimu terisi kembali...'
    },
    protector: {
        name: 'Protector',
        nameId: 'Pelindung',
        icon: '🛡️',
        iconUrl: 'https://i.pinimg.com/736x/d1/6e/65/d16e656b8d40f345d574cf3485ffeb00.jpg',
        team: 'good',
        description: 'Can protect any player (good or evil) from being killed at night.',
        descriptionId: 'Dapat melindungi pemain manapun (baik atau jahat) dari pembunuhan di malam hari.',
        ability: 'Protect - Choose one player to protect from night kills',
        abilityId: 'Lindungi - Pilih satu pemain untuk dilindungi dari pembunuhan malam',
        abilityDetail: 'Select any player to protect. They cannot be killed during this night phase.',
        abilityDetailId: 'Pilih pemain manapun untuk dilindungi. Mereka tidak dapat dibunuh selama fase malam ini.',
        cooldown: 0,
        maxUses: Infinity,
        story: 'You\'ve dedicated your life to protecting others, regardless of their nature. Your shield stands between life and death, a bulwark against the darkness. But sometimes, protecting the wrong person can lead to disaster.\n\nEach night, you can choose one person to watch over. Your protection is absolute against the ghosts\' attacks, but you cannot protect against the Spectre\'s infection. Choose carefully who receives your mercy, for you might be saving a future enemy...',
        storyId: 'Kau telah mendedikasikan hidupmu untuk melindungi orang lain, terlepas dari sifat mereka. Perisaimu berdiri di antara hidup dan mati, benteng melawan kegelapan. Tapi terkadang, melindungi orang yang salah dapat mengarah pada bencana.\n\nSetiap malam, kau dapat memilih satu orang untuk dijaga. Perlindunganmu mutlak melawan serangan hantu, tapi kau tidak bisa melindungi dari infeksi Spekter. Pilih dengan hati-hati siapa yang menerima belas kasihanmu, karena kau mungkin menyelamatkan musuh masa depan...'
    },
    village_chief: {
        name: 'Village Chief',
        nameId: 'Kepala Desa',
        icon: '👑',
        iconUrl: 'https://cdn-icons-png.flaticon.com/512/6721/6721447.png',
        team: 'good',
        description: 'Can promote a regular villager to a special good role once per game.',
        descriptionId: 'Dapat mempromosikan penduduk biasa ke peran baik spesial sekali per game.',
        ability: 'Promote - Give a special role to a regular villager (one-time use)',
        abilityId: 'Promosi - Berikan peran spesial ke penduduk biasa (sekali pakai)',
        abilityDetail: 'Choose a regular villager to promote. They will gain a random special good role ability.',
        abilityDetailId: 'Pilih penduduk biasa untuk dipromosikan. Mereka akan mendapatkan kemampuan peran baik spesial secara acak.',
        cooldown: 0,
        maxUses: 1,
        oneTimeUse: true,
        story: 'As the leader of this haunted town, you carry the weight of every soul within its borders. You have the authority to elevate a simple villager to a position of greater purpose.\n\nThe promotion ceremony is ancient and sacred. Once performed, it cannot be undone. The chosen villager will suddenly find themselves with new abilities - perhaps the gift of prophecy, the power to protect, or even divine blessing. Use this power wisely, for it could turn the tide against the darkness...',
        storyId: 'Sebagai pemimpin kota berhantu ini, kau memikul beban setiap jiwa di dalam perbatasannya. Kau memiliki otoritas untuk mengangkat penduduk sederhana ke posisi dengan tujuan lebih besar.\n\nUpacara promosi ini kuno dan sakral. Setelah dilakukan, itu tidak bisa dibatalkan. Penduduk terpilih akan tiba-tiba menemukan diri mereka dengan kemampuan baru - mungkin karunia meramal, kekuatan untuk melindungi, atau bahkan berkat ilahi. Gunakan kekuatan ini dengan bijak, karena itu bisa membalikkan keadaan melawan kegelapan...'
    },
    villager: {
        name: 'Villager',
        nameId: 'Penduduk',
        icon: '🧑‍🌾',
        iconUrl: 'https://cdn-icons-png.flaticon.com/512/9194/9194272.png',
        team: 'good',
        description: 'A simple townsperson with no special abilities. Your voice and vote are your weapons.',
        descriptionId: 'Penduduk kota sederhana tanpa kemampuan spesial. Suara dan votingmu adalah senjatamu.',
        ability: 'None - Use your wit and deduction during discussions',
        abilityId: 'Tidak ada - Gunakan kecerdasan dan deduksimu selama diskusi',
        abilityDetail: 'No special abilities. Participate in discussions and vote to find the ghosts.',
        abilityDetailId: 'Tidak ada kemampuan spesial. Berpartisipasilah dalam diskusi dan voting untuk menemukan para hantu.',
        cooldown: 0,
        maxUses: 0,
        story: 'You are an ordinary resident of this cursed town, caught in a nightmare you never asked for. Without special powers, you must rely on your instincts and the strength of your convictions.\n\nWhile others may have magical abilities or divine protection, you have something equally powerful - the truth of being an innocent person. Your voice in discussions can sway opinions, and your vote can help eliminate the darkness. Never underestimate the power of a simple villager...',
        storyId: 'Kau adalah penduduk biasa di kota terkutuk ini, terjebak dalam mimpi buruk yang tak pernah kau minta. Tanpa kekuatan spesial, kau harus mengandalkan naluri dan kekuatan keyakinanmu.\n\nSementara yang lain mungkin memiliki kemampuan magis atau perlindungan ilahi, kau memiliki sesuatu yang sama kuatnya - kebenaran menjadi orang yang tak bersalah. Suaramu dalam diskusi dapat mempengaruhi opini, dan votingmu dapat membantu mengeliminasi kegelapan. Jangan pernah meremehkan kekuatan penduduk sederhana...'
    }
};

// Role assignments based on player count
function assignRoles(playerCount) {
    const roles = [];
    
    if (playerCount === 5) {
        // 1 ghost, 1 foreseer, 1 protector, 2 villagers
        roles.push('ghost');
        roles.push('foreseer');
        roles.push('protector');
        roles.push('villager');
        roles.push('villager');
    } else if (playerCount === 10) {
        // 2 ghosts, 1 spectre, 1 foreseer, 1 guardian angel, 1 protector, 1 village chief, 3 villagers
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