const { Sequelize, DataTypes } = require('sequelize');
const path = require('path');

// SQLite database file location
const dbPath = path.join(__dirname, '..', 'eduquest.db');

// Initialize Sequelize with SQLite
const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: dbPath,
  logging: false, // Set to console.log to see SQL queries
  define: {
    timestamps: true,
    underscored: false,
  }
});

const connectDB = async () => {
  try {
    await sequelize.authenticate();
    console.log(`✅ SQLite Database connected: ${dbPath}`);

    // Import all models before syncing
    require('../models');

    // Sync all models
    await sequelize.sync({ alter: false });
    await ensureSchemaCompatibility();
    console.log('✅ Database models synchronized');
  } catch (error) {
    console.error(`❌ Failed to connect to SQLite: ${error.message}`);
    process.exit(1);
  }
};

const ensureSchemaCompatibility = async () => {
  const queryInterface = sequelize.getQueryInterface();

  // Existing local DBs may predate creator-role rollout and miss this column.
  const missionsTable = await queryInterface.describeTable('Missions');
  if (!missionsTable.createdBy) {
    await queryInterface.addColumn('Missions', 'createdBy', {
      type: DataTypes.UUID,
      allowNull: true,
      references: {
        model: 'Users',
        key: 'id',
      },
    });
  }

  if (!missionsTable.workflowStatus) {
    await queryInterface.addColumn('Missions', 'workflowStatus', {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: 'published',
    });
  }

  if (!missionsTable.submittedAt) {
    await queryInterface.addColumn('Missions', 'submittedAt', {
      type: DataTypes.DATE,
      allowNull: true,
    });
  }

  if (!missionsTable.approvedAt) {
    await queryInterface.addColumn('Missions', 'approvedAt', {
      type: DataTypes.DATE,
      allowNull: true,
    });
  }

  if (!missionsTable.lastReviewAt) {
    await queryInterface.addColumn('Missions', 'lastReviewAt', {
      type: DataTypes.DATE,
      allowNull: true,
    });
  }

  const usersTable = await queryInterface.describeTable('Users');
  if (!usersTable.status) {
    await queryInterface.addColumn('Users', 'status', {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: 'active',
    });
  }

  if (!usersTable.creatorApprovedAt) {
    await queryInterface.addColumn('Users', 'creatorApprovedAt', {
      type: DataTypes.DATE,
      allowNull: true,
    });
  }

  if (!usersTable.creatorRejectedReason) {
    await queryInterface.addColumn('Users', 'creatorRejectedReason', {
      type: DataTypes.TEXT,
      allowNull: true,
    });
  }
};

module.exports = { sequelize, connectDB };
