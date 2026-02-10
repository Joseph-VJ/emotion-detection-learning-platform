const { sequelize, connectDB } = require('./config/database');

// Import all models
const {
  User,
  Mission,
  EngagementLog,
  Achievement,
  UserAchievement,
  Friendship,
  Challenge,
  UserChallenge,
  ShopItem,
  UserInventory,
  LearningNote,
  Clan,
  ClanMember,
  Message,
  MiniGameScore,
  Event,
} = require('./models');

const { v4: uuidv4 } = require('uuid');

const seedEnhancedDatabase = async () => {
  try {
    console.log('🌱 Starting enhanced database seeding...\n');

    // Connect to database
    await connectDB();

    // Force sync to recreate all tables with new schema
    console.log('🔄 Recreating all database tables...');
    await sequelize.sync({ force: true });
    console.log('✅ Database tables recreated\n');

    // ============================================
    // CREATE USERS
    // ============================================
    console.log('👤 Creating users...');

    const users = await User.bulkCreate([
      {
        id: uuidv4(),
        name: 'Demo Student',
        email: 'demo@eduquest.com',
        password: 'demo123',
        role: 'customer',
        xp: 1500,
        level: 2,
        streak: 5,
        totalWatchTime: 120,
        coins: 500,
        gems: 10,
        missionsCompleted: [],
        equippedTitle: 'Novice Learner',
      },
      {
        id: uuidv4(),
        name: 'System Admin',
        email: 'admin@eduquest.com',
        password: 'admin123',
        role: 'admin',
        xp: 5000,
        level: 5,
        streak: 30,
        totalWatchTime: 500,
        coins: 5000,
        gems: 100,
        equippedTitle: 'Master Scholar',
      },
      {
        id: uuidv4(),
        name: 'Newbie Learner',
        email: 'new@eduquest.com',
        password: 'test123',
        role: 'customer',
        xp: 0,
        level: 1,
        streak: 0,
        totalWatchTime: 0,
        coins: 100,
        gems: 5,
      },
      {
        id: uuidv4(),
        name: 'Advanced Scholar',
        email: 'advanced@eduquest.com',
        password: 'test123',
        role: 'customer',
        xp: 9500,
        level: 10,
        streak: 14,
        totalWatchTime: 1800,
        coins: 2000,
        gems: 50,
      },
      {
        id: uuidv4(),
        name: 'Almost There',
        email: 'almost@eduquest.com',
        password: 'test123',
        role: 'customer',
        xp: 850,
        level: 1,
        streak: 3,
        totalWatchTime: 60,
        coins: 300,
        gems: 8,
      },
    ]);

    const demoUser = users[0];
    const adminUser = users[1];

    console.log(`✅ Created ${users.length} users\n`);

    // ============================================
    // CREATE MISSIONS (with Quest Map zones)
    // ============================================
    console.log('📜 Creating missions with quest map zones...');

    const missions = await Mission.bulkCreate([
      // FOREST ZONE (Beginner)
      {
        id: uuidv4(),
        title: 'Introduction to Python',
        description: 'Learn the basics of Python programming including variables, data types, and control structures.',
        subject: 'Computer Science',
        difficulty: 'Beginner',
        videoUrl: '/lesson1.mp4',
        duration: 45,
        xpReward: 500,
        coinReward: 50,
        order: 1,
        isActive: true,
        prerequisites: [],
        zone: 'forest',
        isBossMission: false,
        positionX: 100,
        positionY: 100,
        secretPath: false,
      },
      {
        id: uuidv4(),
        title: 'Functions and Modules',
        description: 'Master function definitions, parameters, return values, and module imports.',
        subject: 'Computer Science',
        difficulty: 'Beginner',
        videoUrl: '/lesson2.mp4',
        duration: 60,
        xpReward: 750,
        coinReward: 75,
        order: 2,
        isActive: true,
        prerequisites: [],
        zone: 'forest',
        isBossMission: false,
        positionX: 200,
        positionY: 150,
        secretPath: false,
      },
      {
        id: uuidv4(),
        title: 'Forest Guardian Challenge',
        description: 'Boss mission: Test your Python basics knowledge with this comprehensive challenge.',
        subject: 'Computer Science',
        difficulty: 'Beginner',
        videoUrl: '/lesson3.mp4',
        duration: 90,
        xpReward: 1000,
        coinReward: 150,
        gemReward: 5,
        order: 3,
        isActive: true,
        prerequisites: [],
        zone: 'forest',
        isBossMission: true,
        positionX: 300,
        positionY: 200,
        secretPath: false,
      },

      // MOUNTAIN ZONE (Intermediate)
      {
        id: uuidv4(),
        title: 'Object-Oriented Programming',
        description: 'Understand classes, objects, inheritance, and polymorphism.',
        subject: 'Computer Science',
        difficulty: 'Intermediate',
        videoUrl: '/lesson4.mp4',
        duration: 90,
        xpReward: 1000,
        coinReward: 100,
        order: 4,
        isActive: true,
        prerequisites: [],
        zone: 'mountain',
        isBossMission: false,
        positionX: 100,
        positionY: 300,
        secretPath: false,
      },
      {
        id: uuidv4(),
        title: 'Data Structures',
        description: 'Deep dive into lists, dictionaries, sets, and tuples.',
        subject: 'Computer Science',
        difficulty: 'Intermediate',
        videoUrl: '/lesson5.mp4',
        duration: 75,
        xpReward: 850,
        coinReward: 85,
        order: 5,
        isActive: true,
        prerequisites: [],
        zone: 'mountain',
        isBossMission: false,
        positionX: 200,
        positionY: 350,
        secretPath: false,
      },
      {
        id: uuidv4(),
        title: 'Mountain Peak Boss',
        description: 'Boss mission: Master all intermediate Python concepts in this ultimate challenge.',
        subject: 'Computer Science',
        difficulty: 'Intermediate',
        videoUrl: '/lesson6.mp4',
        duration: 120,
        xpReward: 1500,
        coinReward: 200,
        gemReward: 10,
        order: 6,
        isActive: true,
        prerequisites: [],
        zone: 'mountain',
        isBossMission: true,
        positionX: 300,
        positionY: 400,
        secretPath: false,
      },

      // SKY ZONE (Advanced)
      {
        id: uuidv4(),
        title: 'Algorithms: Sorting',
        description: 'Explore sorting algorithms including bubble sort, merge sort, and quick sort.',
        subject: 'Computer Science',
        difficulty: 'Advanced',
        videoUrl: '/lesson7.mp4',
        duration: 120,
        xpReward: 1500,
        coinReward: 150,
        order: 7,
        isActive: true,
        prerequisites: [],
        zone: 'sky',
        isBossMission: false,
        positionX: 100,
        positionY: 500,
        secretPath: false,
      },
      {
        id: uuidv4(),
        title: 'React Fundamentals',
        description: 'Learn React components, state management, props, and hooks.',
        subject: 'Computer Science',
        difficulty: 'Advanced',
        videoUrl: '/lesson8.mp4',
        duration: 100,
        xpReward: 1200,
        coinReward: 120,
        order: 8,
        isActive: true,
        prerequisites: [],
        zone: 'sky',
        isBossMission: false,
        positionX: 200,
        positionY: 550,
        secretPath: false,
      },
      {
        id: uuidv4(),
        title: 'Sky Castle Boss',
        description: 'Final boss: Master all advanced concepts including algorithms and frameworks.',
        subject: 'Computer Science',
        difficulty: 'Expert',
        videoUrl: '/lesson9.mp4',
        duration: 150,
        xpReward: 2500,
        coinReward: 300,
        gemReward: 25,
        order: 9,
        isActive: true,
        prerequisites: [],
        zone: 'sky',
        isBossMission: true,
        positionX: 300,
        positionY: 600,
        secretPath: false,
      },

      // SECRET PATH (Hidden)
      {
        id: uuidv4(),
        title: 'Secret Ancient Knowledge',
        description: 'Hidden secret: Advanced techniques only discoverable by true explorers.',
        subject: 'Computer Science',
        difficulty: 'Expert',
        videoUrl: '/lesson-secret.mp4',
        duration: 180,
        xpReward: 5000,
        coinReward: 1000,
        gemReward: 100,
        order: 99,
        isActive: true,
        prerequisites: [],
        zone: 'dark',
        isBossMission: true,
        positionX: 400,
        positionY: 300,
        secretPath: true,
        secretRequirement: { type: 'achievement', achievementId: 'explorer' },
      },
    ]);

    console.log(`✅ Created ${missions.length} missions across ${new Set(missions.map(m => m.zone)).size} zones\n`);

    // ============================================
    // CREATE ACHIEVEMENTS
    // ============================================
    console.log('🏆 Creating achievements...');

    const achievementData = [
      // Learning Achievements
      { id: uuidv4(), title: 'First Steps', description: 'Complete your first mission', category: 'learning', rarity: 'common', requirement: { type: 'missions_complete', value: 1 }, xpReward: 50, coinReward: 25, icon: '🎯', secret: false },
      { id: uuidv4(), title: 'Knowledge Seeker', description: 'Complete 5 missions', category: 'learning', rarity: 'common', requirement: { type: 'missions_complete', value: 5 }, xpReward: 100, coinReward: 50, icon: '📚', secret: false },
      { id: uuidv4(), title: 'Dedicated Learner', description: 'Complete 10 missions', category: 'learning', rarity: 'rare', requirement: { type: 'missions_complete', value: 10 }, xpReward: 200, coinReward: 100, icon: '📖', secret: false },
      { id: uuidv4(), title: 'Master Scholar', description: 'Complete 25 missions', category: 'learning', rarity: 'epic', requirement: { type: 'missions_complete', value: 25 }, xpReward: 500, coinReward: 250, gemReward: 10, icon: '🎓', secret: false },
      { id: uuidv4(), title: 'Legend', description: 'Complete 50 missions', category: 'learning', rarity: 'legendary', requirement: { type: 'missions_complete', value: 50 }, xpReward: 1000, coinReward: 500, gemReward: 50, icon: '👑', secret: false },

      // Streak Achievements
      { id: uuidv4(), title: 'On Fire', description: 'Maintain a 3-day streak', category: 'streak', rarity: 'common', requirement: { type: 'streak_days', value: 3 }, xpReward: 75, coinReward: 25, icon: '🔥', secret: false },
      { id: uuidv4(), title: 'Week Warrior', description: 'Maintain a 7-day streak', category: 'streak', rarity: 'rare', requirement: { type: 'streak_days', value: 7 }, xpReward: 150, coinReward: 75, icon: '⚔️', secret: false },
      { id: uuidv4(), title: 'Unstoppable', description: 'Maintain a 30-day streak', category: 'streak', rarity: 'epic', requirement: { type: 'streak_days', value: 30 }, xpReward: 500, coinReward: 250, gemReward: 15, icon: '⚡', secret: false },

      // Social Achievements
      { id: uuidv4(), title: 'First Friend', description: 'Add your first friend', category: 'social', rarity: 'common', requirement: { type: 'friends', value: 1 }, xpReward: 50, coinReward: 25, icon: '🤝', secret: false },
      { id: uuidv4(), title: 'Socialite', description: 'Have 5 friends', category: 'social', rarity: 'rare', requirement: { type: 'friends', value: 5 }, xpReward: 150, coinReward: 75, icon: '👥', secret: false },
      { id: uuidv4(), title: 'Clan Founder', description: 'Create your first clan', category: 'social', rarity: 'rare', requirement: { type: 'clan_create', value: 1 }, xpReward: 200, coinReward: 100, gemReward: 5, icon: '🛡️', secret: false },

      // Emotion Achievements
      { id: uuidv4(), title: 'Happy Learner', description: 'Maintain happy emotion for 80% of a mission', category: 'emotion', rarity: 'common', requirement: { type: 'emotion_percent', emotion: 'happy', value: 80 }, xpReward: 100, coinReward: 50, icon: '😊', secret: false },
      { id: uuidv4(), title: 'Focus Master', description: 'Complete 3 missions with 90%+ focus', category: 'emotion', rarity: 'rare', requirement: { type: 'focus_missions', value: 3, minFocus: 90 }, xpReward: 250, coinReward: 125, icon: '🎯', secret: false },

      // Secret Achievements
      { id: uuidv4(), title: 'Explorer', description: 'Find a secret path on the quest map', category: 'secret', rarity: 'epic', requirement: { type: 'secret_path', value: 1 }, xpReward: 300, coinReward: 150, gemReward: 10, icon: '🗺️', secret: true },
      { id: uuidv4(), title: '???', description: 'A secret achievement for those who explore deeply...', category: 'secret', rarity: 'legendary', requirement: { type: 'easter_egg', value: 1 }, xpReward: 1000, coinReward: 500, gemReward: 50, icon: '❓', secret: true },

      // Zone Achievements
      { id: uuidv4(), title: 'Forest Explorer', description: 'Complete all Forest Zone missions', category: 'learning', rarity: 'common', requirement: { type: 'zone_complete', zone: 'forest' }, xpReward: 200, coinReward: 100, icon: '🌲', secret: false },
      { id: uuidv4(), title: 'Mountain Climber', description: 'Complete all Mountain Zone missions', category: 'learning', rarity: 'rare', requirement: { type: 'zone_complete', zone: 'mountain' }, xpReward: 400, coinReward: 200, gemReward: 5, icon: '⛰️', secret: false },
      { id: uuidv4(), title: 'Sky Reacher', description: 'Complete all Sky Zone missions', category: 'learning', rarity: 'epic', requirement: { type: 'zone_complete', zone: 'sky' }, xpReward: 600, coinReward: 300, gemReward: 15, icon: '☁️', secret: false },
    ];

    const achievements = await Achievement.bulkCreate(achievementData);
    console.log(`✅ Created ${achievements.length} achievements\n`);

    // Unlock some achievements for demo user
    await UserAchievement.bulkCreate([
      {
        userId: demoUser.id,
        achievementId: achievements.find(a => a.title === 'First Steps').id,
        unlockedAt: new Date(Date.now() - 86400000 * 2),
        progress: { unlocked: true },
        showcase: true,
      },
      {
        userId: demoUser.id,
        achievementId: achievements.find(a => a.title === 'Week Warrior').id,
        unlockedAt: new Date(Date.now() - 86400000),
        progress: { unlocked: true },
        showcase: true,
      },
      {
        userId: demoUser.id,
        achievementId: achievements.find(a => a.title === 'Happy Learner').id,
        unlockedAt: new Date(),
        progress: { unlocked: true },
        showcase: false,
      },
    ]);

    // ============================================
    // CREATE CHALLENGES
    // ============================================
    console.log('🎯 Creating challenges...');

    const now = new Date();
    const tomorrow = new Date(now);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const challenges = await Challenge.bulkCreate([
      {
        id: uuidv4(),
        title: 'Focused Mind',
        description: 'Complete a mission with 90%+ focus',
        type: 'daily',
        requirement: { type: 'mission_focus', value: 90 },
        xpReward: 100,
        coinReward: 50,
        difficulty: 'medium',
        active: true,
        startDate: now,
        endDate: tomorrow,
      },
      {
        id: uuidv4(),
        title: 'Happy Camper',
        description: 'Maintain happy emotion for 5 minutes total',
        type: 'daily',
        requirement: { type: 'emotion_duration', emotion: 'happy', seconds: 300 },
        xpReward: 75,
        coinReward: 35,
        difficulty: 'easy',
        active: true,
        startDate: now,
        endDate: tomorrow,
      },
      {
        id: uuidv4(),
        title: 'Mountain Climber',
        description: 'Complete a mission from Mountain Zone',
        type: 'daily',
        requirement: { type: 'zone_complete', zone: 'mountain' },
        xpReward: 150,
        coinReward: 75,
        gemReward: 2,
        difficulty: 'hard',
        active: true,
        startDate: now,
        endDate: tomorrow,
      },
      {
        id: uuidv4(),
        title: 'Week Warrior',
        description: 'Complete 10 missions this week',
        type: 'weekly',
        requirement: { type: 'missions_count', value: 10 },
        xpReward: 500,
        coinReward: 250,
        gemReward: 15,
        difficulty: 'hard',
        active: true,
        startDate: now,
        endDate: new Date(Date.now() + 7 * 86400000),
      },
      {
        id: uuidv4(),
        title: 'Zone Master',
        description: 'Complete all missions in one zone',
        type: 'weekly',
        requirement: { type: 'all_zones_one', value: 1 },
        xpReward: 750,
        coinReward: 400,
        gemReward: 25,
        difficulty: 'hard',
        active: true,
        startDate: now,
        endDate: new Date(Date.now() + 7 * 86400000),
      },
    ]);

    console.log(`✅ Created ${challenges.length} challenges\n`);

    // ============================================
    // CREATE SHOP ITEMS
    // ============================================
    console.log('🛒 Creating shop items...');

    const shopItems = await ShopItem.bulkCreate([
      // Avatars
      { id: uuidv4(), name: 'Hero Avatar', description: 'A brave hero look', category: 'avatar', costCoins: 500, icon: '🦸', rarity: 'rare', metaData: { style: 'hero' } },
      { id: uuidv4(), name: 'Ninja Avatar', description: 'Stealthy and swift', category: 'avatar', costCoins: 1000, icon: '🥷', rarity: 'epic', metaData: { style: 'ninja' } },
      { id: uuidv4(), name: 'Dragon Avatar', description: 'Legendary fire wielder', category: 'avatar', costGems: 50, icon: '🐉', rarity: 'legendary', limited: true, metaData: { style: 'dragon' } },
      { id: uuidv4(), name: 'Wizard Avatar', description: 'Master of magic', category: 'avatar', costCoins: 750, icon: '🧙', rarity: 'rare', metaData: { style: 'wizard' } },
      { id: uuidv4(), name: 'Robot Avatar', description: 'Futuristic AI', category: 'avatar', costCoins: 600, icon: '🤖', rarity: 'rare', metaData: { style: 'robot' } },

      // Titles
      { id: uuidv4(), name: 'Novice', description: 'Just starting out', category: 'title', costCoins: 100, icon: '📜', rarity: 'common' },
      { id: uuidv4(), name: 'Apprentice', description: 'Learning the ropes', category: 'title', costCoins: 200, icon: '📜', rarity: 'common' },
      { id: uuidv4(), name: 'Scholar', description: 'Dedicated learner', category: 'title', costCoins: 500, icon: '📜', rarity: 'rare' },
      { id: uuidv4(), name: 'Master', description: 'Expert in all subjects', category: 'title', costCoins: 1500, icon: '📜', rarity: 'epic' },
      { id: uuidv4(), name: 'Grandmaster', description: 'Ultimate knowledge holder', category: 'title', costGems: 75, icon: '📜', rarity: 'legendary', limited: true },

      // Themes
      { id: uuidv4(), name: 'Dark Mode', description: 'Easy on the eyes', category: 'theme', costCoins: 300, icon: '🌙', rarity: 'common', metaData: { theme: 'dark', primaryColor: '#4f46e5' } },
      { id: uuidv4(), name: 'Ocean Theme', description: 'Calm blue colors', category: 'theme', costCoins: 400, icon: '🌊', rarity: 'rare', metaData: { theme: 'ocean', primaryColor: '#0ea5e9' } },
      { id: uuidv4(), name: 'Forest Theme', description: 'Natural green colors', category: 'theme', costCoins: 400, icon: '🌲', rarity: 'rare', metaData: { theme: 'forest', primaryColor: '#22c55e' } },
      { id: uuidv4(), name: 'Volcano Theme', description: 'Fiery red colors', category: 'theme', costGems: 25, icon: '🌋', rarity: 'epic', metaData: { theme: 'volcano', primaryColor: '#ef4444' } },

      // Effects
      { id: uuidv4(), name: 'Rainbow Trail', description: 'Colorful path on quest map', category: 'effect', costGems: 30, icon: '🌈', rarity: 'rare', metaData: { effect: 'rainbow_trail' } },
      { id: uuidv4(), name: 'Fire Aura', description: 'Burning determination', category: 'effect', costCoins: 2000, icon: '🔥', rarity: 'legendary', metaData: { effect: 'fire_aura' } },
      { id: uuidv4(), name: 'Sparkle Effect', description: 'Shimmering particles', category: 'effect', costCoins: 500, icon: '✨', rarity: 'rare', metaData: { effect: 'sparkle' } },

      // Emotes
      { id: uuidv4(), name: 'Victory Dance', description: 'Celebrate your wins!', category: 'emote', costCoins: 150, icon: '💃', rarity: 'common' },
      { id: uuidv4(), name: 'Thumbs Up', description: 'Show approval', category: 'emote', costCoins: 100, icon: '👍', rarity: 'common' },
      { id: uuidv4(), name: 'Mind Blown', description: 'When you learn something amazing', category: 'emote', costCoins: 200, icon: '🤯', rarity: 'rare' },
      { id: uuidv4(), name: 'Rocket', description: 'Blast off to success!', category: 'emote', costGems: 15, icon: '🚀', rarity: 'epic' },
    ]);

    console.log(`✅ Created ${shopItems.length} shop items\n`);

    // Give demo user some inventory
    await UserInventory.bulkCreate([
      { userId: demoUser.id, itemId: shopItems.find(i => i.name === 'Novice').id, equipped: false },
      { userId: demoUser.id, itemId: shopItems.find(i => i.name === 'Dark Mode').id, equipped: true },
      { userId: demoUser.id, itemId: shopItems.find(i => i.name === 'Thumbs Up').id, equipped: false },
    ]);

    // ============================================
    // CREATE CLANS
    // ============================================
    console.log('🛡️ Creating clans...');

    const clans = await Clan.bulkCreate([
      {
        id: uuidv4(),
        name: 'Code Warriors',
        description: 'United by code, strengthened by knowledge',
        ownerId: users[3].id, // Advanced Scholar
        emblem: '⚔️',
        color: '#ef4444',
        totalXp: 15000,
        memberCount: 3,
        level: 3,
        maxMembers: 50,
      },
      {
        id: uuidv4(),
        name: 'Python Masters',
        description: 'Python experts helping each other grow',
        ownerId: users[2].id, // Newbie
        emblem: '🐍',
        color: '#22c55e',
        totalXp: 5000,
        memberCount: 2,
        level: 1,
        maxMembers: 50,
      },
      {
        id: uuidv4(),
        name: 'Elite Learners',
        description: 'Only the best students allowed',
        ownerId: adminUser.id,
        emblem: '👑',
        color: '#f59e0b',
        totalXp: 25000,
        memberCount: 2,
        level: 5,
        maxMembers: 20,
      },
    ]);

    // Add clan members
    await ClanMember.bulkCreate([
      // Code Warriors members
      { clanId: clans[0].id, userId: users[3].id, role: 'leader', contribution: 5000 },
      { clanId: clans[0].id, userId: demoUser.id, role: 'officer', contribution: 1500 },
      { clanId: clans[0].id, userId: users[4].id, role: 'member', contribution: 850 },

      // Python Masters members
      { clanId: clans[1].id, userId: users[2].id, role: 'leader', contribution: 0 },
      { clanId: clans[1].id, userId: users[4].id, role: 'member', contribution: 850 },

      // Elite Learners members
      { clanId: clans[2].id, userId: adminUser.id, role: 'leader', contribution: 5000 },
      { clanId: clans[2].id, userId: users[3].id, role: 'member', contribution: 5000 },
    ]);

    // Update user clanIds
    await User.update({ clanId: clans[0].id }, { where: { id: demoUser.id } });
    await User.update({ clanId: clans[0].id }, { where: { id: users[3].id } });
    await User.update({ clanId: clans[0].id }, { where: { id: users[4].id } });
    await User.update({ clanId: clans[1].id }, { where: { id: users[2].id } });
    await User.update({ clanId: clans[2].id }, { where: { id: adminUser.id } });

    console.log(`✅ Created ${clans.length} clans with members\n`);

    // ============================================
    // CREATE FRIENDSHIPS
    // ============================================
    console.log('🤝 Creating friendships...');

    await Friendship.bulkCreate([
      { user1Id: demoUser.id, user2Id: users[3].id, status: 'accepted', initiatedBy: demoUser.id },
      { user1Id: demoUser.id, user2Id: users[4].id, status: 'accepted', initiatedBy: users[4].id },
      { user1Id: users[2].id, user2Id: demoUser.id, status: 'pending', initiatedBy: users[2].id },
    ]);

    console.log('✅ Created friendships\n');

    // ============================================
    // CREATE CLAN MESSAGES
    // ============================================
    console.log('💬 Creating clan messages...');

    const messages = await Message.bulkCreate([
      {
        senderId: users[3].id,
        clanId: clans[0].id,
        content: 'Welcome to Code Warriors! Let\'s learn together! 🚀',
        type: 'clan',
        read: true,
      },
      {
        senderId: demoUser.id,
        clanId: clans[0].id,
        content: 'Thanks! Happy to be here. Anyone want to study Python together?',
        type: 'clan',
        read: true,
      },
      {
        senderId: users[4].id,
        clanId: clans[0].id,
        content: 'Count me in! I need help with OOP concepts.',
        type: 'clan',
        read: false,
      },
      {
        senderId: users[2].id,
        clanId: clans[1].id,
        content: 'Python Masters assemble! 🐍',
        type: 'clan',
        read: true,
      },
    ]);

    console.log(`✅ Created ${messages.length} messages\n`);

    // ============================================
    // CREATE MINI-GAME SCORES
    // ============================================
    console.log('🎮 Creating mini-game scores...');

    await MiniGameScore.bulkCreate([
      { userId: demoUser.id, gameType: 'reaction', score: 85, accuracy: 0.85, duration: 45, xpEarned: 50, coinsEarned: 25 },
      { userId: demoUser.id, gameType: 'quiz', score: 92, accuracy: 0.92, duration: 60, xpEarned: 100, coinsEarned: 50 },
      { userId: demoUser.id, gameType: 'memory', score: 78, accuracy: 0.78, duration: 30, xpEarned: 50, coinsEarned: 25 },
      { userId: users[3].id, gameType: 'reaction', score: 115, accuracy: 0.95, duration: 40, xpEarned: 150, coinsEarned: 100 },
      { userId: users[3].id, gameType: 'quiz', score: 98, accuracy: 0.98, duration: 55, xpEarned: 150, coinsEarned: 100 },
      { userId: adminUser.id, gameType: 'focus', score: 150, accuracy: 1.0, duration: 120, xpEarned: 150, coinsEarned: 100 },
    ]);

    console.log('✅ Created mini-game scores\n');

    // ============================================
    // CREATE EVENTS
    // ============================================
    console.log('🎉 Creating events...');

    const nextWeekend = new Date();
    nextWeekend.setDate(nextWeekend.getDate() + (6 - nextWeekend.getDay()));
    nextWeekend.setHours(0, 0, 0, 0);

    const nextWeekendEnd = new Date(nextWeekend);
    nextWeekendEnd.setDate(nextWeekendEnd.getDate() + 2);

    await Event.bulkCreate([
      {
        id: uuidv4(),
        name: 'Double XP Weekend',
        description: 'All weekend long, earn double XP on missions and challenges!',
        type: 'double_xp',
        multiplier: 2.0,
        startDate: nextWeekend,
        endDate: nextWeekendEnd,
        icon: '⭐',
        active: true,
        reward: { bonusXP: true },
      },
      {
        id: uuidv4(),
        name: 'Special Challenge: Speed Run',
        description: 'Complete 5 missions in under 2 hours each for bonus rewards!',
        type: 'special_challenge',
        multiplier: 1.5,
        startDate: new Date(),
        endDate: new Date(Date.now() + 3 * 86400000),
        icon: '⏱️',
        active: true,
        reward: { gems: 50, title: 'Speed Runner' },
      },
    ]);

    console.log('✅ Created events\n');

    // ============================================
    // CREATE ENGAGEMENT LOGS
    // ============================================
    console.log('📊 Creating engagement logs...');

    await EngagementLog.bulkCreate([
      {
        userId: demoUser.id,
        missionId: missions[0].id,
        sessionId: 'session-001',
        emotion: 'happy',
        confidence: 0.85,
        score: 0.9,
        videoTimestamp: 120,
        interventionTriggered: false,
      },
      {
        userId: demoUser.id,
        missionId: missions[0].id,
        sessionId: 'session-001',
        emotion: 'neutral',
        confidence: 0.75,
        score: 0.7,
        videoTimestamp: 240,
        interventionTriggered: false,
      },
      {
        userId: demoUser.id,
        missionId: missions[1].id,
        sessionId: 'session-002',
        emotion: 'happy',
        confidence: 0.90,
        score: 0.95,
        videoTimestamp: 60,
        interventionTriggered: false,
      },
      {
        userId: demoUser.id,
        missionId: missions[1].id,
        sessionId: 'session-002',
        emotion: 'sad',
        confidence: 0.65,
        score: 0.4,
        videoTimestamp: 300,
        interventionTriggered: true,
        interventionType: 'encourage',
      },
    ]);

    console.log('✅ Created engagement logs\n');

    // ============================================
    // CREATE LEARNING NOTES
    // ============================================
    console.log('📝 Creating learning notes...');

    await LearningNote.bulkCreate([
      {
        userId: demoUser.id,
        missionId: missions[0].id,
        content: 'Python variables are dynamically typed - no need to declare types!',
        videoTimestamp: 45,
        emotion: 'happy',
        tags: ['python', 'variables', 'basics'],
      },
      {
        userId: demoUser.id,
        missionId: missions[1].id,
        content: 'Functions help avoid code repetition. Remember: DRY principle!',
        videoTimestamp: 120,
        emotion: 'neutral',
        tags: ['functions', 'DRY', 'best-practices'],
      },
      {
        userId: users[3].id,
        missionId: missions[3].id,
        content: 'OOP: Classes are blueprints, objects are instances. Four pillars: encapsulation, abstraction, inheritance, polymorphism.',
        videoTimestamp: 180,
        emotion: 'happy',
        tags: ['OOP', 'classes', 'concepts'],
      },
    ]);

    console.log('✅ Created learning notes\n');

    // ============================================
    // UPDATE DEMO USER COMPLETED MISSIONS
    // ============================================
    console.log('🔄 Updating user progress...');

    await demoUser.update({
      missionsCompleted: [missions[0].id, missions[1].id],
    });

    await users[3].update({
      missionsCompleted: missions.map(m => m.id).slice(0, 5),
    });

    console.log('✅ Updated user progress\n');

    // ============================================
    // DISPLAY SUMMARY
    // ============================================
    console.log('\n' + '='.repeat(70));
    console.log('🎉 ENHANCED DATABASE SEEDING COMPLETE!');
    console.log('='.repeat(70));
    console.log('\n📊 SEEDING SUMMARY:\n');

    console.log(`   👥 Users:           ${users.length}`);
    console.log(`   📜 Missions:        ${missions.length} across ${[...new Set(missions.map(m => m.zone))].join(', ')} zones`);
    console.log(`   🏆 Achievements:    ${achievements.length}`);
    console.log(`   🎯 Challenges:      ${challenges.length}`);
    console.log(`   🛒 Shop Items:      ${shopItems.length}`);
    console.log(`   🛡️ Clans:           ${clans.length}`);
    console.log(`   🤝 Friendships:     3`);
    console.log(`   💬 Messages:        ${messages.length}`);
    console.log(`   🎮 Game Scores:     6`);
    console.log(`   🎉 Events:          2`);
    console.log(`   📊 Engagement Logs: 4`);
    console.log(`   📝 Notes:           3`);

    console.log('\n🔐 TEST CREDENTIALS:\n');
    console.log('   ┌─────────────────────────────────────────────────────────────────┐');
    console.log('   │ 🎓 Demo Student (Level 2, 1500 XP, 5-day streak, Clan member)   │');
    console.log('   │   Email:    demo@eduquest.com                                   │');
    console.log('   │   Password: demo123                                             │');
    console.log('   │   Coins: 500 | Gems: 10                                          │');
    console.log('   ├─────────────────────────────────────────────────────────────────┤');
    console.log('   │ 🛡️  System Admin (Level 5, 5000 XP, 30-day streak)              │');
    console.log('   │   Email:    admin@eduquest.com                                  │');
    console.log('   │   Password: admin123                                            │');
    console.log('   │   Coins: 5000 | Gems: 100                                        │');
    console.log('   ├─────────────────────────────────────────────────────────────────┤');
    console.log('   │ 🌱 New Student (Level 1, Fresh start)                           │');
    console.log('   │   Email:    new@eduquest.com                                    │');
    console.log('   │   Password: test123                                             │');
    console.log('   ├─────────────────────────────────────────────────────────────────┤');
    console.log('   │ ⭐ Advanced Scholar (Level 10, Clan Leader)                     │');
    console.log('   │   Email:    advanced@eduquest.com                               │');
    console.log('   │   Password: test123                                             │');
    console.log('   ├─────────────────────────────────────────────────────────────────┤');
    console.log('   │ 📈 Almost Level Up (850 XP, needs 150 more)                     │');
    console.log('   │   Email:    almost@eduquest.com                                 │');
    console.log('   │   Password: test123                                             │');
    console.log('   └─────────────────────────────────────────────────────────────────┘');

    console.log('\n🎮 QUEST MAP ZONES:');
    console.log(`   🌲 Forest Zone    - Beginner missions (3 missions)`);
    console.log(`   ⛰️  Mountain Zone  - Intermediate missions (3 missions)`);
    console.log(`   ☁️  Sky Zone       - Advanced missions (3 missions)`);
    console.log(`   🌑 Dark Zone      - Secret path (1 mission)`);

    console.log('\n🛡️  CLANS:');
    console.log(`   ⚔️  Code Warriors     - ${clans[0].memberCount} members (Level ${clans[0].level})`);
    console.log(`   🐍 Python Masters    - ${clans[1].memberCount} members (Level ${clans[1].level})`);
    console.log(`   👑 Elite Learners   - ${clans[2].memberCount} members (Level ${clans[2].level})`);

    console.log('\n🏆 DEMO USER UNLOCKED ACHIEVEMENTS:');
    console.log(`   🎯 First Steps`);
    console.log(`   ⚔️ Week Warrior`);
    console.log(`   😊 Happy Learner`);

    console.log('\n🎉 ACTIVE EVENTS:');
    console.log(`   ⭐ Double XP Weekend - Coming up!`);
    console.log(`   ⏱️  Speed Run Challenge - Active now!`);

    console.log('\n' + '='.repeat(70));
    console.log('✅ Database is ready for development and testing!');
    console.log('='.repeat(70) + '\n');

    process.exit(0);
  } catch (error) {
    console.error('\n❌ Error seeding database:', error);
    console.error(error.stack);
    process.exit(1);
  }
};

seedEnhancedDatabase();
