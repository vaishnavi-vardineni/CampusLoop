const router = require('express').Router();
const c = require('../controllers/claimController');
const { protect } = require('../middleware/auth');
const validateObjectId = require('../middleware/validateObjectId');

router.use(protect);

router.post('/', c.submitClaim);
router.get('/mine', c.myClaims);
router.get('/incoming', c.incomingClaims);
router.patch('/:id/decision', validateObjectId(), c.decideClaim);
router.delete('/:id', validateObjectId(), c.withdrawClaim);

module.exports = router;
