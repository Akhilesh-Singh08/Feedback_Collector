const pool = require("../config/db");

const getStudentProfile = async (req, res) => {
  try {
    const { studentId } = req.params;

    const query = `
      SELECT 
        s.student_id,
        s.university_roll_no,
        s.registration_no,
        s.full_name,
        s.gender,
        s.dob,
        s.email,
        s.admission_year,
        cs.class_section_id,
        cs.batch_year,
        cs.semester_no,
        cs.section_name,
        p.program_name,
        d.department_name
      FROM student s
      JOIN class_section cs ON s.class_section_id = cs.class_section_id
      JOIN program p ON cs.program_id = p.program_id
      JOIN department d ON p.department_id = d.department_id
      WHERE s.student_id = ?
    `;

    const [rows] = await pool.query(query, [studentId]);

    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Student not found"
      });
    }

    res.status(200).json({
      success: true,
      data: rows[0]
    });
  } catch (error) {
    console.error("Student Profile Error:", error.message);
    res.status(500).json({
      success: false,
      message: "Error fetching student profile",
      error: error.message
    });
  }
};

const getAssignedFacultyForStudent = async (req, res) => {
  try {
    const { studentId } = req.params;

    const query = `
      SELECT 
        so.offering_id,
        sub.subject_id,
        sub.subject_code,
        sub.subject_name,
        sub.subject_type,
        f.faculty_id,
        f.full_name AS faculty_name,
        f.email AS faculty_email,
        so.workload_type,
        at.term_id,
        at.academic_year,
        at.term_name,
        cs.section_name,
        cs.semester_no
      FROM student s
      JOIN student_enrollment se 
        ON s.student_id = se.student_id
      JOIN class_section cs 
        ON se.class_section_id = cs.class_section_id
      JOIN subject_offering so 
        ON so.class_section_id = se.class_section_id
       AND so.term_id = se.term_id
      JOIN subject sub 
        ON so.subject_id = sub.subject_id
      JOIN faculty f 
        ON so.faculty_id = f.faculty_id
      JOIN academic_term at 
        ON so.term_id = at.term_id
      WHERE s.student_id = ?
      ORDER BY sub.subject_name, f.full_name
    `;

    const [rows] = await pool.query(query, [studentId]);

    res.status(200).json({
      success: true,
      count: rows.length,
      data: rows
    });
  } catch (error) {
    console.error("Assigned Faculty Error:", error.message);
    res.status(500).json({
      success: false,
      message: "Error fetching assigned faculty",
      error: error.message
    });
  }
};

const getFeedbackStatusForStudent = async (req, res) => {
  try {
    const { studentId, feedbackCycleId } = req.params;

    if (!studentId || !feedbackCycleId) {
      return res.status(400).json({
        success: false,
        message: "studentId and feedbackCycleId are required"
      });
    }

    const query = `
      SELECT
        so.offering_id,
        sub.subject_name,
        f.full_name AS faculty_name,
        CASE
          WHEN fs.submission_id IS NULL THEN FALSE
          ELSE TRUE
        END AS is_submitted,
        fs.submitted_at
      FROM student_enrollment se
      JOIN subject_offering so
        ON se.class_section_id = so.class_section_id
       AND se.term_id = so.term_id
      JOIN feedback_cycle fc
        ON fc.feedback_cycle_id = ?
       AND fc.term_id = so.term_id
      JOIN subject sub
        ON so.subject_id = sub.subject_id
      JOIN faculty f
        ON so.faculty_id = f.faculty_id
      LEFT JOIN feedback_submission fs
        ON fs.offering_id = so.offering_id
       AND fs.student_id = se.student_id
       AND fs.feedback_cycle_id = fc.feedback_cycle_id
      WHERE se.student_id = ?
      ORDER BY sub.subject_name, f.full_name
    `;

    const [rows] = await pool.query(query, [feedbackCycleId, studentId]);

    res.status(200).json({
      success: true,
      count: rows.length,
      data: rows
    });
  } catch (error) {
    console.error("Feedback Status Error:", error.message);
    res.status(500).json({
      success: false,
      message: "Error fetching feedback status",
      error: error.message
    });
  }
};

module.exports = {
  getStudentProfile,
  getAssignedFacultyForStudent,
  getFeedbackStatusForStudent
};