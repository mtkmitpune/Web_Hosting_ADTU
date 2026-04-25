const bcrypt = require('bcrypt');
const db = require('../config/db');

// Get list of web coordinators (and optionally other roles)
exports.listUsers = async (req, res) => {
  const { role = 'web_coordinator' } = req.query;

  try {
    const [rows] = await db.query(
      `SELECT u.id,
              u.name,
              u.email,
              u.is_active,
              u.created_at,
              u.updated_at,
              r.name AS role
       FROM users u
       JOIN roles r ON u.role_id = r.id
       WHERE (? IS NULL OR r.name = ?)
       ORDER BY u.created_at DESC`,
      [role || null, role || null]
    );

    res.json({ users: rows });
  } catch (err) {
    console.error('Error listing users:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

// Create a new web coordinator
exports.createUser = async (req, res) => {
  const { name, email, password, role = 'web_coordinator' } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ message: 'Name, email and password are required' });
  }

  try {
    const [roleRows] = await db.query('SELECT id FROM roles WHERE name = ? LIMIT 1', [
      role,
    ]);

    if (!roleRows.length) {
      return res.status(400).json({ message: 'Invalid role' });
    }

    const roleId = roleRows[0].id;
    const passwordHash = await bcrypt.hash(password, 10);

    const [result] = await db.query(
      'INSERT INTO users (name, email, password_hash, role_id) VALUES (?, ?, ?, ?)',
      [name, email, passwordHash, roleId]
    );

    res.status(201).json({
      user: { id: result.insertId, name, email, role, is_active: 1 },
    });
  } catch (err) {
    console.error('Error creating user:', err);
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ message: 'Email already exists' });
    }
    res.status(500).json({ message: 'Server error' });
  }
};

// Update user basic info and active status
exports.updateUser = async (req, res) => {
  const { id } = req.params;
  const { name, email, is_active } = req.body;

  if (!name && !email && typeof is_active === 'undefined') {
    return res.status(400).json({ message: 'Nothing to update' });
  }

  try {
    const fields = [];
    const values = [];

    if (name) {
      fields.push('name = ?');
      values.push(name);
    }

    if (email) {
      fields.push('email = ?');
      values.push(email);
    }

    if (typeof is_active !== 'undefined') {
      fields.push('is_active = ?');
      values.push(is_active ? 1 : 0);
    }

    values.push(id);

    const [result] = await db.query(
      `UPDATE users SET ${fields.join(', ')} WHERE id = ?`,
      values
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({ message: 'User updated' });
  } catch (err) {
    console.error('Error updating user:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

// Change password for a user
exports.changePassword = async (req, res) => {
  const { id } = req.params;
  const { password } = req.body;

  if (!password) {
    return res.status(400).json({ message: 'Password is required' });
  }

  try {
    const passwordHash = await bcrypt.hash(password, 10);

    const [result] = await db.query(
      'UPDATE users SET password_hash = ? WHERE id = ?',
      [passwordHash, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({ message: 'Password updated' });
  } catch (err) {
    console.error('Error changing password:', err);
    res.status(500).json({ message: 'Server error' });
  }
};




















