const db = require("../config/db");

exports.incrementVisitor = async (req, res) => {
  try {
    const ip = req.headers['x-forwarded-for'] || req.connection.remoteAddress || req.ip;
    
    // Check if visitor already counted today
    const [existing] = await db.query(
      `SELECT id FROM visitor_logs WHERE ip_address = ? AND DATE(visited_at) = CURDATE()`,
      [ip]
    );

    if (existing.length === 0) {
      // New visitor today, increment counter
      await db.query(`INSERT INTO visitor_logs (ip_address) VALUES (?)`, [ip]);
      await db.query(`UPDATE site_visitors SET count = count + 1 WHERE id = 1`);
    }

    // Get current count
    const [result] = await db.query(`SELECT count FROM site_visitors WHERE id = 1`);
    const count = result[0]?.count || 0;

    res.json({ success: true, count });
  } catch (err) {
    console.error("Error tracking visitor:", err);
    res.status(500).json({ success: false, count: 0 });
  }
};

exports.getCount = async (req, res) => {
  try {
    const [result] = await db.query(`SELECT count FROM site_visitors WHERE id = 1`);
    const count = result[0]?.count || 0;
    res.json({ success: true, count });
  } catch (err) {
    console.error("Error getting visitor count:", err);
    res.status(500).json({ success: false, count: 0 });
  }
};
