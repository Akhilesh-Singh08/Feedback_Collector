const pool = require("../config/db");

const isValidEmail = (email) => {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email).trim());
};

const resetStudentPassword = async (req, res) => {
  const connection = await pool.getConnection();

  try {
    const { adminUserId, targetUserId, newPassword } = req.body;

    if (!adminUserId || !targetUserId || !newPassword) {
      return res.status(400).json({
        success: false,
        message: "adminUserId, targetUserId and newPassword are required"
      });
    }

    if (String(newPassword).length < 5) {
      return res.status(400).json({
        success: false,
        message: "newPassword must be at least 5 characters"
      });
    }

    await connection.beginTransaction();

    // verify admin
    const [adminRows] = await connection.query(
      `
      SELECT su.user_id, sr.role_name
      FROM system_user su
      JOIN system_role sr ON su.role_id = sr.role_id
      WHERE su.user_id = ?
      `,
      [adminUserId]
    );

    if (adminRows.length === 0 || adminRows[0].role_name !== "ADMIN") {
      await connection.rollback();
      return res.status(403).json({
        success: false,
        message: "Only admin can reset password"
      });
    }

    const [targetRows] = await connection.query(
      `
      SELECT user_id
      FROM system_user
      WHERE user_id = ?
      LIMIT 1
      `,
      [targetUserId]
    );

    if (targetRows.length === 0) {
      await connection.rollback();
      return res.status(404).json({
        success: false,
        message: "Target user not found"
      });
    }

    const [updateResult] = await connection.query(
      `
      UPDATE system_user
      SET password_hash = ?
      WHERE user_id = ?
      `,
      [newPassword, targetUserId]
    );

    if (updateResult.affectedRows === 0) {
      await connection.rollback();
      return res.status(400).json({
        success: false,
        message: "Password update failed"
      });
    }

    await connection.query(
      `
      INSERT INTO password_reset_audit (target_user_id, reset_by_admin_id, reset_timestamp)
      VALUES (?, ?, NOW())
      `,
      [targetUserId, adminUserId]
    );

    await connection.commit();

    res.status(200).json({
      success: true,
      message: "Password reset successfully"
    });
  } catch (error) {
    await connection.rollback();
    console.error("Reset Password Error:", error.message);
    res.status(500).json({
      success: false,
      message: "Error resetting password",
      error: error.message
    });
  } finally {
    connection.release();
  }
};

const updateStudentEmail = async (req, res) => {
  const connection = await pool.getConnection();

  try {
    const { adminUserId, studentId, newEmail } = req.body;

    if (!adminUserId || !studentId || !newEmail) {
      return res.status(400).json({
        success: false,
        message: "adminUserId, studentId and newEmail are required"
      });
    }

    if (!isValidEmail(newEmail)) {
      return res.status(400).json({
        success: false,
        message: "Invalid email format"
      });
    }

    await connection.beginTransaction();

    const [adminRows] = await connection.query(
      `
      SELECT su.user_id, sr.role_name
      FROM system_user su
      JOIN system_role sr ON su.role_id = sr.role_id
      WHERE su.user_id = ?
      `,
      [adminUserId]
    );

    if (adminRows.length === 0 || adminRows[0].role_name !== "ADMIN") {
      await connection.rollback();
      return res.status(403).json({
        success: false,
        message: "Only admin can update student email"
      });
    }

    const [studentRows] = await connection.query(
      `SELECT email FROM student WHERE student_id = ?`,
      [studentId]
    );

    if (studentRows.length === 0) {
      await connection.rollback();
      return res.status(404).json({
        success: false,
        message: "Student not found"
      });
    }

    const oldEmail = studentRows[0].email;

    if (oldEmail === newEmail) {
      await connection.rollback();
      return res.status(400).json({
        success: false,
        message: "New email is the same as current email"
      });
    }

    const [studentUpdateResult] = await connection.query(
      `UPDATE student SET email = ? WHERE student_id = ?`,
      [newEmail, studentId]
    );

    if (studentUpdateResult.affectedRows === 0) {
      await connection.rollback();
      return res.status(400).json({
        success: false,
        message: "Student email update failed"
      });
    }

    await connection.query(
      `UPDATE system_user SET email = ? WHERE linked_student_id = ?`,
      [newEmail, studentId]
    );

    await connection.query(
      `
      INSERT INTO email_update_audit (target_student_id, old_email, new_email, updated_by_admin_id, updated_at)
      VALUES (?, ?, ?, ?, NOW())
      `,
      [studentId, oldEmail, newEmail, adminUserId]
    );

    await connection.commit();

    res.status(200).json({
      success: true,
      message: "Student email updated successfully"
    });
  } catch (error) {
    await connection.rollback();
    console.error("Update Student Email Error:", error.message);
    res.status(500).json({
      success: false,
      message: "Error updating student email",
      error: error.message
    });
  } finally {
    connection.release();
  }
};

module.exports = {
  resetStudentPassword,
  updateStudentEmail
};