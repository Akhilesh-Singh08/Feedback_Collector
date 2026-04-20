document.addEventListener("DOMContentLoaded", () => {
    const user = App.requireLogin(["STUDENT"]);
    if (!user) return;

    App.setHeaderUser();

    document.getElementById("logoutBtn").addEventListener("click", App.logout);
    document.getElementById("refreshBtn").addEventListener("click", loadAll);

    loadAll();

    async function loadAll() {
        App.clearMessage("studentMessage");

        const studentId = user.linked_student_id;
        const cycleId = Number(document.getElementById("feedbackCycleId").value || 1);

        if (!studentId) {
            App.showMessage("studentMessage", "error", "Student ID is not linked with this account.");
            return;
        }

        try {
            const [profilePayload, offeringsPayload, statusPayload] = await Promise.all([
                App.apiFetch(`/api/student/profile/${studentId}`),
                App.apiFetch(`/api/student/assigned-faculty/${studentId}`),
                App.apiFetch(`/api/student/feedback-status/${studentId}/${cycleId}`)
            ]);

            renderProfile(profilePayload.data);
            renderOfferings(offeringsPayload.data, statusPayload.data, cycleId);
            App.showMessage("studentMessage", "info", "Data loaded successfully.");
        } catch (error) {
            App.showMessage("studentMessage", "error", error.message);
        }
    }

    function renderProfile(profile) {
        const box = document.getElementById("studentProfile");
        box.innerHTML = `
      <div><strong>Name:</strong><br />${profile.full_name || "-"}</div>
      <div><strong>Roll:</strong><br />${profile.university_roll_no || "-"}</div>
      <div><strong>Registration:</strong><br />${profile.registration_no || "-"}</div>
      <div><strong>Program:</strong><br />${profile.program_name || "-"}</div>
      <div><strong>Department:</strong><br />${profile.department_name || "-"}</div>
      <div><strong>Section:</strong><br />${profile.section_name || "-"}</div>
    `;
    }

    function renderOfferings(offerings, statuses, cycleId) {
        const tbody = document.getElementById("offeringsTableBody");

        if (!Array.isArray(offerings) || offerings.length === 0) {
            tbody.innerHTML = '<tr><td colspan="5" class="muted">No assigned offerings found.</td></tr>';
            return;
        }

        const statusByOffering = {};
        (statuses || []).forEach((item) => {
            statusByOffering[item.offering_id] = item;
        });

        tbody.innerHTML = offerings
            .map((item) => {
                const status = statusByOffering[item.offering_id];
                const submitted = !!(status && status.is_submitted);
                const badgeClass = submitted ? "done" : "pending";
                const badgeText = submitted ? "Submitted" : "Pending";

                const url = `feedback.html?offeringId=${encodeURIComponent(item.offering_id)}&cycleId=${encodeURIComponent(cycleId)}&subject=${encodeURIComponent(item.subject_name)}&faculty=${encodeURIComponent(item.faculty_name)}`;

                return `
          <tr>
            <td>${item.subject_name}</td>
            <td>${item.faculty_name}</td>
            <td>${item.section_name || "-"}</td>
            <td><span class="badge ${badgeClass}">${badgeText}</span></td>
            <td>
              <button class="btn-primary" ${submitted ? "disabled" : ""} data-url="${url}">
                Give Feedback
              </button>
            </td>
          </tr>
        `;
            })
            .join("");

        tbody.querySelectorAll("button[data-url]").forEach((btn) => {
            btn.addEventListener("click", () => {
                const target = btn.getAttribute("data-url");
                if (target) window.location.href = target;
            });
        });
    }
});
