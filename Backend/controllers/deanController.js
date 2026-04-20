const pool = require("../config/db");

const getDeanFeedbackSummary = async (req, res) => {
  try {
    const { termId } = req.params;

    const query = `
      SELECT 
        f.faculty_id,
        f.full_name AS faculty_name,
        sub.subject_id,
        sub.subject_code,
        sub.subject_name,
        cs.section_name,
        so.offering_id,
        COUNT(fr.rating_value) AS total_responses,
        ROUND(AVG(fr.rating_value), 2) AS average_score,
        MIN(fr.rating_value) AS min_score,
        MAX(fr.rating_value) AS max_score
      FROM feedback_response fr
      JOIN feedback_submission fs
        ON fr.submission_id = fs.submission_id
      JOIN subject_offering so
        ON fs.offering_id = so.offering_id
      JOIN faculty f
        ON so.faculty_id = f.faculty_id
      JOIN subject sub
        ON so.subject_id = sub.subject_id
      JOIN class_section cs
        ON so.class_section_id = cs.class_section_id
      WHERE so.term_id = ?
      GROUP BY
        f.faculty_id,
        f.full_name,
        sub.subject_id,
        sub.subject_code,
        sub.subject_name,
        cs.section_name,
        so.offering_id
      ORDER BY average_score DESC, faculty_name ASC
    `;

    const [rows] = await pool.query(query, [termId]);

    res.status(200).json({
      success: true,
      count: rows.length,
      data: rows
    });
  } catch (error) {
    console.error("Dean Feedback Summary Error:", error.message);
    res.status(500).json({
      success: false,
      message: "Error fetching dean feedback summary",
      error: error.message
    });
  }
};

const getDeanQuestionWiseSummary = async (req, res) => {
  try {
    const { offeringId } = req.params;

    const query = `
      SELECT 
        q.question_id,
        q.question_text,
        COUNT(fr.rating_value) AS total_responses,
        ROUND(AVG(fr.rating_value), 2) AS average_score,
        MIN(fr.rating_value) AS min_score,
        MAX(fr.rating_value) AS max_score
      FROM feedback_response fr
      JOIN question q
        ON fr.question_id = q.question_id
      JOIN feedback_submission fs
        ON fr.submission_id = fs.submission_id
      WHERE fs.offering_id = ?
      GROUP BY q.question_id, q.question_text
      ORDER BY q.question_id
    `;

    const [rows] = await pool.query(query, [offeringId]);

    res.status(200).json({
      success: true,
      count: rows.length,
      data: rows
    });
  } catch (error) {
    console.error("Dean Question Wise Summary Error:", error.message);
    res.status(500).json({
      success: false,
      message: "Error fetching question-wise summary",
      error: error.message
    });
  }
};

module.exports = {
  getDeanFeedbackSummary,
  getDeanQuestionWiseSummary
};