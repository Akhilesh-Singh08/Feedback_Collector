const express = require("express");
const router = express.Router();
const {
  resetStudentPassword,
  updateStudentEmail
} = require("../controllers/adminController");

router.put("/reset-password", resetStudentPassword);
router.put("/update-student-email", updateStudentEmail);

module.exports = router;