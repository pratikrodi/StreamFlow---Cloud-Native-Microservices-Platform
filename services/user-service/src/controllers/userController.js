const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const logger = require('../logger');
const { JWT_SECRET } = require('../middleware/auth');

// In-memory fallback store for development/testing when MongoDB is not connected
const memoryUsers = new Map();
let idCounter = 1;

const registerUser = async (req, res) => {
  try {
    const { email, password, name } = req.body;

    if (!email || !password || !name) {
      return res.status(400).json({ error: 'Name, email, and password are required' });
    }

    // Check existing
    const existing = Array.from(memoryUsers.values()).find(u => u.email === email);
    if (existing) {
      return res.status(409).json({ error: 'User with this email already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const userId = `usr_${idCounter++}`;
    const newUser = {
      id: userId,
      name,
      email,
      password: hashedPassword,
      createdAt: new Date().toISOString()
    };

    memoryUsers.set(userId, newUser);

    logger.info('User registered successfully', { userId, email });

    const token = jwt.sign({ id: userId, email, name }, JWT_SECRET, { expiresIn: '24h' });

    res.status(201).json({
      message: 'User registered successfully',
      user: { id: userId, name, email, createdAt: newUser.createdAt },
      token
    });
  } catch (error) {
    logger.error('Error registering user', { error: error.message });
    res.status(500).json({ error: 'Internal server error' });
  }
};

const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const user = Array.from(memoryUsers.values()).find(u => u.email === email);
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const token = jwt.sign({ id: user.id, email: user.email, name: user.name }, JWT_SECRET, { expiresIn: '24h' });

    logger.info('User logged in successfully', { userId: user.id, email });

    res.status(200).json({
      message: 'Login successful',
      user: { id: user.id, name: user.name, email: user.email },
      token
    });
  } catch (error) {
    logger.error('Error logging in user', { error: error.message });
    res.status(500).json({ error: 'Internal server error' });
  }
};

const getUserProfile = async (req, res) => {
  try {
    const user = memoryUsers.get(req.user.id);
    if (!user) {
      // Fallback for token containing valid payload even if server restarted
      return res.status(200).json({
        user: {
          id: req.user.id,
          name: req.user.name || 'StreamFlow User',
          email: req.user.email,
          status: 'active'
        }
      });
    }

    res.status(200).json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        createdAt: user.createdAt
      }
    });
  } catch (error) {
    logger.error('Error fetching user profile', { error: error.message });
    res.status(500).json({ error: 'Internal server error' });
  }
};

module.exports = {
  registerUser,
  loginUser,
  getUserProfile,
  memoryUsers
};
