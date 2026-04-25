const db = require('../config/db');
const nodemailer = require('nodemailer');

const getUser = (req) => req.admin || req.user || {};

const validateEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
const validatePhone = (phone) => /^[0-9\s\-+]{7,15}$/.test(phone);
const validateName = (name) => /^[a-zA-Z\s]{2,100}$/.test(name);

const DEPARTMENT_EMAILS = {
  'admissions': 'admissions.manet@mituniversity.edu.in',
  'student section': 'studentsection.manet@mituniversity.edu.in',
  'account section': 'accounts.manet@mituniversity.edu.in',
  'hostel': 'hostel.manet@mituniversity.edu.in',
  'exam section': 'exam.manet@mituniversity.edu.in',
  'placement': 'placements.manet@mituniversity.edu.in',
};

const VALID_INTERESTS = Object.keys(DEPARTMENT_EMAILS);

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: parseInt(process.env.SMTP_PORT) || 587,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
  tls: {
    rejectUnauthorized: false,
  },
});

transporter.verify((err) => {
  if (err) console.error('SMTP connection error:', err.message);
  else console.log('SMTP server ready');
});

// Public - Submit contact form
exports.submitContact = async (req, res) => {
  try {
    const { name, email, phone, interest, message } = req.body;

    if (!name || !email || !phone || !interest || !message) {
      return res.status(400).json({ message: 'All fields are required' });
    }
    if (!validateName(name)) return res.status(400).json({ message: 'Invalid name format' });
    if (!validateEmail(email)) return res.status(400).json({ message: 'Invalid email format' });
    if (!validatePhone(phone)) return res.status(400).json({ message: 'Invalid phone number' });

    const normalizedInterest = interest.toLowerCase();
    if (!VALID_INTERESTS.includes(normalizedInterest)) {
      return res.status(400).json({ message: 'Invalid department selection' });
    }

    const [settings] = await db.execute('SELECT form_enabled FROM contact_us_settings WHERE id = 1');
    if (!settings[0]?.form_enabled) {
      return res.status(400).json({ message: 'Contact form is currently disabled' });
    }

    await db.execute(
      "INSERT INTO contact_us (name, email, phone, interest, message, status, created_at) VALUES (?, ?, ?, ?, ?, 'pending', NOW())",
      [name, email, phone, normalizedInterest, message]
    );

    // Send email to the department
    const deptEmail = DEPARTMENT_EMAILS[normalizedInterest];
    const deptLabel = normalizedInterest.replace(/\b\w/g, c => c.toUpperCase());

    try {
      await transporter.sendMail({
        from: `"MANET Contact Form" <${process.env.SMTP_USER}>`,
        to: `${deptEmail},${process.env.COORDINATOR_EMAIL}`,
        replyTo: email,
        subject: `New Contact Enquiry - ${deptLabel}`,
        html: `
<div style="font-family: Arial, sans-serif; background-color: #f4f6f9; padding: 20px;">
  <div style="max-width: 600px; margin: auto; background: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,0.1);">
    
    <!-- Header -->
    <div style="background-color: #1F2652; color: #ffffff; padding: 15px 20px;">
      <h2 style="margin: 0;">MANET Contact Enquiry</h2>
    </div>

    <!-- Body -->
    <div style="padding: 20px;">
      <p style="margin-bottom: 15px;">You have received a new enquiry:</p>

      <table style="width: 100%; border-collapse: collapse;">
        <tr>
          <td style="padding: 10px; background: #f1f1f1;"><strong>Name</strong></td>
          <td style="padding: 10px;">${name}</td>
        </tr>
        <tr>
          <td style="padding: 10px; background: #f9f9f9;"><strong>Email</strong></td>
          <td style="padding: 10px;">${email}</td>
        </tr>
        <tr>
          <td style="padding: 10px; background: #f1f1f1;"><strong>Phone</strong></td>
          <td style="padding: 10px;">${phone}</td>
        </tr>
        <tr>
          <td style="padding: 10px; background: #f9f9f9;"><strong>Department</strong></td>
          <td style="padding: 10px;">${deptLabel}</td>
        </tr>
        <tr>
          <td style="padding: 10px; background: #f1f1f1;"><strong>Message</strong></td>
          <td style="padding: 10px;">${message}</td>
        </tr>
      </table>
    </div>

    <!-- Footer -->
    <div style="background-color: #f4f6f9; text-align: center; padding: 10px; font-size: 12px; color: #777;">
      © ${new Date().getFullYear()} MANET. All rights reserved.
    </div>

  </div>
</div>
`
      });

      // Send confirmation email to the user
      await transporter.sendMail({
        from: `"MANET" <${process.env.SMTP_USER}>`,
        to: email,
        subject: `We received your enquiry - ${deptLabel}`,
        html: `
<div style="font-family: Arial, sans-serif; background-color: #f4f6f9; padding: 20px;">
  <div style="max-width: 600px; margin: auto; background: #ffffff; border-radius: 8px; overflow: hidden;">
    
    <!-- Header -->
    <div style="background-color: #1F2652; color: #ffffff; padding: 15px 20px;">
      <h2 style="margin: 0;">Thank You for Contacting MANET</h2>
    </div>

    <!-- Body -->
    <div style="padding: 20px; color: #333;">
      <p>Dear <strong>${name}</strong>,</p>

      <p>
        Thank you for reaching out to us regarding the 
        <strong>${deptLabel}</strong> department.
      </p>

      <p>
        Our team has received your enquiry and will get back to you shortly.
      </p>

      <div style="background: #f9f9f9; padding: 15px; border-left: 4px solid #1F2652; margin: 15px 0;">
        <strong>Your Message:</strong><br/>
        ${message}
      </div>

      <p>We appreciate your interest in MANET.</p>

      <p style="margin-top: 20px;">
        Regards,<br/>
        <strong>MANET Team</strong>
      </p>
    </div>

    <!-- Footer -->
    <div style="text-align: center; font-size: 12px; color: #777; padding: 10px;">
      This is an automated email. Please do not reply.
    </div>

  </div>
</div>
`
      });
    } catch (mailErr) {
      console.error('Email send error:', mailErr.message);
    }

    res.json({ message: 'Message sent successfully. We will get back to you soon.' });
  } catch (error) {
    console.error('Submit contact error:', error);
    res.status(500).json({ message: error.message || 'Failed to submit contact form' });
  }
};

