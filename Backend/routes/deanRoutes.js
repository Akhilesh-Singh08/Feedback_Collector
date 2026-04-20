const express = require("express");
const router = express.Router();
const {
  getDeanFeedbackSummary,
  getDeanQuestionWiseSummary
} = require("../controllers/deanController");

router.get("/summary/:termId", getDeanFeedbackSummary);
router.get("/question-summary/:offeringId", getDeanQuestionWiseSummary);

module.exports = router;