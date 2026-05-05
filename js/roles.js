// ============ ROLE DEFINITIONS & ABILITIES ============

const ROLES = {
    ghost: {
        name: 'Ghost',
        icon: '👻',
        team: 'evil',
        description: 'A restless spirit that haunts the town. Can kill one player each night.',
        ability: 'Haunt - Kill one player during night phase',
        abilityDetail: 'Choose one player to haunt and eliminate during the night.',
        cooldown: 0,
        maxUses: Infinity,
        story: 'You were once a peaceful soul, but the darkness of this town has corrupted you. Now you wander the streets at night, seeking vengeance on the living. The cold embrace of death has given you powers beyond mortal understanding, but at what cost? Your humanity fades with each passing night...\n\nEach evening, as the moon rises over the haunted buildings, you feel the hunger grow stronger. You must choose carefully - kill too many and the town will surely discover you. But hesitate, and the living might root out the darkness before it spreads...'
    },
    spectre: {
        name: 'Spectre',
        icon: '💀',
        team: 'evil',
        description: 'Ancient evil that can infect players, turning them into ghosts. Cooldown: 2 rounds.',
        ability: 'Infect - Transform one player into a ghost (2 round cooldown)',
        abilityDetail: 'Infect a player. After 1 round, they will transform into a ghost. 2 round cooldown after use.',
        cooldown: 2,
        maxUses: 1,
        story: 'Older than the town itself, you are a primordial darkness that feeds on souls. Your touch doesn\'t kill - it transforms, spreading your corruption like a plague. Once every two nights, you can reach into a mortal\'s soul and plant the seed of undeath.\n\nUnlike your ghost brethren who simply kill, you create. Each infection spreads your influence further. But be patient - your power takes time to manifest. The infected will seem normal at first, until the darkness within them awakens...'
    },
    prophet: {
        name: 'Prophet',
        icon: '🔮',
        team: 'good',
        description: 'Can see glimpses of players\' dark past. Vision may be clouded by false memories.',
        ability: 'Vision - See if a player has a dark secret (may be inaccurate)',
        abilityDetail: 'Investigate one player per night. 70% accuracy - some innocent players may appear evil, and some ghosts may hide their true nature.',
        cooldown: 0,
        maxUses: Infinity,
        story: 'The visions came to you as a child - flashes of darkness in people\'s souls. You see the shadows that cling to them, the secrets they hide. But the gift is not perfect; sometimes the shadows are merely echoes of past traumas, not signs of evil.\n\nYou\'ve learned to trust your instincts, but always with caution. Each night, you can focus your gift on one person, peering into the darkness within them. What you see may guide the town to safety, or it may lead them astray...'
    },
    guardian_angel: {
        name: 'Guardian Angel',
        icon: '😇',
        team: 'good',
        description: 'Can bless players with protection or extra life. Each ability has 2 round cooldown.',
        ability: 'Blessing - Grant shield (blocks 1 kill) OR extra life (survive elimination vote once)',
        abilityDetail: 'Shield blocks one night kill. Extra life saves from one elimination vote. Each ability has separate 2 round cooldown.',
        cooldown: 2,
        maxUses: Infinity,
        story: 'Sent from above to protect the innocent, you walk among mortals in disguise. Your blessings can shield the faithful from harm, or grant them a second chance at life. But divine power is limited - you must choose wisely who deserves your protection.\n\nA shield of light can deflect even the darkest spirit\'s attack, while the gift of extra life can pull someone back from the brink of being voted out. But after using either power, you must wait for your divine energy to replenish...'
    },
    protector: {
        name: 'Protector',
        icon: '🛡️',
        team: 'good',
        description: 'Can protect any player (good or evil) from being killed at night.',
        ability: 'Protect - Choose one player to protect from night kills',
        abilityDetail: 'Select any player to protect. They cannot be killed during this night phase.',
        cooldown: 0,
        maxUses: Infinity,
        story: 'You\'ve dedicated your life to protecting others, regardless of their nature. Your shield stands between life and death, a bulwark against the darkness. But sometimes, protecting the wrong person can lead to disaster.\n\nEach night, you can choose one person to watch over. Your protection is absolute against the ghosts\' attacks, but you cannot protect against the Spectre\'s infection. Choose carefully who receives your mercy, for you might be saving a future enemy...'
    },
    village_chief: {
        name: 'Village Chief',
        icon: '👑',
        team: 'good',
        description: 'Can promote a regular villager to a special good role once per game.',
        ability: 'Promote - Give a special role to a regular villager (one-time use)',
        abilityDetail: 'Choose a regular villager to promote. They will gain a random special good role ability.',
        cooldown: 0,
        maxUses: 1,
        oneTimeUse: true,
        story: 'As the leader of this haunted town, you carry the weight of every soul within its borders. You have the authority to elevate a simple villager to a position of greater purpose.\n\nThe promotion ceremony is ancient and sacred. Once performed, it cannot be undone. The chosen villager will suddenly find themselves with new abilities - perhaps the gift of prophecy, the power to protect, or even divine blessing. Use this power wisely, for it could turn the tide against the darkness...'
    },
    villager: {
        name: 'Villager',
        icon: '🧑‍🌾',
        team: 'good',
        description: 'A simple townsperson with no special abilities. Your voice and vote are your weapons.',
        ability: 'None - Use your wit and deduction during discussions',
        abilityDetail: 'No special abilities. Participate in discussions and vote to find the ghosts.',
        cooldown: 0,
        maxUses: 0,
        story: 'You are an ordinary resident of this cursed town, caught in a nightmare you never asked for. Without special powers, you must rely on your instincts and the strength of your convictions.\n\nWhile others may have magical abilities or divine protection, you have something equally powerful - the truth of being an innocent person. Your voice in discussions can sway opinions, and your vote can help eliminate the darkness. Never underestimate the power of a simple villager...'
    }
};

// Role assignments based on player count
function assignRoles(playerCount) {
    const roles = [];
    
    if (playerCount === 5) {
        // 1 ghost, 1 prophet, 1 protector, 2 villagers
        roles.push('ghost');
        roles.push('prophet');
        roles.push('protector');
        roles.push('villager');
        roles.push('villager');
    } else if (playerCount === 10) {
        // 2 ghosts, 1 spectre, 1 prophet, 1 guardian angel, 1 protector, 1 village chief, 3 villagers
        roles.push('ghost');
        roles.push('ghost');
        roles.push('spectre');
        roles.push('prophet');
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
        icon: '❓',
        team: 'neutral',
        description: 'Unknown role',
        ability: 'None',
        story: 'No story available.'
    };
}