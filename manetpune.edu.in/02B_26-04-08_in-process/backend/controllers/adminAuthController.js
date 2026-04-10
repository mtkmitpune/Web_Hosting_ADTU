const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const db = require('../config/db');

const JWT_SECRET = process.env.JWT_SECRET || 'secret';
const JWT_EXPIRES_IN = '1d';

exports.login = async (req, res) => {
  const { email, password } = req.body;
  const ip =
    req.headers['x-forwarded-for'] ||
    req.connection.remoteAddress ||
    req.ip ||
    'UNKNOWN';
  const userAgent = req.headers['user-agent'] || '';

  try {
    const [rows] = await db.query(
      'SELECT u.*, r.name AS role_name FROM users u JOIN roles r ON u.role_id = r.id WHERE u.email = ? LIMIT 1',
      [email]
    );

    if (!rows.length) {
      await db.query(
        'INSERT INTO login_logs (email_attempt, ip_address, user_agent, status, message) VALUES (?, ?, ?, ?, ?)',
        [email, ip, userAgent, 'FAILED', 'User not found']
      );
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const user = rows[0];

    if (!user.is_active) {
      await db.query(
        'INSERT INTO login_logs (user_id, ip_address, user_agent, status, message) VALUES (?, ?, ?, ?, ?)',
        [user.id, ip, userAgent, 'FAILED', 'User inactive']
      );
      return res.status(403).json({ message: 'Account inactive' });
    }

    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      await db.query(
        'INSERT INTO login_logs (user_id, ip_address, user_agent, status, message) VALUES (?, ?, ?, ?, ?)',
        [user.id, ip, userAgent, 'FAILED', 'Wrong password']
      );
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const token = jwt.sign(
      { id: user.id, role: user.role_name },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN }
    );

    await db.query(
      'INSERT INTO login_logs (user_id, ip_address, user_agent, status, message) VALUES (?, ?, ?, ?, ?)',
      [user.id, ip, userAgent, 'SUCCESS', 'Login successful']
    );

    return res.json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role_name,
      },
    });
  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json({ message: 'Server error' });
  }
};

exports.me = async (req, res) => {
  res.json({ user: req.user });
};

exports.logout = async (req, res) => {
  res.json({ message: 'Logged out' });
};




















