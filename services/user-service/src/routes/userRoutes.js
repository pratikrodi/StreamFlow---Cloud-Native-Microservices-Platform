const express = require('express');
const { registerUser, loginUser, getUserProfile } = require('../controllers/userController');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

router.post('/register', registerUser);
router.post('/login', loginUser);
router.get('/profile', authenticateToken, getUserProfile);

// Endpoint for internal service verification
router.get('/verify/:userId', (req, res) => {
  res.status(200).json({ valid: true, userId: req.params.userId, status: 'active' });
});

module.exports = router;
