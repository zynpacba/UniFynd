/* ========================================
   UNIFYND - PROFILE SETTINGS PAGE
======================================== */

/*
 * Connect these URLs to the routes exposed by the Django backend.
 * The page expects JSON responses and session-cookie authentication.
 */
const ACCOUNT_UPDATE_URL = "/api/profile/";
const PASSWORD_UPDATE_URL = "/api/profile/change-password/";

const accountForm = document.querySelector<HTMLFormElement>("#account-form");
const passwordForm = document.querySelector<HTMLFormElement>("#password-form");
const saveAccountButton = document.querySelector<HTMLButtonElement>("#save-account");
const updatePasswordButton = document.querySelector<HTMLButtonElement>("#update-password");
const passwordToggles = document.querySelectorAll<HTMLButtonElement>(".password-toggle");
const settingsNavLinks = document.querySelectorAll<HTMLAnchorElement>(".settings-nav-link");

const accountFields = {
    first_name: document.querySelector<HTMLInputElement>("#first-name"),
    last_name: document.querySelector<HTMLInputElement>("#last-name"),
    email: document.querySelector<HTMLInputElement>("#email"),
    university: document.querySelector<HTMLSelectElement>("#university"),
    campus: document.querySelector<HTMLSelectElement>("#campus")
};

const passwordFields = {
    current_password: document.querySelector<HTMLInputElement>("#current-password"),
    new_password: document.querySelector<HTMLInputElement>("#new-password"),
    confirm_password: document.querySelector<HTMLInputElement>("#confirm-password")
};

type FieldName = keyof typeof accountFields | keyof typeof passwordFields;

function getErrorElement(fieldName: FieldName): HTMLElement | null {
    return document.getElementById(`${fieldName.replace(/_/g, "-")}-error`);
}

function showFieldError(fieldName: FieldName, message: string): void {
    const field = document.querySelector<HTMLElement>(`[name="${fieldName}"]`);
    const error = getErrorElement(fieldName);
    field?.setAttribute("aria-invalid", "true");
    if (error) {
        error.textContent = message;
        error.hidden = false;
    }
}

function clearFieldError(fieldName: FieldName): void {
    const field = document.querySelector<HTMLElement>(`[name="${fieldName}"]`);
    const error = getErrorElement(fieldName);
    field?.removeAttribute("aria-invalid");
    if (error) {
        error.textContent = "";
        error.hidden = true;
    }
}

function clearFormErrors(fieldNames: FieldName[]): void {
    fieldNames.forEach(clearFieldError);
}

function setFormStatus(formName: "account" | "password", message: string, type: "success" | "error"): void {
    const status = document.getElementById(`${formName}-status`);
    if (!status) return;
    status.textContent = message;
    status.className = `form-status ${type}`;
    status.hidden = false;
}

function clearFormStatus(formName: "account" | "password"): void {
    const status = document.getElementById(`${formName}-status`);
    if (!status) return;
    status.textContent = "";
    status.hidden = true;
    status.className = "form-status";
}

function setLoading(button: HTMLButtonElement | null, loading: boolean, defaultText: string): void {
    if (!button) return;
    button.disabled = loading;
    button.setAttribute("aria-busy", String(loading));
    button.innerHTML = loading
        ? '<span class="button-spinner" aria-hidden="true"></span> Saving...'
        : defaultText;
}

function getCsrfToken(): string {
    const cookie = document.cookie.split("; ").find((row) => row.startsWith("csrftoken="));
    return cookie ? decodeURIComponent(cookie.split("=")[1]) : "";
}

async function readApiResponse(response: Response): Promise<Record<string, unknown>> {
    const contentType = response.headers.get("content-type") || "";
    if (contentType.includes("application/json")) {
        return await response.json() as Record<string, unknown>;
    }
    return {};
}

function getApiMessage(data: Record<string, unknown>, fallback: string): string {
    if (typeof data["detail"] === "string") return data["detail"];
    if (typeof data["message"] === "string") return data["message"];
    return fallback;
}

function showApiFieldErrors(data: Record<string, unknown>, fields: FieldName[]): boolean {
    let found = false;
    fields.forEach((fieldName) => {
        const value = data[fieldName];
        if (Array.isArray(value) && typeof value[0] === "string") {
            showFieldError(fieldName, value[0]);
            found = true;
        } else if (typeof value === "string") {
            showFieldError(fieldName, value);
            found = true;
        }
    });
    return found;
}

/* Password visibility */
passwordToggles.forEach((button) => {
    button.addEventListener("click", () => {
        const targetId = button.dataset.target;
        if (!targetId) return;

        const passwordInput = document.getElementById(targetId) as HTMLInputElement | null;
        if (!passwordInput) return;

        const isHidden = passwordInput.type === "password";
        passwordInput.type = isHidden ? "text" : "password";
        button.setAttribute("aria-pressed", String(isHidden));
        button.setAttribute("aria-label", isHidden ? "Hide password" : "Show password");
        button.innerHTML = isHidden ? '<i data-lucide="eye-off"></i>' : '<i data-lucide="eye"></i>';

        const lucideWindow = window as Window & { lucide?: { createIcons: () => void } };
        lucideWindow.lucide?.createIcons();
    });
});

