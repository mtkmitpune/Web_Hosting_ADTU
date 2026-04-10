const db = require('../config/db');
const nodemailer = require('nodemailer');

// Helper function to get user info
const getUser = (req) => {
  return req.admin || req.user || {};
};

// Email configuration
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: process.env.SMTP_PORT || 587,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS
  }
});

// Generate math captcha
const generateCaptcha = () => {
  const num1 = Math.floor(Math.random() * 10) + 1;
  const num2 = Math.floor(Math.random() * 10) + 1;
  const operation = Math.random() > 0.5 ? '+' : '-';
  const question = `${num1} ${operation} ${num2}`;
  const answer = operation === '+' ? num1 + num2 : num1 - num2;
  return { question, answer };
};

// Validation functions
const validateEmail = (email) => {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
};

const validateMobile = (mobile) => {
  const re = /^[6-9]\d{9}$/;
  return re.test(mobile);
};

const validateName = (name) => {
  const re = /^[a-zA-Z\s]{2,50}$/;
  return re.test(name);
};

// Public API - Submit enquiry
exports.submitEnquiry = async (req, res) => {
  try {
    const { name, mobile, email, course, captchaAnswer, captchaQuestion } = req.body;

    // Validation
    if (!name || !mobile || !email || !course || !captchaAnswer) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    if (!validateName(name)) {
      return res.status(400).json({ message: 'Invalid name format' });
    }

    if (!validateEmail(email)) {
      return res.status(400).json({ message: 'Invalid email format' });
    }

    if (!validateMobile(mobile)) {
      return res.status(400).json({ message: 'Invalid mobile number' });
    }

    // Verify captcha
    const [num1, operation, num2] = captchaQuestion.split(' ');
    const correctAnswer = operation === '+' ? parseInt(num1) + parseInt(num2) : parseInt(num1) - parseInt(num2);
    
    if (parseInt(captchaAnswer) !== correctAnswer) {
      return res.status(400).json({ message: 'Invalid security answer' });
    }

    // Check if form is enabled
    const settingsQuery = 'SELECT form_enabled FROM enquiry_settings WHERE id = 1';
    const [settings] = await db.execute(settingsQuery);
    
    if (!settings[0]?.form_enabled) {
      return res.status(400).json({ message: 'Enquiry form is currently disabled' });
    }

    // Check for duplicate enquiry (same email within 24 hours)
    const duplicateQuery = `
      SELECT id FROM enquiries 
      WHERE email = ? AND created_at > DATE_SUB(NOW(), INTERVAL 24 HOUR)
    `;
    const [duplicates] = await db.execute(duplicateQuery, [email]);
    
    if (duplicates.length > 0) {
      return res.status(400).json({ message: 'You have already submitted an enquiry recently' });
    }

    // Insert enquiry
    const insertQuery = `
      INSERT INTO enquiries (name, mobile, email, course, status, created_at)
      VALUES (?, ?, ?, ?, 'pending', NOW())
    `;
    const [result] = await db.execute(insertQuery, [name, mobile, email, course]);

    // Send email notification to admissions
    try {
      await transporter.sendMail({
        from: `"MANET Enquiry Form" <${process.env.SMTP_USER}>`,
        to: 'admissions.manet@mituniversity.edu.in',
        subject: `New Course Enquiry - ${course}`,
        html: `
          <h3>New Course Enquiry Received</h3>
          <table border="1" cellpadding="8" cellspacing="0">
            <tr><td><strong>Name</strong></td><td>${name}</td></tr>
            <tr><td><strong>Mobile</strong></td><td>${mobile}</td></tr>
            <tr><td><strong>Email</strong></td><td>${email}</td></tr>
            <tr><td><strong>Course</strong></td><td>${course}</td></tr>
          </table>
        `,
      });
    } catch (mailErr) {
      console.error('Enquiry email send error:', mailErr.message);
    }

    res.json({ 
      message: 'Enquiry submitted successfully.',
      enquiryId: result.insertId 
    });

  } catch (error) {
    console.error('Submit enquiry error:', error);
    res.status(500).json({ message: 'Failed to submit enquiry' });
  }
};

