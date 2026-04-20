const pool = require("../config/db");

const getActiveFeedbackForm = async (req, res) => {
  try {
    const query = `
      SELECT form_id, form_name, is_active
      FROM feedback_form
      WHERE is_active = TRUE
      LIMIT 1
    `;

    const [rows] = await pool.query(query);

    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "No active feedback form found"
      });
    }

    res.status(200).json({
      success: true,
      data: rows[0]
    });
  } catch (error) {
    console.error("Get Active Feedback Form Error:", error.message);
    res.status(500).json({
      success: false,
      message: "Error fetching active feedback form",
      error: error.message
    });
  }
};

const getQuestionsByFormId = async (req, res) => {
  try {
    const { formId } = req.params;

    const query = `
      SELECT question_id, form_id, question_text, display_order
      FROM question
      WHERE form_id = ?
      ORDER BY display_order
    `;

    const [rows] = await pool.query(query, [formId]);

    res.status(200).json({
      success: true,
      count: rows.length,
      data: rows
    });
  } catch (error) {
    console.error("Get Questions Error:", error.message);
    res.status(500).json({
      success: false,
      message: "Error fetching questions",
      error: error.message
    });
  }
};

const submitFeedback = async (req, res) => {
  const connection = await pool.getConnection();

  try {
    const { feedback_cycle_id, student_id, offering_id, responses } = req.body;

    if (!feedback_cycle_id || !student_id || !offering_id || !responses || !Array.isArray(responses) || responses.length === 0) {
      return res.status(400).json({
        success: false,
        message: "feedback_cycle_id, student_id, offering_id and responses are required"
      });
    }

    const questionIds = [];

    for (const item of responses) {
      const { question_id, rating_value } = item;
      const numericRating = Number(rating_value);

      if (!question_id || rating_value === undefined || rating_value === null) {
        return res.status(400).json({
          success: false,
          message: "Each response must contain question_id and rating_value"
        });
      }

      if (!Number.isFinite(numericRating) || numericRating < 1 || numericRating > 5) {
        return res.status(400).json({
          success: false,
          message: "rating_value must be a number between 1 and 5"
        });
      }

      questionIds.push(question_id);
    }

    const uniqueQuestionIds = [...new Set(questionIds)];

    if (uniqueQuestionIds.length !== questionIds.length) {
      return res.status(400).json({
        success: false,
        message: "Duplicate question_id found in responses"
      });
    }

    await connection.beginTransaction();

    const placeholders = uniqueQuestionIds.map(() => "?").join(",");
    const [questionRows] = await connection.query(
      `
      SELECT question_id
      FROM question
      WHERE question_id IN (${placeholders})
      `,
      uniqueQuestionIds
    );

    if (questionRows.length !== uniqueQuestionIds.length) {
      await connection.rollback();
      return res.status(400).json({
        success: false,
        message: "One or more question_id values are invalid"
      });
    }

    // 1. Check if feedback cycle is open
    const [cycleRows] = await connection.query(
      `
      SELECT feedback_cycle_id, status
      FROM feedback_cycle
      WHERE feedback_cycle_id = ?
      `,
      [feedback_cycle_id]
    );

    if (cycleRows.length === 0) {
      await connection.rollback();
      return res.status(404).json({
        success: false,
        message: "Feedback cycle not found"
      });
    }

    const cycle = cycleRows[0];

    if (cycle.status !== "OPEN") {
      await connection.rollback();
      return res.status(400).json({
        success: false,
        message: "Feedback cycle is not open"
      });
    }

    // 2. Check if student is eligible for this offering
    const [eligibilityRows] = await connection.query(
      `
      SELECT so.offering_id
      FROM student_enrollment se
      JOIN subject_offering so
        ON se.class_section_id = so.class_section_id
       AND se.term_id = so.term_id
      WHERE se.student_id = ?
        AND so.offering_id = ?
      `,
      [student_id, offering_id]
    );

    if (eligibilityRows.length === 0) {
      await connection.rollback();
      return res.status(403).json({
        success: false,
        message: "Student is not eligible to give feedback for this offering"
      });
    }

    // 3. Prevent duplicate submission
    const [existingRows] = await connection.query(
      `
      SELECT submission_id
      FROM feedback_submission
      WHERE feedback_cycle_id = ?
        AND student_id = ?
        AND offering_id = ?
      `,
      [feedback_cycle_id, student_id, offering_id]
    );

    if (existingRows.length > 0) {
      await connection.rollback();
      return res.status(409).json({
        success: false,
        message: "Feedback already submitted for this teacher/subject in this cycle"
      });
    }

    // 4. Insert submission header
    const [submissionResult] = await connection.query(
      `
      INSERT INTO feedback_submission (feedback_cycle_id, student_id, offering_id, submitted_at)
      VALUES (?, ?, ?, NOW())
      `,
      [feedback_cycle_id, student_id, offering_id]
    );

    const submissionId = submissionResult.insertId;

    // 5. Insert responses
    for (const item of responses) {
      const { question_id, rating_value } = item;
      const numericRating = Number(rating_value);

      await connection.query(
        `
        INSERT INTO feedback_response (submission_id, question_id, rating_value)
        VALUES (?, ?, ?)
        `,
        [submissionId, question_id, numericRating]
      );
    }

    await connection.commit();

    return res.status(201).json({
      success: true,
      message: "Feedback submitted successfully",
      submission_id: submissionId
    });
  } catch (error) {
    await connection.rollback();
    console.error("Submit Feedback Error:", error.message);
    return res.status(500).json({
      success: false,
      message: "Error submitting feedback",
      error: error.message
    });
  } finally {
    connection.release();
  }
};

module.exports = {
  getActiveFeedbackForm,
  getQuestionsByFormId,
  submitFeedback
};