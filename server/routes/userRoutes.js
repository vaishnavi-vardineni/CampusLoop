const router = require('express').Router();
const { getProfile, updateProfile } = require('../controllers/userController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.get('/me', getProfile);
router.put('/me', updateProfile);

module.exports = router;
