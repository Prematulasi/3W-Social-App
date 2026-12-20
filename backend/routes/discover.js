const router = require('express').Router();
const c = require('../controllers/discoverController');

router.get('/posts', c.posts);
router.get('/users', c.users);

module.exports = router;
