const db = require('../config/db');

const safeCount = async (query, params = []) => {
  try {
    const [rows] = await db.query(query, params);
    return rows[0]?.count || 0;
  } catch (err) {
    if (err.code === 'ER_NO_SUCH_TABLE') return 0;
    console.error('Count error:', err.message);
    return 0;
  }
};

exports.getDashboardStats = async (req, res) => {
  try {
    const [
      newsTotal, newsPending, newsApproved, newsRejected,
      admissionsTotal, admissionsPending, admissionsApproved, admissionsRejected,
      examTotal, examPending, examApproved, examRejected,
      facultyTotal, facultyPending, facultyApproved, facultyRejected,
      recruitersTotal, recruitersPending, recruitersApproved, recruitersRejected,
      enquiriesTotal, enquiriesPending, enquiriesContacted, enquiriesEnrolled,
    ] = await Promise.all([
      // News (latest_news table)
      safeCount("SELECT COUNT(*) as count FROM latest_news"),
      safeCount("SELECT COUNT(*) as count FROM latest_news WHERE status = 'pending'"),
      safeCount("SELECT COUNT(*) as count FROM latest_news WHERE status = 'published'"),
      safeCount("SELECT COUNT(*) as count FROM latest_news WHERE status = 'rejected'"),

      // Admissions FAQs
      safeCount("SELECT COUNT(*) as count FROM faqs"),
      safeCount("SELECT COUNT(*) as count FROM faqs WHERE status = 'pending'"),
      safeCount("SELECT COUNT(*) as count FROM faqs WHERE status = 'approved'"),
      safeCount("SELECT COUNT(*) as count FROM faqs WHERE status = 'rejected'"),

      // Examinations (exam_notices table)
      safeCount("SELECT COUNT(*) as count FROM exam_notices"),
      safeCount("SELECT COUNT(*) as count FROM exam_notices WHERE status = 'pending'"),
      safeCount("SELECT COUNT(*) as count FROM exam_notices WHERE status = 'published'"),
      safeCount("SELECT COUNT(*) as count FROM exam_notices WHERE status = 'rejected'"),

      // Faculty
      safeCount("SELECT COUNT(*) as count FROM faculty"),
      safeCount("SELECT COUNT(*) as count FROM faculty WHERE status = 'pending'"),
      safeCount("SELECT COUNT(*) as count FROM faculty WHERE status = 'approved'"),
      safeCount("SELECT COUNT(*) as count FROM faculty WHERE status = 'rejected'"),

      // Recruiters (top_recruiters table)
      safeCount("SELECT COUNT(*) as count FROM top_recruiters"),
      safeCount("SELECT COUNT(*) as count FROM top_recruiters WHERE status = 'pending'"),
      safeCount("SELECT COUNT(*) as count FROM top_recruiters WHERE status = 'approved'"),
      safeCount("SELECT COUNT(*) as count FROM top_recruiters WHERE status = 'rejected'"),

      // Enquiries
      safeCount("SELECT COUNT(*) as count FROM enquiries"),
      safeCount("SELECT COUNT(*) as count FROM enquiries WHERE status = 'pending'"),
      safeCount("SELECT COUNT(*) as count FROM enquiries WHERE status = 'contacted'"),
      safeCount("SELECT COUNT(*) as count FROM enquiries WHERE status = 'enrolled'"),
    ]);

    res.json({
      stats: {
        news:        { total: newsTotal,       pending: newsPending,        approved: newsApproved,        rejected: newsRejected },
        admissions:  { total: admissionsTotal, pending: admissionsPending,  approved: admissionsApproved,  rejected: admissionsRejected },
        examinations:{ total: examTotal,       pending: examPending,        approved: examApproved,        rejected: examRejected },
        faculty:     { total: facultyTotal,    pending: facultyPending,     approved: facultyApproved,     rejected: facultyRejected },
        recruiters:  { total: recruitersTotal, pending: recruitersPending,  approved: recruitersApproved,  rejected: recruitersRejected },
        enquiries:   { total: enquiriesTotal,  pending: enquiriesPending,   approved: enquiriesContacted,  rejected: enquiriesEnrolled },
      }
    });
  } catch (err) {
    console.error('Dashboard stats error:', err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};
