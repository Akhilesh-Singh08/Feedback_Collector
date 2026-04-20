const express = require("express");
const router = express.Router();
const { loginUser, changePassword } = require("../controllers/authController");

router.post("/login", loginUser);
router.put("/change-password", changePassword);

module.exports = router;