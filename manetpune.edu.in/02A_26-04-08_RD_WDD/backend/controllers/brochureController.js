const db = require('../config/db');
const axios = require('axios');

const validateEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
const validateMobile = (mobile) => /^[6-9]\d{9}$/.test(mobile);
const validateName = (name) => /^[a-zA-Z\s]{2,100}$/.test(name?.trim());

const RECAPTCHA_SECRET = process.env.RECAPTCHA_SECRET_KEY || '6Lcq_oksAAAAAOYewtjmEhwqdUUKNSUrd5Q6Rq_P';

exports.submitBrochureForm = async (req, res) => {
  const { name, email, mobile, recaptchaToken } = req.body;

  if (!name || !email || !mobile) {
    return res.status(400).json({ success: false, message: 'All fields are required' });
  }
  if (!validateName(name)) {
    return res.status(400).json({ success: false, message: 'Invalid name format' });
  }
  if (!validateEmail(email)) {
    return res.status(400).json({ success: false, message: 'Invalid email address' });
  }
  if (!validateMobile(mobile)) {
    return res.status(400).json({ success: false, message: 'Invalid mobile number. Must be 10 digits starting with 6-9' });
  }
  if (!recaptchaToken) {
    return res.status(400).json({ success: false, message: 'Please complete the reCAPTCHA verification' });
  }

  // Verify reCAPTCHA
  try {
    const verifyRes = await axios.post(
      `https://www.google.com/recaptcha/api/siteverify?secret=${RECAPTCHA_SECRET}&response=${recaptchaToken}`
    );
    if (!verifyRes.data.success) {
      return res.status(400).json({ success: false, message: 'reCAPTCHA verification failed. Please try again.' });
    }
  } catch (err) {
    console.error('reCAPTCHA verify error:', err.message);
    return res.status(500).json({ success: false, message: 'reCAPTCHA verification error. Please try again.' });
  }

  try {
    await db.query(
      'INSERT INTO brochure_downloads (name, email, mobile, created_at) VALUES (?, ?, ?, NOW())',
      [name.trim(), email.trim(), mobile.trim()]
    );
    res.json({ success: true, message: 'Thank you! Your brochure is ready to view.' });
  } catch (err) {
    console.error('Brochure DB error:', err.message);
    res.status(500).json({ success: false, message: 'Server error. Please try again.' });
  }
};

// Admin - Get all brochure downloads
exports.getBrochureDownloads = async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM brochure_downloads ORDER BY created_at DESC');
    res.json({ success: true, data: rows });
  } catch (err) {
    console.error('Brochure fetch error:', err.message);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// Admin - Delete a brochure download entry
exports.deleteBrochureDownload = async (req, res) => {
  try {
    const { id } = req.params;
    await db.query('DELETE FROM brochure_downloads WHERE id = ?', [id]);
    res.json({ success: true, message: 'Entry deleted successfully' });
  } catch (err) {
    console.error('Brochure delete error:', err.message);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};
