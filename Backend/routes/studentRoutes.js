const express = require("express");
const router = express.Router();
const {
  getStudentProfile,
  getAssignedFacultyForStudent,
  getFeedbackStatusForStudent
} = require("../controllers/studentController");

router.get("/profile/:studentId", getStudentProfile);
router.get("/assigned-faculty/:studentId", getAssignedFacultyForStudent);
router.get("/feedback-status/:studentId/:feedbackCycleId", getFeedbackStatusForStudent);

module.exports = router;
