const router = require('express').Router();
const c = require('../controllers/userController');
const { protect, optionalAuth } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.put('/profile', protect, upload, c.updateProfile);
router.get('/:id', optionalAuth, c.getUser);

module.exports = router;
