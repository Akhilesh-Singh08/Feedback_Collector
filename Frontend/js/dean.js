document.addEventListener("DOMContentLoaded", () => {
    const user = App.requireLogin(["DEAN", "ADMIN"]);
    if (!user) return;

    App.setHeaderUser();

    document.getElementById("logoutBtn").addEventListener("click", App.logout);
    document.getElementById("loadSummaryBtn").addEventListener("click", loadSummary);
    document.getElementById("loadQuestionBtn").addEventListener("click", loadQuestionWise);

    loadSummary();

    async function loadSummary() {
        App.clearMessage("deanMessage");

        const termId = document.getElementById("termId").value.trim();
        if (!termId) {
            App.showMessage("deanMessage", "error", "Term ID is required.");
            return;
        }

        try {
            const payload = await App.apiFetch(`/api/dean/summary/${termId}`);
            renderSummary(payload.data || []);
            App.showMessage("deanMessage", "info", "Summary loaded.");
        } catch (error) {
            App.showMessage("deanMessage", "error", error.message);
            renderSummary([]);
        }
    }

    function renderSummary(rows) {
        const tbody = document.getElementById("summaryTableBody");

        if (!rows.length) {
            tbody.innerHTML = '<tr><td colspan="9" class="muted">No summary data found.</td></tr>';
            return;
        }

        tbody.innerHTML = rows
            .map((r) => {
                return `
          <tr>
            <td>${r.offering_id}</td>
            <td>${r.faculty_name}</td>
            <td>${r.subject_name}</td>
            <td>${r.section_name || "-"}</td>
            <td>${r.total_responses}</td>
            <td>${r.average_score}</td>
            <td>${r.min_score}</td>
            <td>${r.max_score}</td>
            <td><button class="btn-secondary" data-offering="${r.offering_id}" type="button">View Questions</button></td>
          </tr>
        `;
            })
            .join("");

        tbody.querySelectorAll("button[data-offering]").forEach((btn) => {
            btn.addEventListener("click", () => {
                const offeringId = btn.getAttribute("data-offering");
                document.getElementById("offeringIdInput").value = offeringId;
                loadQuestionWise();
            });
        });
    }

    async function loadQuestionWise() {
        const offeringId = document.getElementById("offeringIdInput").value.trim();

        if (!offeringId) {
            App.showMessage("deanMessage", "error", "Please enter Offering ID.");
            return;
        }

        try {
            const payload = await App.apiFetch(`/api/dean/question-summary/${offeringId}`);
            renderQuestionRows(payload.data || []);
        } catch (error) {
            App.showMessage("deanMessage", "error", error.message);
            renderQuestionRows([]);
        }
    }

    function renderQuestionRows(rows) {
        const tbody = document.getElementById("questionTableBody");

        if (!rows.length) {
            tbody.innerHTML = '<tr><td colspan="5" class="muted">No question-wise data found.</td></tr>';
            return;
        }

        tbody.innerHTML = rows
            .map((r) => {
                return `
          <tr>
            <td>${r.question_text}</td>
            <td>${r.total_responses}</td>
            <td>${r.average_score}</td>
            <td>${r.min_score}</td>
            <td>${r.max_score}</td>
          </tr>
        `;
            })
            .join("");
    }
});
