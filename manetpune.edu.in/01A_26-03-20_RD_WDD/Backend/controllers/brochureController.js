const db = require("../config/db");
const axios = require("axios");

exports.submitBrochureForm = async (req, res) => {
  const { name, email, mobile, captchaToken } = req.body;

  if (!captchaToken) {
    return res.status(400).json({
      success: false,
      message: "Captcha token missing",
    });
  }

  try {
    const secretKey = "6Lcq_oksAAAAAOYewtjmEhwqdUUKNSUrd5Q6Rq_P";

    const verifyURL = `https://www.google.com/recaptcha/api/siteverify?secret=${secretKey}&response=${captchaToken}`;

    const response = await axios.post(verifyURL);

    if (!response.data.success) {
      return res.status(400).json({
        success: false,
        message: "Captcha verification failed",
      });
    }

    // If captcha success → insert form
    const sql =
      "INSERT INTO brochure_downloads (name, email, mobile) VALUES (?, ?, ?)";

    db.query(sql, [name, email, mobile], (err, result) => {
      if (err) {
        console.error("Database error:", err);
        return res.status(500).json({
          success: false,
          message: "Database error",
        });
      }

      res.status(200).json({
        success: true,
        message: "Form submitted successfully",
      });
    });

  } catch (error) {
    console.error("Captcha verification error:", error);

    res.status(500).json({
      success: false,
      message: "Captcha verification error",
    });
  }
};