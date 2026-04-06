const express = require("express");
const router = express.Router();
const brochureController = require("../controllers/brochureController");

// Submit brochure form
router.post("/submit-form", brochureController.submitBrochureForm);

module.exports = router;