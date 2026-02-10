const express = require('express');
const router = express.Router();
const {
  getNotes,
  getAllNotes,
  createNote,
  updateNote,
  deleteNote,
  addScreenshot,
  exportNotes,
  upload,
} = require('../controllers/journalController');
const { protect } = require('../middleware/auth');

// All routes require authentication
router.use(protect);

router.route('/notes').get(getAllNotes).post(createNote);
router.route('/notes/:missionId').get(getNotes);
router.route('/notes/:id').put(updateNote).delete(deleteNote);
router.route('/notes/:id/screenshot').post(upload.single('screenshot'), addScreenshot);
router.route('/export').get(exportNotes);

module.exports = router;
