const router = require('express').Router();
const c = require('../controllers/itemController');
const { protect } = require('../middleware/auth');
const validateObjectId = require('../middleware/validateObjectId');

router.use(protect);

router.get('/', c.listItems);
router.post('/', c.createItem);
router.get('/mine', c.myItems); // must be declared before '/:id'
router.get('/:id', validateObjectId(), c.getItem);
router.put('/:id', validateObjectId(), c.updateItem);
router.delete('/:id', validateObjectId(), c.deleteItem);
router.patch('/:id/status', validateObjectId(), c.updateItemStatus);

module.exports = router;