/* Inline validation: account */
function validateAccountForm(): boolean {
    const fields = Object.entries(accountFields) as [keyof typeof accountFields, HTMLInputElement | HTMLSelectElement | null][];
    fields.forEach(([name]) => clearFieldError(name));

    let valid = true;
    const first = accountFields.first_name;
    const last = accountFields.last_name;
    const email = accountFields.email;
    const university = accountFields.university;
    const campus = accountFields.campus;

    if (!first?.value.trim()) {
        showFieldError("first_name", "Please enter your first name.");
        valid = false;
    }
    if (!last?.value.trim()) {
        showFieldError("last_name", "Please enter your last name.");
        valid = false;
    }
    if (!email?.value.trim()) {
        showFieldError("email", "Please enter your email address.");
        valid = false;
    } else if (!email.validity.valid) {
        showFieldError("email", "Please enter a valid email address.");
        valid = false;
    }
    if (!university?.value) {
        showFieldError("university", "Please select your university.");
        valid = false;
    }
    if (!campus?.value) {
        showFieldError("campus", "Please select your campus.");
        valid = false;
    }
    return valid;
}

Object.entries(accountFields).forEach(([name, field]) => {
    field?.addEventListener("input", () => clearFieldError(name as keyof typeof accountFields));
    field?.addEventListener("change", () => clearFieldError(name as keyof typeof accountFields));
});

saveAccountButton?.addEventListener("click", () => accountForm?.requestSubmit());

accountForm?.addEventListener("submit", async (event) => {
    event.preventDefault();
    clearFormStatus("account");
    if (!validateAccountForm()) return;

    clearFormErrors(Object.keys(accountFields) as (keyof typeof accountFields)[]);
    setLoading(saveAccountButton, true, "Save Changes");

    const payload = {
        first_name: accountFields.first_name?.value.trim(),
        last_name: accountFields.last_name?.value.trim(),
        email: accountFields.email?.value.trim(),
        university: accountFields.university?.value,
        campus: accountFields.campus?.value
    };

    try {
        const response = await fetch(ACCOUNT_UPDATE_URL, {
            method: "PATCH",
            credentials: "same-origin",
            headers: {
                "Content-Type": "application/json",
                "X-CSRFToken": getCsrfToken()
            },
            body: JSON.stringify(payload)
        });
        const data = await readApiResponse(response);

        if (!response.ok) {
            const hasFieldErrors = showApiFieldErrors(data, Object.keys(accountFields) as (keyof typeof accountFields)[]);
            setFormStatus("account", hasFieldErrors ? "Please correct the highlighted fields." : getApiMessage(data, "Your information could not be updated. Please try again."), "error");
            return;
        }

        setFormStatus("account", getApiMessage(data, "Your account information has been updated successfully."), "success");
    } catch {
        setFormStatus("account", "Unable to connect to the server. Please check your connection and try again.", "error");
    } finally {
        setLoading(saveAccountButton, false, "Save Changes");
    }
});

/* Inline validation: password */
function validatePasswordForm(): boolean {
    clearFormErrors(Object.keys(passwordFields) as (keyof typeof passwordFields)[]);
    let valid = true;

    if (!passwordFields.current_password?.value) {
        showFieldError("current_password", "Please enter your current password.");
        valid = false;
    }
    if (!passwordFields.new_password?.value) {
        showFieldError("new_password", "Please enter a new password.");
        valid = false;
    } else if (passwordFields.new_password.value.length < 8) {
        showFieldError("new_password", "Your new password must contain at least 8 characters.");
        valid = false;
    }
    if (!passwordFields.confirm_password?.value) {
        showFieldError("confirm_password", "Please confirm your new password.");
        valid = false;
    } else if (passwordFields.new_password?.value !== passwordFields.confirm_password.value) {
        showFieldError("confirm_password", "The new passwords do not match.");
        valid = false;
    }
    return valid;
}

Object.entries(passwordFields).forEach(([name, field]) => {
    field?.addEventListener("input", () => {
        clearFieldError(name as keyof typeof passwordFields);
        clearFormStatus("password");
        if (name === "new_password" || name === "confirm_password") {
            clearFieldError("confirm_password");
        }
    });
});

updatePasswordButton?.addEventListener("click", () => passwordForm?.requestSubmit());

passwordForm?.addEventListener("submit", async (event) => {
    event.preventDefault();
    clearFormStatus("password");
    if (!validatePasswordForm()) return;

    setLoading(updatePasswordButton, true, "Update Password");
    const payload = {
        current_password: passwordFields.current_password?.value,
        new_password: passwordFields.new_password?.value
    };

    try {
        const response = await fetch(PASSWORD_UPDATE_URL, {
            method: "POST",
            credentials: "same-origin",
            headers: {
                "Content-Type": "application/json",
                "X-CSRFToken": getCsrfToken()
            },
            body: JSON.stringify(payload)
        });
        const data = await readApiResponse(response);

        if (!response.ok) {
            const hasFieldErrors = showApiFieldErrors(data, Object.keys(passwordFields) as (keyof typeof passwordFields)[]);
            const fallback = response.status === 400 || response.status === 401
                ? "The current password is incorrect or the new password was rejected."
                : "Your password could not be updated. Please try again.";
            setFormStatus("password", hasFieldErrors ? "Please correct the highlighted fields." : getApiMessage(data, fallback), "error");
            return;
        }

        passwordForm.reset();
        clearFormErrors(Object.keys(passwordFields) as (keyof typeof passwordFields)[]);
        setFormStatus("password", getApiMessage(data, "Your password has been updated successfully."), "success");
    } catch {
        setFormStatus("password", "Unable to connect to the server. Please check your connection and try again.", "error");
    } finally {
        setLoading(updatePasswordButton, false, "Update Password");
    }
});

/* Active sidebar navigation */
function updateActiveNavigation(): void {
    const currentSection = window.location.hash || "#account";
    settingsNavLinks.forEach((link) => {
        const isActive = link.getAttribute("href") === currentSection;
        link.classList.toggle("active", isActive);
        if (isActive) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
    });
}

window.addEventListener("hashchange", updateActiveNavigation);
updateActiveNavigation();

export {};
