document.addEventListener("DOMContentLoaded", () => {
    const existing = App.getSession();
    if (existing) {
        App.redirectByRole(existing);
        return;
    }

    const form = document.getElementById("loginForm");
    const fillDemo = document.getElementById("fillDemo");

    fillDemo.addEventListener("click", () => {
        document.getElementById("username").value = "admin_aiml";
        document.getElementById("password").value = "admin123";
    });

    form.addEventListener("submit", async (event) => {
        event.preventDefault();
        App.clearMessage("loginMessage");

        const username = document.getElementById("username").value.trim();
        const password = document.getElementById("password").value;

        try {
            const payload = await App.apiFetch("/api/auth/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ username, password })
            });

            App.setSession(payload.user);
            App.showMessage("loginMessage", "success", "Login successful. Redirecting...");
            setTimeout(() => App.redirectByRole(payload.user), 500);
        } catch (error) {
            App.showMessage("loginMessage", "error", error.message);
        }
    });
});
