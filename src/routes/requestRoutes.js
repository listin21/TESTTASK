const express = require('express');
const router = express.Router();
const requestController = require('../controllers/requestController');

router.post('/', requestController.create);
router.get('/', requestController.getAll);
router.get('/:id', requestController.getById);
router.patch('/:id/status', requestController.updateStatus);

module.exports = router;
