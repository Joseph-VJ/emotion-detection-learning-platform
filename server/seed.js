const { sequelize, connectDB } = require('./config/database');
const User = require('./models/User.sequelize');
const Mission = require('./models/Mission.sequelize');
const EngagementLog = require('./models/EngagementLog.sequelize');
const {
  Achievement,
  UserAchievement,
  Challenge,
  UserChallenge,
  ShopItem,
  UserInventory,
  Friendship,
  Clan,
  ClanMember,
  LearningNote,
  MiniGameScore,
  Message,
  CreatorApplication,
  MissionReviewComment,
  LearningPlan,
  RevisionTask,
  StudyRoom,
  StudyRoomMember,
  UserCertificate,
  ModerationFlag,
  Event,
  AdminAuditLog,
} = require('./models');

const seedMissions = async () => {
  try {
    // First connect to authenticate
    await connectDB();

    // Force sync to recreate tables with new schema
    console.log('🔄 Recreating database tables...');
    await sequelize.sync({ force: true });
    console.log('✅ Database tables recreated');

    // Clear existing data (now redundant but kept for safety)
    console.log('🗑️  Clearing existing data...');
    await EngagementLog.destroy({ where: {} });
    await Mission.destroy({ where: {} });
    await Message.destroy({ where: {} });
    await ClanMember.destroy({ where: {} });
    await Clan.destroy({ where: {} });
    await Friendship.destroy({ where: {} });
    await UserAchievement.destroy({ where: {} });
    await Achievement.destroy({ where: {} });
    await UserChallenge.destroy({ where: {} });
    await Challenge.destroy({ where: {} });
    await UserInventory.destroy({ where: {} });
    await ShopItem.destroy({ where: {} });
    await LearningNote.destroy({ where: {} });
    await MiniGameScore.destroy({ where: {} });
    await User.destroy({ where: {} });
    await CreatorApplication.destroy({ where: {} });
    await LearningPlan.destroy({ where: {} });
    await RevisionTask.destroy({ where: {} });
    await StudyRoom.destroy({ where: {} });
    await StudyRoomMember.destroy({ where: {} });
    await UserCertificate.destroy({ where: {} });
    await ModerationFlag.destroy({ where: {} });
    await Event.destroy({ where: {} });
    await AdminAuditLog.destroy({ where: {} });
    
    // Create demo user with some gamification progress
    console.log('👤 Creating demo user...');
    const demoUser = await User.create({
      name: 'Demo Student',
      email: 'demo@eduquest.com',
      password: 'demo123',
      role: 'customer',
      xp: 1500,
      level: 2,
      streak: 5,
      totalWatchTime: 120,
      missionsCompleted: [],
      achievements: ['first-login', 'week-warrior'],
      coins: 850,
      gems: 140,
    });
    console.log(`✅ Demo user created: ${demoUser.email} (Level ${demoUser.level}, ${demoUser.xp} XP, ${demoUser.streak} day streak)`);

    // Create admin user
    console.log('🛡️ Creating admin user...');
    const adminUser = await User.create({
      name: 'System Admin',
      email: 'admin@eduquest.com',
      password: 'admin123',
      role: 'admin',
      xp: 5000,
      level: 5,
      streak: 30,
      achievements: ['admin-access', 'mentor'],
      coins: 3000,
      gems: 500,
    });
    console.log(`✅ Admin user created: ${adminUser.email} (Level ${adminUser.level}, ${adminUser.xp} XP)`);

    // Create creator user
    console.log('🎨 Creating creator user...');
    const creatorUser = await User.create({
      name: 'Content Creator',
      email: 'creator@eduquest.com',
      password: 'creator123',
      role: 'creator',
      xp: 2500,
      level: 3,
      streak: 10,
      achievements: ['first-course', 'popular-creator'],
      coins: 1200,
      gems: 220,
    });
    console.log(`✅ Creator user created: ${creatorUser.email} (Level ${creatorUser.level}, ${creatorUser.xp} XP)`);

    // Create additional test users for different scenarios
    console.log('👥 Creating additional test users...');

    // New student (level 1) - for testing fresh experience
    const newStudent = await User.create({
      name: 'Newbie Learner',
      email: 'new@eduquest.com',
      password: 'test123',
      role: 'customer',
      xp: 0,
      level: 1,
      streak: 0,
      achievements: [],
      coins: 120,
      gems: 20,
    });
    console.log(`✅ New student created: ${newStudent.email} (Level 1, 0 XP)`);

    // High-level student (for testing level-up celebrations near threshold)
    const highLevelStudent = await User.create({
      name: 'Advanced Scholar',
      email: 'advanced@eduquest.com',
      password: 'test123',
      role: 'customer',
      xp: 9500,
      level: 10,
      streak: 14,
      totalWatchTime: 1800,
      achievements: ['first-login', 'week-warrior', 'dedicated-learner', 'speed-demon'],
      coins: 2500,
      gems: 350,
    });
    console.log(`✅ Advanced student created: ${highLevelStudent.email} (Level ${highLevelStudent.level}, ${highLevelStudent.xp} XP)`);

    // Student near level up (850 XP -> will level up at 1000)
    const nearLevelUp = await User.create({
      name: 'Almost There',
      email: 'almost@eduquest.com',
      password: 'test123',
      role: 'customer',
      xp: 850,
      level: 1,
      streak: 3,
      achievements: ['first-login'],
      coins: 400,
      gems: 55,
    });
    console.log(`✅ Near-level student created: ${nearLevelUp.email} (${nearLevelUp.xp} XP, needs ${1000 - nearLevelUp.xp} XP to level up)`);
    
    // Seed missions
    const missions = [
      {
        title: 'Introduction to Python',
        description: 'Learn the basics of Python programming including variables, data types, and control structures. Perfect for beginners starting their coding journey.',
        subject: 'Computer Science',
        difficulty: 'Beginner',
        videoUrl: '/lesson1.mp4',
        duration: 45,
        xpReward: 500,
        order: 1,
        isActive: true,
        prerequisites: [],
        createdBy: creatorUser.id,
      },
      {
        title: 'Functions and Modules',
        description: 'Master function definitions, parameters, return values, and module imports. Learn how to write reusable and organized code.',
        subject: 'Computer Science',
        difficulty: 'Beginner',
        videoUrl: '/lesson2.mp4',
        duration: 60,
        xpReward: 750,
        order: 2,
        isActive: true,
        prerequisites: [],
        createdBy: creatorUser.id,
      },
      {
        title: 'Object-Oriented Programming',
        description: 'Understand classes, objects, inheritance, and polymorphism in Python. Learn to design and implement object-oriented solutions.',
        subject: 'Computer Science',
        difficulty: 'Intermediate',
        videoUrl: '/lesson3.mp4',
        duration: 90,
        xpReward: 1000,
        order: 3,
        isActive: true,
        prerequisites: [],
        createdBy: creatorUser.id,
      },
      {
        title: 'Data Structures',
        description: 'Deep dive into lists, dictionaries, sets, and tuples with practical examples and real-world applications.',
        subject: 'Computer Science',
        difficulty: 'Intermediate',
        videoUrl: '/lesson4.mp4',
        duration: 75,
        xpReward: 850,
        order: 4,
        isActive: true,
        prerequisites: [],
        createdBy: creatorUser.id,
      },
      {
        title: 'File Handling & I/O',
        description: 'Learn to read, write, and manipulate files in Python. Understand different file modes and exception handling.',
        subject: 'Computer Science',
        difficulty: 'Intermediate',
        videoUrl: '/lesson5.mp4',
        duration: 50,
        xpReward: 600,
        order: 5,
        isActive: true,
        prerequisites: [],
        createdBy: creatorUser.id,
      },
      {
        title: 'Error Handling',
        description: 'Master try-except blocks and exception handling best practices. Learn to write robust and error-free code.',
        subject: 'Computer Science',
        difficulty: 'Beginner',
        videoUrl: '/lesson6.mp4',
        duration: 40,
        xpReward: 500,
        order: 6,
        isActive: true,
        prerequisites: [],
        createdBy: creatorUser.id,
      },
      {
        title: 'Algorithms: Sorting',
        description: 'Explore sorting algorithms including bubble sort, merge sort, and quick sort. Understand time complexity and optimization.',
        subject: 'Computer Science',
        difficulty: 'Advanced',
        videoUrl: '/lesson7.mp4',
        duration: 120,
        xpReward: 1500,
        order: 7,
        isActive: true,
        prerequisites: [],
        createdBy: adminUser.id,
      },
      {
        title: 'Web Development Basics',
        description: 'Introduction to HTML, CSS, and JavaScript. Build your first web page from scratch.',
        subject: 'Computer Science',
        difficulty: 'Beginner',
        videoUrl: '/lesson8.mp4',
        duration: 55,
        xpReward: 600,
        order: 8,
        isActive: true,
        prerequisites: [],
        createdBy: adminUser.id,
      },
      {
        title: 'React Fundamentals',
        description: 'Learn React components, state management, props, and hooks. Build interactive user interfaces.',
        subject: 'Computer Science',
        difficulty: 'Advanced',
        videoUrl: '/lesson9.mp4',
        duration: 100,
        xpReward: 1200,
        order: 9,
        isActive: true,
        prerequisites: [],
        createdBy: adminUser.id,
      },
      {
        title: 'Database Design',
        description: 'Introduction to relational databases, SQL queries, and database normalization. Design efficient data models.',
        subject: 'Computer Science',
        difficulty: 'Intermediate',
        videoUrl: '/lesson10.mp4',
        duration: 80,
        xpReward: 900,
        order: 10,
        isActive: true,
        prerequisites: [],
        createdBy: adminUser.id,
      }
    ];

    const createdMissions = await Mission.bulkCreate(missions);
    await createdMissions[1].update({
      workflowStatus: 'pending_review',
      isActive: false,
      submittedAt: new Date(),
    });
    await createdMissions[2].update({
      workflowStatus: 'revision_required',
      isActive: false,
      submittedAt: new Date(Date.now() - 24 * 60 * 60 * 1000),
      lastReviewAt: new Date(),
    });
    console.log(`✅ Successfully seeded ${createdMissions.length} missions`);
    
    // Create sample engagement logs
    console.log('📊 Creating sample engagement logs...');
    const sampleLogs = [
      {
        userId: demoUser.id,
        missionId: createdMissions[0].id,
        sessionId: 'session-001',
        emotion: 'happy',
        confidence: 0.85,
        score: 0.9,
        videoTimestamp: 120,
        interventionTriggered: false,
        interventionType: 'none',
      },
      {
        userId: demoUser.id,
        missionId: createdMissions[0].id,
        sessionId: 'session-001',
        emotion: 'neutral',
        confidence: 0.75,
        score: 0.7,
        videoTimestamp: 240,
        interventionTriggered: false,
        interventionType: 'none',
      },
    ];
    await EngagementLog.bulkCreate(sampleLogs);
    console.log(`✅ ${sampleLogs.length} engagement logs created`);

    // Seed role expansion workflow data
    console.log('🧩 Seeding role-expansion workflow data...');
    await CreatorApplication.create({
      userId: newStudent.id,
      portfolioUrl: 'https://github.com/newbie-learner',
      linkedinUrl: 'https://linkedin.com/in/newbie-learner',
      primaryStack: 'Python & AI/ML',
      bio: 'I create beginner-friendly learning content focused on practical coding workflows.',
      status: 'pending',
    });

    await LearningPlan.create({
      userId: demoUser.id,
      goalType: 'skill_growth',
      weeklyMinutes: 240,
      targetSubjects: ['Computer Science', 'Mathematics'],
      planJson: {
        sessionsPerWeek: 5,
        sessionMinutes: 45,
        focusSubjects: ['Computer Science', 'Mathematics'],
        milestones: [
          { week: 1, subject: 'Computer Science', target: 'Finish Introduction to Python and Functions' },
          { week: 2, subject: 'Mathematics', target: 'Solve algorithm complexity exercises' },
        ],
      },
      isActive: true,
    });

    await RevisionTask.bulkCreate([
      {
        userId: demoUser.id,
        missionId: createdMissions[0].id,
        sourceEmotion: 'fear',
        sourceTimestamp: 240,
        prompt: 'Rewatch the variables section and summarize it in your own words.',
        status: 'todo',
      },
      {
        userId: demoUser.id,
        missionId: createdMissions[1].id,
        sourceEmotion: 'sad',
        sourceTimestamp: 420,
        prompt: 'Practice writing one function with arguments and return values.',
        status: 'in_progress',
      },
    ]);

    const room = await StudyRoom.create({
      hostUserId: demoUser.id,
      title: 'Python Basics Peer Group',
      missionId: createdMissions[0].id,
      capacity: 6,
      status: 'active',
      scheduledAt: new Date(Date.now() + (24 * 60 * 60 * 1000)),
    });

    await StudyRoomMember.bulkCreate([
      { studyRoomId: room.id, userId: demoUser.id, role: 'host' },
      { studyRoomId: room.id, userId: nearLevelUp.id, role: 'member' },
    ]);

    await UserCertificate.create({
      userId: highLevelStudent.id,
      missionId: createdMissions[0].id,
      certificateCode: `EDQ-${new Date().getFullYear()}-${createdMissions[0].id.slice(0, 8).toUpperCase()}-${highLevelStudent.id.slice(0, 6).toUpperCase()}`,
      snapshotJson: {
        userName: highLevelStudent.name,
        missionTitle: createdMissions[0].title,
        subject: createdMissions[0].subject,
      },
    });

    await ModerationFlag.create({
      targetType: 'mission',
      targetId: createdMissions[2].id,
      reason: 'Potentially confusing explanation at one chapter',
      severity: 'medium',
      status: 'open',
    });

    await Event.create({
      name: 'Weekend Double XP',
      description: 'Earn 2x XP on all published missions this weekend.',
      type: 'double_xp',
      multiplier: 2,
      startDate: new Date(Date.now() + (2 * 24 * 60 * 60 * 1000)),
      endDate: new Date(Date.now() + (4 * 24 * 60 * 60 * 1000)),
      active: true,
      reward: { badge: 'weekend-grinder' },
    });

    await AdminAuditLog.create({
      adminId: adminUser.id,
      actionType: 'seed_bootstrap',
      entityType: 'system',
      entityId: 'seed',
      metaJson: { note: 'Initial admin audit event generated during seed.' },
    });

    await MissionReviewComment.create({
      missionId: createdMissions[2].id,
      adminId: adminUser.id,
      creatorId: creatorUser.id,
      timestampSec: 355,
      issueType: 'pacing',
      severity: 'medium',
      comment: 'Please slow down during the OOP inheritance section and add a concrete real-world example.',
    });
    console.log('✅ Role-expansion seed records created');

    // Seed achievements, challenges, shop, social, journal, and mini-game data
    console.log('🎯 Seeding gamification and social data...');

    const achievements = await Achievement.bulkCreate([
      {
        title: 'First Steps',
        description: 'Complete your first mission',
        category: 'learning',
        rarity: 'common',
        requirement: { type: 'missions_complete', value: 1 },
        xpReward: 50,
        coinReward: 25,
        icon: '🚀',
      },
      {
        title: 'Week Warrior',
        description: 'Maintain a 7-day streak',
        category: 'streak',
        rarity: 'rare',
        requirement: { type: 'streak_days', value: 7 },
        xpReward: 120,
        coinReward: 50,
        icon: '🔥',
      },
      {
        title: 'Mission Master',
        description: 'Complete 5 missions',
        category: 'learning',
        rarity: 'epic',
        requirement: { type: 'missions_complete', value: 5 },
        xpReward: 300,
        coinReward: 120,
        gemReward: 10,
        icon: '🏆',
      },
      {
        title: 'Social Starter',
        description: 'Add your first friend',
        category: 'social',
        rarity: 'common',
        requirement: { type: 'friends', value: 1 },
        xpReward: 80,
        coinReward: 30,
        icon: '🤝',
      },
      {
        title: 'Calm Scholar',
        description: 'Maintain strong emotional balance while learning',
        category: 'emotion',
        rarity: 'rare',
        requirement: { type: 'emotion_percent', value: 70, emotion: 'happy' },
        xpReward: 140,
        coinReward: 60,
        icon: '🧠',
      },
      {
        title: 'Hidden Explorer',
        description: 'Discover a secret learning path',
        category: 'secret',
        rarity: 'legendary',
        requirement: { type: 'zone_complete', zone: 'sky' },
        xpReward: 500,
        coinReward: 200,
        gemReward: 35,
        icon: '🗝️',
        secret: true,
      },
    ]);

    await UserAchievement.bulkCreate([
      {
        userId: demoUser.id,
        achievementId: achievements[0].id,
        unlockedAt: new Date(),
        progress: { completed: 1, total: 1 },
        showcase: true,
      },
      {
        userId: demoUser.id,
        achievementId: achievements[1].id,
        unlockedAt: new Date(),
        progress: { completed: 7, total: 7 },
        showcase: true,
      },
      {
        userId: highLevelStudent.id,
        achievementId: achievements[2].id,
        unlockedAt: new Date(),
        progress: { completed: 5, total: 5 },
        showcase: true,
      },
      {
        userId: highLevelStudent.id,
        achievementId: achievements[4].id,
        unlockedAt: new Date(),
        progress: { completed: 72, total: 70 },
        showcase: false,
      },
    ]);

    const challenges = await Challenge.bulkCreate([
      {
        title: 'Focus Sprint',
        description: 'Maintain at least 70% focus in one session.',
        type: 'daily',
        requirement: { type: 'mission_focus', value: 70 },
        xpReward: 90,
        coinReward: 40,
        difficulty: 'easy',
      },
      {
        title: 'Daily Finisher',
        description: 'Complete 1 mission today.',
        type: 'daily',
        requirement: { type: 'missions_count', value: 1 },
        xpReward: 120,
        coinReward: 60,
        difficulty: 'medium',
      },
      {
        title: 'Weekly Momentum',
        description: 'Complete 5 missions this week.',
        type: 'weekly',
        requirement: { type: 'missions_count', value: 5 },
        xpReward: 350,
        coinReward: 180,
        gemReward: 12,
        difficulty: 'hard',
      },
    ]);

    await UserChallenge.bulkCreate([
      {
        userId: demoUser.id,
        challengeId: challenges[0].id,
        status: 'completed',
        progress: { focus: 82, current: 82 },
        completedAt: new Date(),
      },
      {
        userId: demoUser.id,
        challengeId: challenges[1].id,
        status: 'in_progress',
        progress: { completed: 0, current: 0 },
      },
      {
        userId: highLevelStudent.id,
        challengeId: challenges[2].id,
        status: 'claimed',
        progress: { completed: 5, current: 5 },
        completedAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
        claimedAt: new Date(Date.now() - 60 * 60 * 1000),
      },
    ]);

    const shopItems = await ShopItem.bulkCreate([
      {
        name: 'Explorer Avatar',
        description: 'A confident avatar for new learners.',
        category: 'avatar',
        costCoins: 200,
        costGems: 0,
        icon: '🧑‍🚀',
        rarity: 'common',
      },
      {
        name: 'Code Commander',
        description: 'Title for learners leading the leaderboard.',
        category: 'title',
        costCoins: 450,
        costGems: 10,
        icon: '🏅',
        rarity: 'rare',
      },
      {
        name: 'Cobalt Light Theme',
        description: 'Clean cobalt accent theme for focused study.',
        category: 'theme',
        costCoins: 350,
        costGems: 5,
        icon: '🎨',
        rarity: 'rare',
        metaData: { theme: 'cobalt-light' },
      },
      {
        name: 'Legend Trail',
        description: 'Special profile effect for top players.',
        category: 'effect',
        costCoins: 0,
        costGems: 45,
        icon: '✨',
        rarity: 'epic',
        limited: true,
        stock: 100,
        availableUntil: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      },
    ]);

    await UserInventory.bulkCreate([
      {
        userId: demoUser.id,
        itemId: shopItems[0].id,
        equipped: true,
      },
      {
        userId: demoUser.id,
        itemId: shopItems[2].id,
        equipped: true,
      },
      {
        userId: highLevelStudent.id,
        itemId: shopItems[1].id,
        equipped: true,
      },
    ]);

    await demoUser.update({
      equippedAvatar: shopItems[0].name,
      equippedTheme: shopItems[2].metaData.theme,
    });
    await highLevelStudent.update({
      equippedTitle: shopItems[1].name,
    });

    const friendshipOne = await Friendship.create({
      user1Id: demoUser.id,
      user2Id: nearLevelUp.id,
      initiatedBy: demoUser.id,
      status: 'accepted',
    });
    const friendshipTwo = await Friendship.create({
      user1Id: demoUser.id,
      user2Id: highLevelStudent.id,
      initiatedBy: highLevelStudent.id,
      status: 'accepted',
    });
    await Friendship.create({
      user1Id: newStudent.id,
      user2Id: demoUser.id,
      initiatedBy: newStudent.id,
      status: 'pending',
    });

    const studyClan = await Clan.create({
      name: 'Quest Learners',
      description: 'Peer group focused on daily consistency and collaboration.',
      ownerId: demoUser.id,
      emblem: '🛡️',
      color: '#0047AB',
      totalXp: 4200,
      memberCount: 3,
      level: 4,
    });

    await ClanMember.bulkCreate([
      { clanId: studyClan.id, userId: demoUser.id, role: 'leader' },
      { clanId: studyClan.id, userId: nearLevelUp.id, role: 'officer' },
      { clanId: studyClan.id, userId: highLevelStudent.id, role: 'member' },
    ]);

    await Message.bulkCreate([
      {
        senderId: demoUser.id,
        receiverId: nearLevelUp.id,
        content: 'Great work today. Keep pushing and you will level up soon!',
        type: 'direct',
      },
      {
        senderId: nearLevelUp.id,
        receiverId: demoUser.id,
        content: 'Thanks! Finishing one more mission tonight.',
        type: 'direct',
      },
      {
        senderId: demoUser.id,
        clanId: studyClan.id,
        content: 'Clan challenge: complete one mission before midnight.',
        type: 'clan',
      },
    ]);

    await LearningNote.bulkCreate([
      {
        userId: demoUser.id,
        missionId: createdMissions[0].id,
        content: 'Remember: variables are containers and naming matters for readability.',
        videoTimestamp: 145,
        emotion: 'happy',
        tags: ['python', 'variables', 'basics'],
      },
      {
        userId: demoUser.id,
        missionId: createdMissions[1].id,
        content: 'Functions reduce repetition. Practice with two reusable helpers.',
        videoTimestamp: 380,
        emotion: 'neutral',
        tags: ['functions', 'practice'],
      },
      {
        userId: nearLevelUp.id,
        missionId: createdMissions[0].id,
        content: 'Need to review loops and conditionals before next mission.',
        videoTimestamp: 260,
        emotion: 'fear',
        tags: ['loops', 'revision'],
      },
    ]);

    await MiniGameScore.bulkCreate([
      { userId: demoUser.id, gameType: 'reaction', score: 76, accuracy: 0.79, xpEarned: 100, coinsEarned: 50, duration: 95 },
      { userId: demoUser.id, gameType: 'quiz', score: 88, accuracy: 0.82, xpEarned: 100, coinsEarned: 50, duration: 180 },
      { userId: demoUser.id, gameType: 'memory', score: 64, accuracy: 0.7, xpEarned: 50, coinsEarned: 25, duration: 140 },
      { userId: highLevelStudent.id, gameType: 'reaction', score: 95, accuracy: 0.91, xpEarned: 150, coinsEarned: 100, duration: 80 },
      { userId: highLevelStudent.id, gameType: 'focus', score: 87, accuracy: 0.88, xpEarned: 100, coinsEarned: 50, duration: 210 },
      { userId: nearLevelUp.id, gameType: 'quiz', score: 54, accuracy: 0.61, xpEarned: 50, coinsEarned: 25, duration: 200 },
    ]);

    console.log('✅ Gamification and social seed records created');
    
    console.log('\n📋 Seeded Missions:');
    createdMissions.forEach((m, idx) => {
      console.log(`   ${idx + 1}. ${m.title} (${m.difficulty}) - ${m.xpReward} XP`);
    });
    
    console.log('\n📝 Test Credentials:');
    console.log('\n   🔰 STUDENT ACCOUNTS:');
    console.log('   ┌─────────────────────────────────────────────────────────────────┐');
    console.log('   │ Demo Student (Level 2, 1500 XP, 5-day streak)                   │');
    console.log('   │   Email:    demo@eduquest.com                                   │');
    console.log('   │   Password: demo123                                             │');
    console.log('   ├─────────────────────────────────────────────────────────────────┤');
    console.log('   │ New Student (Level 1, 0 XP) - Fresh account experience          │');
    console.log('   │   Email:    new@eduquest.com                                    │');
    console.log('   │   Password: test123                                             │');
    console.log('   ├─────────────────────────────────────────────────────────────────┤');
    console.log('   │ Advanced (Level 10, 9500 XP, 14-day streak) - For testing       │');
    console.log('   │   Email:    advanced@eduquest.com                               │');
    console.log('   │   Password: test123                                             │');
    console.log('   ├─────────────────────────────────────────────────────────────────┤');
    console.log('   │ Near Level Up (850 XP) - Complete mission to see level up!      │');
    console.log('   │   Email:    almost@eduquest.com                                 │');
    console.log('   │   Password: test123                                             │');
    console.log('   └─────────────────────────────────────────────────────────────────┘');
    console.log('\n   🎨 CREATOR ACCOUNT:');
    console.log('   ┌─────────────────────────────────────────────────────────────────┐');
    console.log('   │ Content Creator (Level 3, 2500 XP, 10-day streak)               │');
    console.log('   │   Email:    creator@eduquest.com                                │');
    console.log('   │   Password: creator123                                          │');
    console.log('   └─────────────────────────────────────────────────────────────────┘');
    console.log('\n   🛡️  ADMIN ACCOUNT:');
    console.log('   ┌─────────────────────────────────────────────────────────────────┐');
    console.log('   │ System Admin (Level 5, 5000 XP, 30-day streak)                  │');
    console.log('   │   Email:    admin@eduquest.com                                  │');
    console.log('   │   Password: admin123                                            │');
    console.log('   └─────────────────────────────────────────────────────────────────┘');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
};

seedMissions();
