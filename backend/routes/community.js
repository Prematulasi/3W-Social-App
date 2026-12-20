const router = require('express').Router();
const c = require('../controllers/communityController');

router.get('/', c.overview);
router.get('/most-liked', c.mostLiked);
router.get('/most-commented', c.mostCommented);

module.exports = router;
