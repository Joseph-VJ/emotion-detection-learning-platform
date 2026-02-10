/**
 * Models Index - Import and export all Sequelize models
 * This file must be imported before syncing the database
 */

const { sequelize } = require('../config/database');

// Import all models
const User = require('./User.sequelize');
const Mission = require('./Mission.sequelize');
const EngagementLog = require('./EngagementLog.sequelize');

// New models
const Achievement = require('./Achievement');
const UserAchievement = require('./UserAchievement');
const Friendship = require('./Friendship');
const Challenge = require('./Challenge');
const UserChallenge = require('./UserChallenge');
const ShopItem = require('./ShopItem');
const UserInventory = require('./UserInventory');
const LearningNote = require('./LearningNote');
const Clan = require('./Clan');
const ClanMember = require('./ClanMember');
const Message = require('./Message');
const MiniGameScore = require('./MiniGameScore');
const Event = require('./Event');
const CreatorApplication = require('./CreatorApplication');
const MissionReviewComment = require('./MissionReviewComment');
const LearningPlan = require('./LearningPlan');
const RevisionTask = require('./RevisionTask');
const StudyRoom = require('./StudyRoom');
const StudyRoomMember = require('./StudyRoomMember');
const UserCertificate = require('./UserCertificate');
const ModerationFlag = require('./ModerationFlag');
const AdminAuditLog = require('./AdminAuditLog');

// Set up additional associations (that couldn't be in model files due to circular dependencies)

// User <-> Clan association - only define the User side, Clan associations are in ClanMember.js
User.belongsTo(Clan, { foreignKey: 'clanId', as: 'clan' });

// Mission creator ownership
Mission.belongsTo(User, { foreignKey: 'createdBy', as: 'creator' });
User.hasMany(Mission, { foreignKey: 'createdBy', as: 'createdMissions' });

// Creator Application associations
CreatorApplication.belongsTo(User, { foreignKey: 'userId', as: 'user' });
CreatorApplication.belongsTo(User, { foreignKey: 'reviewedBy', as: 'reviewer' });
User.hasMany(CreatorApplication, { foreignKey: 'userId', as: 'creatorApplications' });

// Mission review comments
MissionReviewComment.belongsTo(Mission, { foreignKey: 'missionId', as: 'mission' });
MissionReviewComment.belongsTo(User, { foreignKey: 'adminId', as: 'admin' });
MissionReviewComment.belongsTo(User, { foreignKey: 'creatorId', as: 'creator' });
Mission.hasMany(MissionReviewComment, { foreignKey: 'missionId', as: 'reviewComments' });

// Customer learning workflow
LearningPlan.belongsTo(User, { foreignKey: 'userId', as: 'user' });
User.hasOne(LearningPlan, { foreignKey: 'userId', as: 'learningPlan' });

RevisionTask.belongsTo(User, { foreignKey: 'userId', as: 'user' });
RevisionTask.belongsTo(Mission, { foreignKey: 'missionId', as: 'mission' });
User.hasMany(RevisionTask, { foreignKey: 'userId', as: 'revisionTasks' });
Mission.hasMany(RevisionTask, { foreignKey: 'missionId', as: 'revisionTasks' });

StudyRoom.belongsTo(User, { foreignKey: 'hostUserId', as: 'host' });
StudyRoom.belongsTo(Mission, { foreignKey: 'missionId', as: 'mission' });
StudyRoomMember.belongsTo(StudyRoom, { foreignKey: 'studyRoomId', as: 'studyRoom' });
StudyRoomMember.belongsTo(User, { foreignKey: 'userId', as: 'user' });
StudyRoom.hasMany(StudyRoomMember, { foreignKey: 'studyRoomId', as: 'members' });
User.hasMany(StudyRoomMember, { foreignKey: 'userId', as: 'studyRoomMemberships' });

UserCertificate.belongsTo(User, { foreignKey: 'userId', as: 'user' });
UserCertificate.belongsTo(Mission, { foreignKey: 'missionId', as: 'mission' });
User.hasMany(UserCertificate, { foreignKey: 'userId', as: 'certificates' });

// Admin governance workflow
ModerationFlag.belongsTo(User, { foreignKey: 'resolvedBy', as: 'resolver' });
AdminAuditLog.belongsTo(User, { foreignKey: 'adminId', as: 'admin' });
User.hasMany(AdminAuditLog, { foreignKey: 'adminId', as: 'auditLogs' });

// Export all models
module.exports = {
  sequelize,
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
  CreatorApplication,
  MissionReviewComment,
  LearningPlan,
  RevisionTask,
  StudyRoom,
  StudyRoomMember,
  UserCertificate,
  ModerationFlag,
  AdminAuditLog,
};
