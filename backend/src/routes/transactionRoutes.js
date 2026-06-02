const express = require('express');
const router = express.Router();
const transactionController = require('../controllers/transactionController');
const authMiddleware = require('../middleware/auth');

router.get('/', authMiddleware, transactionController.getAllTransactions);
router.get('/:id', authMiddleware, transactionController.getTransactionById);
router.post('/', authMiddleware, transactionController.createTransaction);
router.post('/:transactionId/items', authMiddleware, transactionController.addTransactionItem);
router.delete('/:transactionId/items/:itemId', authMiddleware, transactionController.removeTransactionItem);
router.patch('/:transactionId/complete', authMiddleware, transactionController.completeTransaction);

module.exports = router;
