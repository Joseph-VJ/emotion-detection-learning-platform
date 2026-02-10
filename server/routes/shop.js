const express = require('express');
const router = express.Router();
const {
  getItems,
  purchaseItem,
  getInventory,
  equipItem,
  unequipItem,
} = require('../controllers/shopController');
const { protect } = require('../middleware/auth');

// All routes require authentication
router.use(protect);

router.route('/items').get(getItems);
router.route('/purchase/:id').post(purchaseItem);
router.route('/inventory').get(getInventory);
router.route('/equip/:id').put(equipItem);
router.route('/unequip/:id').put(unequipItem);

module.exports = router;