// Public API - Get active courses
exports.getPublicCourses = async (req, res) => {
  try {
    const query = 'SELECT name FROM enquiry_courses WHERE status = "approved" ORDER BY name';
    const [courses] = await db.execute(query);
    res.json({ data: courses });
  } catch (error) {
    console.error('Get public courses error:', error);
    res.status(500).json({ message: 'Failed to load courses' });
  }
};

// Public API - Get form settings
exports.getPublicSettings = async (req, res) => {
  try {
    const query = 'SELECT form_enabled FROM enquiry_settings WHERE id = 1';
    const [settings] = await db.execute(query);
    
    const captcha = generateCaptcha();
    
    res.json({ 
      data: { 
        formEnabled: settings[0]?.form_enabled || false,
        captcha
      }
    });
  } catch (error) {
    console.error('Get public settings error:', error);
    res.status(500).json({ message: 'Failed to load settings' });
  }
};

// Admin API - Get enquiries
exports.getEnquiries = async (req, res) => {
  try {
    const { status } = req.query;
    let query = 'SELECT * FROM enquiries';
    let params = [];

    if (status && status !== 'all') {
      query += ' WHERE status = ?';
      params.push(status);
    }

    query += ' ORDER BY created_at DESC';
    const [enquiries] = await db.execute(query, params);
    
    res.json({ data: enquiries });
  } catch (error) {
    console.error('Get enquiries error:', error);
    res.status(500).json({ message: 'Failed to load enquiries' });
  }
};

// Admin API - Get courses
exports.getCourses = async (req, res) => {
  try {
    const query = 'SELECT * FROM enquiry_courses ORDER BY name';
    const [courses] = await db.execute(query);
    res.json({ data: courses });
  } catch (error) {
    console.error('Get courses error:', error);
    res.status(500).json({ message: 'Failed to load courses' });
  }
};

// Admin API - Create course
exports.createCourse = async (req, res) => {
  try {
    const { name, status } = req.body;
    const user = getUser(req);

    if (!name) {
      return res.status(400).json({ message: 'Course name is required' });
    }

    const insertQuery = `
      INSERT INTO enquiry_courses (name, status, created_by, created_at)
      VALUES (?, ?, ?, NOW())
    `;
    await db.execute(insertQuery, [name, status || 'pending', user.id || null]);

    res.json({ message: 'Course created successfully' });
  } catch (error) {
    console.error('Create course error:', error);
    res.status(500).json({ message: 'Failed to create course' });
  }
};

// Admin API - Update course
exports.updateCourse = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, status } = req.body;
    const user = getUser(req);

    const updateQuery = `
      UPDATE enquiry_courses 
      SET name = ?, status = ?, updated_by = ?, updated_at = NOW()
      WHERE id = ?
    `;
    await db.execute(updateQuery, [name, status, user.id, id]);

    res.json({ message: 'Course updated successfully' });
  } catch (error) {
    console.error('Update course error:', error);
    res.status(500).json({ message: 'Failed to update course' });
  }
};

// Admin API - Approve course
exports.approveCourse = async (req, res) => {
  try {
    const { id } = req.params;
    const user = getUser(req);

    const updateQuery = `
      UPDATE enquiry_courses 
      SET status = 'approved', updated_by = ?, updated_at = NOW()
      WHERE id = ?
    `;
    await db.execute(updateQuery, [user.id, id]);

    res.json({ message: 'Course approved successfully' });
  } catch (error) {
    console.error('Approve course error:', error);
    res.status(500).json({ message: 'Failed to approve course' });
  }
};

// Admin API - Reject course
exports.rejectCourse = async (req, res) => {
  try {
    const { id } = req.params;
    const user = getUser(req);

    const updateQuery = `
      UPDATE enquiry_courses 
      SET status = 'rejected', updated_by = ?, updated_at = NOW()
      WHERE id = ?
    `;
    await db.execute(updateQuery, [user.id, id]);

    res.json({ message: 'Course rejected successfully' });
  } catch (error) {
    console.error('Reject course error:', error);
    res.status(500).json({ message: 'Failed to reject course' });
  }
};

