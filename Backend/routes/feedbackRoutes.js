const express = require("express");
const router = express.Router();
const {
  getActiveFeedbackForm,
  getQuestionsByFormId,
  submitFeedback
} = require("../controllers/feedbackController");

router.get("/form/active", getActiveFeedbackForm);
router.get("/questions/:formId", getQuestionsByFormId);
router.post("/submit", submitFeedback);

module.exports = router;