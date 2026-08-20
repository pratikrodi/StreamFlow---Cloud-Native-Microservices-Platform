const express = require('express');
const {
  createOrder,
  getOrderById,
  getOrdersByUserId,
  updateOrderStatus
} = require('../controllers/orderController');

const router = express.Router();

router.post('/', createOrder);
router.get('/:id', getOrderById);
router.get('/user/:userId', getOrdersByUserId);
router.patch('/:id/status', updateOrderStatus);

module.exports = router;
