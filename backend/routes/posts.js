const router = require('express').Router();
const c = require('../controllers/postController');
const { protect } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.get('/', c.list);
router.post('/', protect, upload, c.create);
router.get('/:id', c.getOne);
router.put('/:id/like', protect, c.toggleLike);
router.post('/:id/comment', protect, c.comment);
router.delete('/:id', protect, c.remove);

module.exports = router;
