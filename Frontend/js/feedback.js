document.addEventListener("DOMContentLoaded", () => {
    const user = App.requireLogin(["STUDENT"]);
    if (!user) return;

    App.setHeaderUser();

    const params = new URLSearchParams(window.location.search);
    const offeringId = params.get("offeringId");
    const cycleId = params.get("cycleId") || "1";
    const subjectName = params.get("subject") || "Subject";
    const facultyName = params.get("faculty") || "Faculty";

    const studentId = user.linked_student_id;
    const feedbackForm = document.getElementById("feedbackForm");

    document.getElementById("feedbackMeta").textContent = `Subject: ${subjectName} | Faculty: ${facultyName} | Cycle: ${cycleId}`;

    document.getElementById("backBtn").addEventListener("click", () => {
        window.location.href = "student.html";
    });

    document.getElementById("logoutBtn").addEventListener("click", App.logout);

    if (!offeringId || !studentId) {
        App.showMessage("feedbackMessage", "error", "Missing offering or student information.");
        return;
    }

    loadForm();

    async function loadForm() {
        try {
            const formPayload = await App.apiFetch("/api/feedback/form/active");
            const questionsPayload = await App.apiFetch(`/api/feedback/questions/${formPayload.data.form_id}`);
            renderQuestions(questionsPayload.data || []);
        } catch (error) {
            App.showMessage("feedbackMessage", "error", error.message);
        }
    }

    function renderQuestions(questions) {
        if (!questions.length) {
            feedbackForm.innerHTML = "<p class=\"muted\">No questions found for active form.</p>";
            return;
        }

        const questionHtml = questions
            .map((q, index) => {
                return `
          <div class="question-row">
            <div>
              <strong>Q${index + 1}.</strong> ${q.question_text}
            </div>
            <div>
              <select data-question-id="${q.question_id}" required>
                <option value="">Select Rating</option>
                <option value="1">1</option>
                <option value="2">2</option>
                <option value="3">3</option>
                <option value="4">4</option>
                <option value="5">5</option>
              </select>
            </div>
          </div>
        `;
            })
            .join("");

        feedbackForm.innerHTML = `
      ${questionHtml}
      <div style="margin-top: 14px" class="row">
        <button class="btn-primary" type="submit">Submit Feedback</button>
      </div>
    `;

        feedbackForm.addEventListener("submit", submitFeedback);
    }

    async function submitFeedback(event) {
        event.preventDefault();
        App.clearMessage("feedbackMessage");

        const responseRows = [];
        const selects = Array.from(feedbackForm.querySelectorAll("select[data-question-id]"));

        for (const select of selects) {
            const value = select.value;
            if (!value) {
                App.showMessage("feedbackMessage", "error", "Please rate all questions before submitting.");
                return;
            }

            responseRows.push({
                question_id: Number(select.getAttribute("data-question-id")),
                rating_value: Number(value)
            });
        }

        try {
            await App.apiFetch("/api/feedback/submit", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    feedback_cycle_id: Number(cycleId),
                    student_id: Number(studentId),
                    offering_id: Number(offeringId),
                    responses: responseRows
                })
            });

            App.showMessage("feedbackMessage", "success", "Feedback submitted successfully.");

            const submitBtn = feedbackForm.querySelector("button[type='submit']");
            if (submitBtn) submitBtn.disabled = true;
        } catch (error) {
            App.showMessage("feedbackMessage", "error", error.message);
        }
    }
});
