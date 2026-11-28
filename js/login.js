
// ==================== LOGIN FORM ====================

const loginForm = document.querySelector("#login-form");
const loginButton = document.querySelector(".auth-submit");

const AUTH_KEY = "unifynd_is_authenticated";


// ==================== FORM SUBMISSION ====================

if (loginForm) {
    loginForm.addEventListener("submit", function (event) {
        event.preventDefault();

        // Check form validity.
        if (!loginForm.checkValidity()) {
            loginForm.reportValidity();
            return;
        }

        // Get form values.
        const email = document.querySelector("#email").value.trim();
        const password = document.querySelector("#password").value;

        // Basic frontend validation.
        if (!email || !password) {
            return;
        }

        // Show loading state.
        loginButton.disabled = true;
        loginButton.textContent = "Logging in...";
        loginButton.setAttribute("aria-busy", "true");

        // FRONTEND DEMO LOGIN
        // No real email/password verification is performed.
        localStorage.setItem(AUTH_KEY, "true");

        // Read the requested destination.
        const params = new URLSearchParams(window.location.search);
        const requestedPage = params.get("redirect");

        // Only allow the report page as a redirect destination.
        const redirectPage =
            requestedPage === "/pages/report_item.html"
                ? requestedPage
                : "/pages/landing_page.html";

        // Redirect after demo login.
        window.location.href = redirectPage;
    });
}
