const db = require('../config/db');

// List login logs with optional filters
exports.listLoginLogs = async (req, res) => {
  const { status, email, date_from, date_to } = req.query;

  try {
    const conditions = [];
    const values = [];

    if (status) {
      conditions.push('ll.status = ?');
      values.push(status);
    }

    if (email) {
      conditions.push(
        '(u.email LIKE ? OR ll.email_attempt LIKE ?)'
      );
      values.push(`%${email}%`, `%${email}%`);
    }

    if (date_from) {
      conditions.push('ll.login_at >= ?');
      values.push(date_from);
    }

    if (date_to) {
      conditions.push('ll.login_at <= ?');
      values.push(date_to);
    }

    const whereClause = conditions.length
      ? `WHERE ${conditions.join(' AND ')}`
      : '';

    const [rows] = await db.query(
      `SELECT ll.id,
              ll.login_at,
              ll.logout_at,
              ll.ip_address,
              ll.user_agent,
              ll.status,
              ll.message,
              u.id AS user_id,
              u.email AS user_email,
              r.name AS role
       FROM login_logs ll
       LEFT JOIN users u ON ll.user_id = u.id
       LEFT JOIN roles r ON u.role_id = r.id
       ${whereClause}
       ORDER BY ll.login_at DESC
       LIMIT 500`,
      values
    );

    res.json({ logs: rows });
  } catch (err) {
    console.error('Error listing login logs:', err);
    res.status(500).json({ message: 'Server error' });
  }
};



