const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const adminAuthRoutes = require('./routes/adminAuthRoutes');
const usersRoutes = require('./routes/usersRoutes');
const loginLogsRoutes = require('./routes/loginLogsRoutes');
const facultyRoutes = require('./routes/facultyRoutes');
// const academicCalendarRoutes = require('./routes/academicCalendarRoutes');
const statsRoutes = require('./routes/statsRoutes');
const examNoticesRoutes = require('./routes/examNoticesRoutes');
const latestNewsRoutes = require('./routes/latestNewsRoutes');
const placedStudentsRoutes = require('./routes/placedStudentsRoutes');
const alumniSpeakRoutes = require('./routes/alumniSpeakRoutes');
const topRecruitersRoutes = require('./routes/topRecruitersRoutes');
const manetBlogsRoutes = require('./routes/manetBlogsRoutes');
const galleryRoutes = require('./routes/galleryRoutes');
const faqRoutes = require('./routes/faqRoutes');
const enquiryRoutes = require('./routes/enquiryRoutes');
const contactUsRoutes = require('./routes/contactUsRoutes');
const visitorRoutes = require('./routes/visitorRoutes');

// brochure
const brochureRoute = require("./routes/brochureRoute");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

// Admin auth routes
app.use('/api/admin/auth', adminAuthRoutes);
app.use('/api/admin/users', usersRoutes);
app.use('/api/admin/login-logs', loginLogsRoutes);
app.use('/api/admin/faculty', facultyRoutes);
// app.use('/api/admin/academic-calendar', academicCalendarRoutes);
app.use('/api/admin/stats', statsRoutes);
app.use('/api/admin/exam-notices', examNoticesRoutes);
app.use('/api/admin/latest-news', latestNewsRoutes);
app.use('/api/admin/manet-blogs', manetBlogsRoutes);
app.use('/api/admin/gallery',galleryRoutes);
app.use('/api/admin/faqs', faqRoutes);
app.use('/api/admin/enquiries', enquiryRoutes);
app.use('/api/enquiries', enquiryRoutes);
app.use('/api/admin/contact-us', contactUsRoutes);
app.use('/api/contact-us', contactUsRoutes);

app.use('/api/admin/placed-students', placedStudentsRoutes);
app.use('/api/admin/alumni-speak', alumniSpeakRoutes);
app.use('/api/admin/top-recruiters', topRecruitersRoutes);
app.use('/api/visitors', visitorRoutes);
// Serve uploaded files
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// brochure
app.use("/api", brochureRoute);

// 404 handler for API routes (must come after all API routes)
app.use('/api/*', (req, res, next) => {
  // Only handle if it's an API route that wasn't matched
  if (req.path.startsWith('/api/')) {
    return res.status(404).json({ 
      message: 'API endpoint not found',
      path: req.path,
      method: req.method,
      url: req.url
    });
  }
  next();
});

// Serve client build in production (optional, if using same server)
if (process.env.NODE_ENV === 'production') {
  const clientBuildPath = path.join(__dirname, '..', 'client', 'build');
  app.use(express.static(clientBuildPath));
  app.get('*', (req, res) => {
    res.sendFile(path.join(clientBuildPath, 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log('Registered routes:');
  console.log('  - /api/admin/auth');
  console.log('  - /api/admin/users');
  console.log('  - /api/admin/login-logs');
  console.log('  - /api/admin/faculty');
  console.log('  - /api/admin/exam-notices');
  console.log('  - /api/admin/latest-news');
  console.log('  - /api/admin/placed-students');
  console.log('  - /api/admin/alumni-speak');
  console.log('  - /api/admin/gallery');
  console.log('  - /api/admin/faqs');
  console.log('  - /api/admin/enquiries');
  console.log('  - /api/enquiries');
});