// Public - Get form settings
exports.getPublicSettings = async (req, res) => {
  try {
    const [settings] = await db.execute('SELECT form_enabled FROM contact_us_settings WHERE id = 1');
    res.json({ data: { formEnabled: settings[0]?.form_enabled || false } });
  } catch (error) {
    res.status(500).json({ message: 'Failed to load settings' });
  }
};

// Admin - Export contacts CSV
exports.exportCSV = async (req, res) => {
  try {
    const [rows] = await db.query('SELECT name, email, phone, interest, message, status, created_at FROM contact_us ORDER BY created_at DESC');
    const header = 'name,email,phone,department,message,status,date';
    const fmt = (d) => d ? new Date(d).toISOString().slice(0, 10) : '';
    const csv = [header, ...rows.map(r => `"${r.name}","${r.email}","${r.phone}","${r.interest}","${(r.message || '').replace(/"/g, '""')}","${r.status}","${fmt(r.created_at)}"`)].join('\n');
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="contact_us_${Date.now()}.csv"`);
    res.send(csv);
  } catch (err) {
    res.status(500).json({ message: 'Export failed' });
  }
};

// Admin - Get all submissions
exports.getContacts = async (req, res) => {
  try {
    const { status } = req.query;
    let query = 'SELECT * FROM contact_us';
    const params = [];
    if (status && status !== 'all') {
      query += ' WHERE status = ?';
      params.push(status);
    }
    query += ' ORDER BY created_at DESC';
    const [contacts] = await db.execute(query, params);
    res.json({ data: contacts });
  } catch (error) {
    console.error('Get contacts error:', error);
    res.status(500).json({ message: 'Failed to load contacts' });
  }
};

// Admin - Update status
exports.updateStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const user = getUser(req);
    if (!['pending', 'read', 'replied', 'enrolled', 'contacted', 'rejected'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }
    await db.execute(
      'UPDATE contact_us SET status = ?, updated_by = ?, updated_at = NOW() WHERE id = ?',
      [status, user.id || null, id]
    );
    res.json({ message: `Marked as ${status}` });
  } catch (error) {
    console.error('Update status error:', error);
    res.status(500).json({ message: 'Failed to update status' });
  }
};

// Admin - Delete submission
exports.deleteContact = async (req, res) => {
  try {
    const { id } = req.params;
    await db.execute('DELETE FROM contact_us WHERE id = ?', [id]);
    res.json({ message: 'Contact deleted successfully' });
  } catch (error) {
    console.error('Delete contact error:', error);
    res.status(500).json({ message: 'Failed to delete contact' });
  }
};

// Admin - Get settings
exports.getSettings = async (req, res) => {
  try {
    const [settings] = await db.execute('SELECT * FROM contact_us_settings WHERE id = 1');
    res.json({ data: { formEnabled: settings[0]?.form_enabled ?? true } });
  } catch (error) {
    res.status(500).json({ message: 'Failed to load settings' });
  }
};

// Admin - Toggle form status
exports.toggleFormStatus = async (req, res) => {
  try {
    const user = getUser(req);
    const [current] = await db.execute('SELECT form_enabled FROM contact_us_settings WHERE id = 1');
    const newStatus = !current[0]?.form_enabled;
    await db.execute(
      `INSERT INTO contact_us_settings (id, form_enabled, updated_by, updated_at)
       VALUES (1, ?, ?, NOW())
       ON DUPLICATE KEY UPDATE form_enabled = VALUES(form_enabled), updated_by = VALUES(updated_by), updated_at = VALUES(updated_at)`,
      [newStatus, user.id || null]
    );
    res.json({ message: `Form ${newStatus ? 'enabled' : 'disabled'} successfully`, formEnabled: newStatus });
  } catch (error) {
    console.error('Toggle form error:', error);
    res.status(500).json({ message: 'Failed to update form status' });
  }
};
