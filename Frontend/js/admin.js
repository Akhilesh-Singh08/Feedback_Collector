document.addEventListener("DOMContentLoaded", () => {
    const user = App.requireLogin(["ADMIN"]);
    if (!user) return;

    App.setHeaderUser();

    document.getElementById("logoutBtn").addEventListener("click", App.logout);

    document.getElementById("resetPasswordForm").addEventListener("submit", async (event) => {
        event.preventDefault();
        App.clearMessage("passwordMessage");

        const targetUserId = Number(document.getElementById("targetUserId").value);
        const newPassword = document.getElementById("newPassword").value;

        try {
            await App.apiFetch("/api/admin/reset-password", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    adminUserId: user.user_id,
                    targetUserId,
                    newPassword
                })
            });

            App.showMessage("passwordMessage", "success", "Password reset successfully.");
            event.target.reset();
        } catch (error) {
            App.showMessage("passwordMessage", "error", error.message);
        }
    });

    document.getElementById("updateEmailForm").addEventListener("submit", async (event) => {
        event.preventDefault();
        App.clearMessage("emailMessage");

        const studentId = Number(document.getElementById("studentId").value);
        const newEmail = document.getElementById("newEmail").value.trim();

        try {
            await App.apiFetch("/api/admin/update-student-email", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    adminUserId: user.user_id,
                    studentId,
                    newEmail
                })
            });

            App.showMessage("emailMessage", "success", "Student email updated successfully.");
            event.target.reset();
        } catch (error) {
            App.showMessage("emailMessage", "error", error.message);
        }
    });
});
