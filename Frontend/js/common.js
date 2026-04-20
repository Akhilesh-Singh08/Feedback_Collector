(function () {
    const API_BASE_URL = "http://localhost:5000";
    const SESSION_KEY = "ofcs_session_user";

    function setSession(user) {
        localStorage.setItem(SESSION_KEY, JSON.stringify(user));
    }

    function getSession() {
        const raw = localStorage.getItem(SESSION_KEY);
        if (!raw) return null;

        try {
            return JSON.parse(raw);
        } catch (error) {
            localStorage.removeItem(SESSION_KEY);
            return null;
        }
    }

    function clearSession() {
        localStorage.removeItem(SESSION_KEY);
    }

    function redirectByRole(user) {
        if (!user || !user.role_name) {
            window.location.href = "index.html";
            return;
        }

        if (user.role_name === "STUDENT") {
            window.location.href = "student.html";
            return;
        }

        if (user.role_name === "DEAN") {
            window.location.href = "dean.html";
            return;
        }

        if (user.role_name === "ADMIN") {
            window.location.href = "admin.html";
            return;
        }

        window.location.href = "index.html";
    }

    function requireLogin(allowedRoles) {
        const user = getSession();

        if (!user) {
            window.location.href = "index.html";
            return null;
        }

        if (Array.isArray(allowedRoles) && allowedRoles.length > 0) {
            if (!allowedRoles.includes(user.role_name)) {
                clearSession();
                window.location.href = "index.html";
                return null;
            }
        }

        return user;
    }

    function logout() {
        clearSession();
        window.location.href = "index.html";
    }

    async function apiFetch(path, options) {
        const response = await fetch(`${API_BASE_URL}${path}`, options || {});

        let payload = null;

        try {
            payload = await response.json();
        } catch (error) {
            payload = { success: false, message: "Invalid server response" };
        }

        if (!response.ok || !payload.success) {
            const message = (payload && payload.message) || `Request failed with status ${response.status}`;
            throw new Error(message);
        }

        return payload;
    }

    function setHeaderUser() {
        const slot = document.getElementById("headerUser");
        const user = getSession();

        if (!slot || !user) return;

        slot.textContent = `${user.username} (${user.role_name})`;
    }

    function showMessage(containerId, type, text) {
        const box = document.getElementById(containerId);
        if (!box) return;

        box.className = `message ${type}`;
        box.textContent = text;
        box.style.display = "block";
    }

    function clearMessage(containerId) {
        const box = document.getElementById(containerId);
        if (!box) return;

        box.style.display = "none";
        box.textContent = "";
        box.className = "message";
    }

    function formatDate(input) {
        if (!input) return "-";

        const date = new Date(input);
        if (Number.isNaN(date.getTime())) return "-";

        return `${date.toLocaleDateString()} ${date.toLocaleTimeString()}`;
    }

    window.App = {
        API_BASE_URL,
        setSession,
        getSession,
        clearSession,
        redirectByRole,
        requireLogin,
        logout,
        apiFetch,
        setHeaderUser,
        showMessage,
        clearMessage,
        formatDate
    };
})();