// Admin API - Contact enquiry
exports.contactEnquiry = async (req, res) => {
  try {
    const { id } = req.params;
    const user = getUser(req);

    const updateQuery = `
      UPDATE enquiries 
      SET status = 'contacted', updated_by = ?, updated_at = NOW()
      WHERE id = ?
    `;
    await db.execute(updateQuery, [user.id, id]);

    res.json({ message: 'Enquiry marked as contacted' });
  } catch (error) {
    console.error('Contact enquiry error:', error);
    res.status(500).json({ message: 'Failed to update enquiry' });
  }
};

// Admin API - Enroll enquiry
exports.enrollEnquiry = async (req, res) => {
  try {
    const { id } = req.params;
    const user = getUser(req);

    const updateQuery = `
      UPDATE enquiries 
      SET status = 'enrolled', updated_by = ?, updated_at = NOW()
      WHERE id = ?
    `;
    await db.execute(updateQuery, [user.id, id]);

    res.json({ message: 'Enquiry marked as enrolled' });
  } catch (error) {
    console.error('Enroll enquiry error:', error);
    res.status(500).json({ message: 'Failed to update enquiry' });
  }
};

// Admin API - Reject enquiry
exports.rejectEnquiry = async (req, res) => {
  try {
    const { id } = req.params;
    const user = getUser(req);

    const updateQuery = `
      UPDATE enquiries 
      SET status = 'rejected', updated_by = ?, updated_at = NOW()
      WHERE id = ?
    `;
    await db.execute(updateQuery, [user.id, id]);

    res.json({ message: 'Enquiry marked as not interested' });
  } catch (error) {
    console.error('Reject enquiry error:', error);
    res.status(500).json({ message: 'Failed to update enquiry' });
  }
};

// Admin API - Send email
exports.sendEmail = async (req, res) => {
  try {
    const { id } = req.params;
    
    const selectQuery = 'SELECT * FROM enquiries WHERE id = ?';
    const [enquiries] = await db.execute(selectQuery, [id]);
    
    if (enquiries.length === 0) {
      return res.status(404).json({ message: 'Enquiry not found' });
    }
    
    res.json({ message: 'Email functionality is currently disabled. Please configure SMTP credentials.' });
  } catch (error) {
    console.error('Send email error:', error);
    res.status(500).json({ message: 'Failed to send email' });
  }
};

// Admin API - Get settings
exports.getSettings = async (req, res) => {
  try {
    const query = 'SELECT * FROM enquiry_settings WHERE id = 1';
    const [settings] = await db.execute(query);
    const setting = settings[0] || { form_enabled: true };
    res.json({ data: { formEnabled: setting.form_enabled } });
  } catch (error) {
    console.error('Get settings error:', error);
    res.status(500).json({ message: 'Failed to load settings' });
  }
};

// Admin API - Toggle form status
exports.toggleFormStatus = async (req, res) => {
  try {
    const user = getUser(req);

    const selectQuery = 'SELECT form_enabled FROM enquiry_settings WHERE id = 1';
    const [current] = await db.execute(selectQuery);
    
    const newStatus = !current[0]?.form_enabled;

    const upsertQuery = `
      INSERT INTO enquiry_settings (id, form_enabled, updated_by, updated_at)
      VALUES (1, ?, ?, NOW())
      ON DUPLICATE KEY UPDATE 
      form_enabled = VALUES(form_enabled),
      updated_by = VALUES(updated_by),
      updated_at = VALUES(updated_at)
    `;
    await db.execute(upsertQuery, [newStatus, user.id]);

    res.json({ 
      message: `Form ${newStatus ? 'enabled' : 'disabled'} successfully`,
      formEnabled: newStatus 
    });
  } catch (error) {
    console.error('Toggle form status error:', error);
    res.status(500).json({ message: 'Failed to update form status' });
  }
};