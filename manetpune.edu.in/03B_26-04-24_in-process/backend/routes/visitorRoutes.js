const express = require("express");
const router = express.Router();
const visitorController = require("../controllers/visitorController");

router.post("/track", visitorController.incrementVisitor);
router.get("/count", visitorController.getCount);

module.exports = router;
