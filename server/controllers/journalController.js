const { LearningNote, User, Mission } = require('../models');
const ErrorResponse = require('../utils/errorResponse');
const { Op } = require('sequelize');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Configure multer for screenshot uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadDir = path.join(__dirname, '../uploads/notes');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'note-' + uniqueSuffix + path.extname(file.originalname));
  },
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: function (req, file, cb) {
    const allowedTypes = /jpeg|jpg|png|gif|webp/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new ErrorResponse('Images only!', 400));
    }
  },
});

// @desc    Get notes for a mission
// @route   GET /api/journal/notes/:missionId
// @access  Private
exports.getNotes = async (req, res, next) => {
  try {
    const { missionId } = req.params;

    // Verify mission exists
    const mission = await Mission.findByPk(missionId);
    if (!mission) {
      return next(new ErrorResponse('Mission not found', 404));
    }

    const notes = await LearningNote.findAll({
      where: {
        userId: req.user.id,
        missionId: missionId,
      },
      order: [['videoTimestamp', 'ASC']],
    });

    res.status(200).json({ success: true, count: notes.length, data: notes });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all user notes
// @route   GET /api/journal/notes
// @access  Private
exports.getAllNotes = async (req, res, next) => {
  try {
    const { tags, search } = req.query;

    const where = { userId: req.user.id };

    if (tags) {
      // SQLite doesn't support overlap, use JSON functions or simple match
      const tagList = tags.split(',');
      where[Op.or] = tagList.map(tag => ({
        tags: { [Op.like]: `%"${tag}"%` }
      }));
    }

    if (search) {
      where.content = { [Op.like]: `%${search}%` };
    }

    const notes = await LearningNote.findAll({
      where,
      include: [{ model: Mission, as: 'mission', attributes: ['id', 'title', 'subject'] }],
      order: [['createdAt', 'DESC']],
    });

    res.status(200).json({ success: true, count: notes.length, data: notes });
  } catch (error) {
    next(error);
  }
};

// @desc    Create note
// @route   POST /api/journal/notes
// @access  Private
exports.createNote = async (req, res, next) => {
  try {
    const { missionId, content, videoTimestamp, emotion, tags } = req.body;

    if (!missionId || !content) {
      return next(new ErrorResponse('Mission ID and content are required', 400));
    }

    // Verify mission exists
    const mission = await Mission.findByPk(missionId);
    if (!mission) {
      return next(new ErrorResponse('Mission not found', 404));
    }

    const note = await LearningNote.create({
      userId: req.user.id,
      missionId,
      content,
      videoTimestamp: videoTimestamp || 0,
      emotion,
      tags: tags || [],
    });

    res.status(201).json({ success: true, data: note });
  } catch (error) {
    next(error);
  }
};

// @desc    Update note
// @route   PUT /api/journal/notes/:id
// @access  Private
exports.updateNote = async (req, res, next) => {
  try {
    const note = await LearningNote.findOne({
      where: { id: req.params.id, userId: req.user.id },
    });

    if (!note) {
      return next(new ErrorResponse('Note not found', 404));
    }

    const { content, videoTimestamp, emotion, tags } = req.body;

    note.content = content || note.content;
    note.videoTimestamp = videoTimestamp !== undefined ? videoTimestamp : note.videoTimestamp;
    note.emotion = emotion !== undefined ? emotion : note.emotion;
    if (tags !== undefined) {
      note.tags = tags;
    }

    await note.save();

    res.status(200).json({ success: true, data: note });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete note
// @route   DELETE /api/journal/notes/:id
// @access  Private
exports.deleteNote = async (req, res, next) => {
  try {
    const note = await LearningNote.findOne({
      where: { id: req.params.id, userId: req.user.id },
    });

    if (!note) {
      return next(new ErrorResponse('Note not found', 404));
    }

    // Delete screenshot if exists
    if (note.screenshotUrl) {
      const filePath = path.join(__dirname, '..', note.screenshotUrl);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }

    await note.destroy();

    res.status(200).json({ success: true, data: {} });
  } catch (error) {
    next(error);
  }
};

// @desc    Add screenshot to note
// @route   POST /api/journal/notes/:id/screenshot
// @access  Private
exports.addScreenshot = async (req, res, next) => {
  try {
    const note = await LearningNote.findOne({
      where: { id: req.params.id, userId: req.user.id },
    });

    if (!note) {
      return next(new ErrorResponse('Note not found', 404));
    }

    if (!req.file) {
      return next(new ErrorResponse('No file uploaded', 400));
    }

    // Delete old screenshot if exists
    if (note.screenshotUrl) {
      const oldPath = path.join(__dirname, '..', note.screenshotUrl);
      if (fs.existsSync(oldPath)) {
        fs.unlinkSync(oldPath);
      }
    }

    note.screenshotUrl = '/uploads/notes/' + req.file.filename;
    await note.save();

    res.status(200).json({ success: true, data: note });
  } catch (error) {
    next(error);
  }
};

// @desc    Export notes as JSON
// @route   GET /api/journal/export
// @access  Private
exports.exportNotes = async (req, res, next) => {
  try {
    const notes = await LearningNote.findAll({
      where: { userId: req.user.id },
      include: [{ model: Mission, as: 'mission', attributes: ['id', 'title', 'subject'] }],
      order: [['missionId', 'ASC'], ['videoTimestamp', 'ASC']],
    });

    const exportData = {
      user: {
        id: req.user.id,
        name: req.user.name,
        email: req.user.email,
      },
      exportDate: new Date().toISOString(),
      totalNotes: notes.length,
      notes: notes.map((note) => ({
        mission: note.mission?.title,
        subject: note.mission?.subject,
        content: note.content,
        timestamp: note.videoTimestamp,
        emotion: note.emotion,
        tags: note.tags,
        createdAt: note.createdAt,
        screenshotUrl: note.screenshotUrl,
      })),
    };

    res.status(200).json({ success: true, data: exportData });
  } catch (error) {
    next(error);
  }
};

// Export the upload middleware
module.exports.upload = upload;
