const pool = require("../config/db");

const loginUser = async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({
        success: false,
        message: "Username and password are required"
      });
    }

    const query = `
      SELECT 
        su.user_id,
        su.username,
        su.password_hash,
        su.email,
        su.role_id,
        sr.role_name,
        su.linked_student_id,
        su.linked_faculty_id,
        su.is_active
      FROM system_user su
      JOIN system_role sr ON su.role_id = sr.role_id
      WHERE su.username = ?
      LIMIT 1
    `;

    const [rows] = await pool.query(query, [username]);

    if (rows.length === 0) {
      return res.status(401).json({
        success: false,
        message: "Invalid username"
      });
    }

    const user = rows[0];

    if (!user.is_active) {
      return res.status(403).json({
        success: false,
        message: "User account is inactive"
      });
    }

    if (user.password_hash !== password) {
      return res.status(401).json({
        success: false,
        message: "Invalid password"
      });
    }

    return res.status(200).json({
      success: true,
      message: "Login successful",
      user: {
        user_id: user.user_id,
        username: user.username,
        email: user.email,
        role_id: user.role_id,
        role_name: user.role_name,
        linked_student_id: user.linked_student_id,
        linked_faculty_id: user.linked_faculty_id
      }
    });
  } catch (error) {
    console.error("Login Error:", error.message);
    res.status(500).json({
      success: false,
      message: "Server error during login",
      error: error.message
    });
  }
};

const changePassword = async (req, res) => {
  try {
    const { userId, currentPassword, newPassword } = req.body;

    if (!userId || !currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: "userId, currentPassword and newPassword are required"
      });
    }

    if (String(newPassword).length < 5) {
      return res.status(400).json({
        success: false,
        message: "New password must be at least 5 characters"
      });
    }

    if (currentPassword === newPassword) {
      return res.status(400).json({
        success: false,
        message: "New password must be different from current password"
      });
    }

    const [userRows] = await pool.query(
      `
      SELECT user_id, password_hash, is_active
      FROM system_user
      WHERE user_id = ?
      LIMIT 1
      `,
      [userId]
    );

    if (userRows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "User not found"
      });
    }

    const user = userRows[0];

    if (!user.is_active) {
      return res.status(403).json({
        success: false,
        message: "User account is inactive"
      });
    }

    if (user.password_hash !== currentPassword) {
      return res.status(401).json({
        success: false,
        message: "Current password is incorrect"
      });
    }

    await pool.query(
      `
      UPDATE system_user
      SET password_hash = ?
      WHERE user_id = ?
      `,
      [newPassword, userId]
    );

    return res.status(200).json({
      success: true,
      message: "Password changed successfully"
    });
  } catch (error) {
    console.error("Change Password Error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Error changing password",
      error: error.message
    });
  }
};

module.exports = { loginUser, changePassword };