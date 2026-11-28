/* ================= DOM ELEMENTS ================= */

const menuToggle = document.querySelector<HTMLButtonElement>(".menu-toggle");
const navContent = document.getElementById("nav-content")!;

const reportForm = document.getElementById("report-form") as HTMLFormElement;
const reportTypes = document.querySelectorAll<HTMLInputElement>('input[name="type"]');

const itemName = document.getElementById("item-name") as HTMLInputElement;
const itemCategory = document.getElementById("item-category") as HTMLSelectElement;
const description = document.getElementById("item-description") as HTMLTextAreaElement;
const descriptionCount = document.getElementById("description-count")!;

const itemUniversity = document.getElementById("item-university") as HTMLSelectElement;
const itemCampus = document.getElementById("item-campus") as HTMLSelectElement;
const itemLocation = document.getElementById("item-location") as HTMLSelectElement;
const specificLocation = document.getElementById("specific-location") as HTMLInputElement;

const dateLabel = document.getElementById("date-label")!;
const itemDate = document.getElementById("item-date") as HTMLInputElement;

const submitButton = document.getElementById("submit-report") as HTMLButtonElement;
const submitLabel = document.getElementById("submit-label")!;

const verificationSection = document.getElementById("verification-section") as HTMLFieldSetElement;
const verificationDetails = document.getElementById("verification-details") as HTMLTextAreaElement;

const photoUpload = document.getElementById("photo-upload")!;
const photoInput = document.getElementById("item-photo") as HTMLInputElement;
const photoPreview = document.getElementById("photo-preview")!;
const photoLoading = document.getElementById("photo-loading")!;

const previewImage = document.getElementById("preview-image") as HTMLImageElement;
const photoName = document.getElementById("photo-name")!;
const photoSize = document.getElementById("photo-size")!;

const removePhoto = document.getElementById("remove-photo")!;
const photoError = document.getElementById("photo-error")!;
const formMessage = document.getElementById("form-message")!;


/* ================= MOBILE NAVBAR ================= */

menuToggle?.addEventListener("click", () => {
    const isOpen = navContent.classList.toggle("open");

    menuToggle.setAttribute("aria-expanded", String(isOpen));

    menuToggle.setAttribute(
        "aria-label",
        isOpen ? "Close navigation" : "Open navigation"
    );
});

document.querySelectorAll(".nav-content a").forEach(link => {
    link.addEventListener("click", () => {
        navContent.classList.remove("open");

        menuToggle?.setAttribute("aria-expanded", "false");
        menuToggle?.setAttribute("aria-label", "Open navigation");
    });
});


/* ================= REPORT TYPE ================= */

function getSelectedReportType() {
    const selected = document.querySelector<HTMLInputElement>(
        'input[name="type"]:checked'
    );

    if (selected?.value === "lost" || selected?.value === "found") {
        return selected.value;
    }

    throw new Error("Invalid report type.");
}

function updateReportType() {
    const isFound = getSelectedReportType() === "found";

    dateLabel.textContent = isFound
        ? "Date Found"
        : "Date Lost";

    submitLabel.textContent = isFound
        ? "Report Found Item"
        : "Report Lost Item";

    verificationSection.hidden = !isFound;
    verificationSection.disabled = !isFound;
}

reportTypes.forEach(type => {
    type.addEventListener("change", updateReportType);
});

updateReportType();


/* ================= UNIVERSITY & CAMPUS ================= */

// Add each supported university and its campuses to this map.
const campusesByUniversity: Record<string, { value: string; label: string }[]> = {
    "istanbul-medipol-university": [
        { value: "kavacik-kuzey", label: "Kavacık Kuzey Campus" },
        { value: "kavacik-guney", label: "Kavacık Güney Campus" },
        { value: "halic", label: "Haliç Campus" }
    ]
};

function updateUniversityCampuses() {
    const campuses = campusesByUniversity[itemUniversity.value] ?? [];
    itemCampus.replaceChildren();

    const placeholder = document.createElement("option");
    placeholder.value = "";
    placeholder.disabled = true;
    placeholder.selected = true;
    placeholder.textContent = itemUniversity.value ? "Select a campus" : "Select a university first";
    itemCampus.appendChild(placeholder);

    campuses.forEach(campus => {
        const option = document.createElement("option");
        option.value = campus.value;
        option.textContent = campus.label;
        itemCampus.appendChild(option);
    });

    itemCampus.disabled = campuses.length === 0;
    itemCampus.value = "";
    itemCampus.setCustomValidity("");
}

itemUniversity.addEventListener("change", updateUniversityCampuses);
updateUniversityCampuses();


/* ================= CHARACTER COUNTER ================= */

function updateCharacterCount() {
    const currentLength = description.value.length;
    const maxLength = description.maxLength;

    descriptionCount.textContent = `${currentLength} / ${maxLength}`;

    descriptionCount.classList.toggle(
        "near-limit",
        currentLength >= maxLength * 0.9
    );

    descriptionCount.classList.toggle(
        "at-limit",
        currentLength >= maxLength
    );
}

description.addEventListener("input", updateCharacterCount);

updateCharacterCount();


/* ================= DATE VALIDATION ================= */

function getTodayDate() {
    const today = new Date();

    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

function validateDate() {
    itemDate.max = getTodayDate();

    const isValid = itemDate.value <= itemDate.max;

    itemDate.setCustomValidity(
        isValid ? "" : "Please select today or a past date."
    );

    return isValid;
}

itemDate.addEventListener("input", validateDate);

validateDate();


/* ================= PHOTO SETTINGS ================= */

const allowedPhotoTypes = [
    "image/jpeg",
    "image/png",
    "image/webp"
];

const maxPhotoSize = 5 * 1024 * 1024;

let selectedPhoto: File | null = null;
let previewUrl: string | null = null;


/* ================= PHOTO ERROR MESSAGES ================= */

function showPhotoError(message: string) {
    photoError.textContent = message;
    photoError.hidden = false;
}

function clearPhotoError() {
    photoError.textContent = "";
    photoError.hidden = true;
}


/* ================= PHOTO VALIDATION ================= */

function validatePhoto(file: File) {

    if (!allowedPhotoTypes.includes(file.type)) {
        showPhotoError("Please upload a JPG, PNG or WEBP image.");
        return false;
    }

    if (file.size === 0) {
        showPhotoError("The selected file is empty.");
        return false;
    }

    if (file.size > maxPhotoSize) {
        showPhotoError("The photo must be smaller than or equal to 5 MB.");
        return false;
    }

    clearPhotoError();

    return true;
}


/* ================= FILE SIZE FORMAT ================= */

function formatFileSize(bytes: number) {

    if (bytes < 1024) {
        return `${bytes} B`;
    }

    if (bytes < 1024 * 1024) {
        return `${(bytes / 1024).toFixed(1)} KB`;
    }

    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}


/* ================= PHOTO PREVIEW ================= */

function showPhotoPreview(file: File): Promise<void> {

    return new Promise((resolve, reject) => {

        if (previewUrl) {
            URL.revokeObjectURL(previewUrl);
        }

        photoPreview.hidden = false;
        photoUpload.hidden = true;

        photoLoading.hidden = false;
        previewImage.hidden = true;

        selectedPhoto = null;

        previewUrl = URL.createObjectURL(file);

        previewImage.onload = () => {

            photoLoading.hidden = true;
            previewImage.hidden = false;

            selectedPhoto = file;

            photoName.textContent = file.name;
            photoSize.textContent = formatFileSize(file.size);

            clearPhotoError();

            resolve();
        };

        previewImage.onerror = () => {

            resetPhoto();

            showPhotoError(
                "The photo could not be loaded. Please try another image."
            );

            reject(new Error("Photo preview failed."));
        };

        previewImage.src = previewUrl;
    });
}


/* ================= PHOTO SELECTION ================= */

async function handlePhoto(file: File | undefined) {

    if (!file) {
        return;
    }

    if (!validatePhoto(file)) {
        photoInput.value = "";
        return;
    }

    try {

        await showPhotoPreview(file);

    } catch (error) {

        console.error("Photo loading error:", error);

    }
}

/* ================= DRAG AND DROP ================= */

photoUpload.addEventListener("dragover", event => {
    event.preventDefault();

    photoUpload.classList.add("drag-over");
});

photoUpload.addEventListener("dragleave", event => {
    const relatedTarget = event.relatedTarget;

    if (
        !(relatedTarget instanceof Node) ||
        !photoUpload.contains(relatedTarget)
    ) {
        photoUpload.classList.remove("drag-over");
    }
});

photoUpload.addEventListener("drop", event => {
    event.preventDefault();

    photoUpload.classList.remove("drag-over");

    const files = event.dataTransfer?.files;

    if (!files || files.length === 0) {
        return;
    }

    if (files.length > 1) {
        showPhotoError("Please upload only one photo.");
        return;
    }

    handlePhoto(files[0]);
});


/* ================= REMOVE PHOTO ================= */

function resetPhoto() {

    if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
    }

    selectedPhoto = null;
    previewUrl = null;

    photoInput.value = "";

    previewImage.removeAttribute("src");
    previewImage.hidden = false;

    photoLoading.hidden = true;

    photoName.textContent = "";
    photoSize.textContent = "";

    photoPreview.hidden = true;
    photoUpload.hidden = false;

    clearPhotoError();
}

removePhoto.addEventListener("click", () => {
    resetPhoto();

    photoInput.focus();
});


/* ================= FORM MESSAGES ================= */

function showFormMessage(
    message: string,
    type: "success" | "error" | "info"
) {
    formMessage.textContent = message;

    formMessage.classList.remove("success", "error", "info");
    formMessage.classList.add(type);

    formMessage.hidden = false;
}

function clearFormMessage() {
    formMessage.textContent = "";

    formMessage.classList.remove("success", "error", "info");

    formMessage.hidden = true;
}

/* ================= REQUIRED FIELD MESSAGES ================= */

const requiredFields: {
    element: HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;
    message: string;
}[] = [
    {
        element: itemName,
        message: "Please enter the item name."
    },
    {
        element: itemCategory,
        message: "Please select an item category."
    },
    {
        element: description,
        message: "Please describe the item."
    },
    {
        element: itemUniversity,
        message: "Please select your university."
    },
    {
        element: itemCampus,
        message: "Please select your campus."
    },
    {
        element: itemLocation,
        message: "Please select where the item was lost or found."
    },
    {
        element: itemDate,
        message: "Please select the date."
    }
];

function validateRequiredFields() {

    requiredFields.forEach(field => {

        const value = field.element.value.trim();

        field.element.setCustomValidity(
            value ? "" : field.message
        );

    });

    validateDate();

    return reportForm.reportValidity();
}

requiredFields.forEach(field => {

    field.element.addEventListener("input", () => {
        field.element.setCustomValidity("");
    });

    field.element.addEventListener("change", () => {
        field.element.setCustomValidity("");
    });

});

/* ================= ALLOWED SELECT VALUES ================= */

const allowedCategories = [
    "electronics",
    "documents",
    "accessories",
    "clothing",
    "other"
];

const allowedUniversities = [
    "istanbul-medipol-university"
];

const allowedCampuses = [
    "kavacik-kuzey",
    "kavacik-guney",
    "halic"
];

const allowedLocations = [
    "library",
    "classroom",
    "lecture-hall",
    "cafeteria",
    "dining-area",
    "laboratory",
    "copy-center",
    "conference-hall",
    "store",
    "other"
];


/* ================= SELECT VALIDATION ================= */

function getSelectValue(
    select: HTMLSelectElement,
    allowedValues: string[]
) {
    if (!allowedValues.includes(select.value)) {
        throw new Error(`Invalid value for ${select.name}.`);
    }

    return select.value;
}


/* ================= COLLECT REPORT DATA ================= */

function collectReportData() {

    const type = getSelectedReportType();

    const reportData = {
        type: type,

        title: itemName.value.trim(),

        category: getSelectValue(
            itemCategory,
            allowedCategories
        ),

        description: description.value.trim(),

        university: getSelectValue(
            itemUniversity,
            allowedUniversities
        ),

        campus: getSelectValue(
            itemCampus,
            allowedCampuses
        ),

        location: getSelectValue(
            itemLocation,
            allowedLocations
        ),

        specific_location: specificLocation.value.trim(),

        event_date: itemDate.value,

        photo: selectedPhoto
    };

    if (type === "found") {
        return {
            ...reportData,
            verification_details: verificationDetails.value.trim()
        };
    }

    return reportData;
}


/* ================= FORM DATA CONVERSION ================= */

function createFormData(
    reportData: ReturnType<typeof collectReportData>
) {
    const formData = new FormData();

    formData.append("type", reportData.type);
    formData.append("title", reportData.title);
    formData.append("category", reportData.category);
    formData.append("description", reportData.description);
    formData.append("university", reportData.university);
    formData.append("campus", reportData.campus);
    formData.append("location", reportData.location);
    formData.append("specific_location", reportData.specific_location);
    formData.append("event_date", reportData.event_date);

    if (reportData.photo) {
        formData.append("photo", reportData.photo);
    }

    if (
        reportData.type === "found" &&
        "verification_details" in reportData &&
        reportData.verification_details
    ) {
        formData.append(
            "verification_details",
            reportData.verification_details
        );
    }

    return formData;
}


/* ================= FORM SUBMISSION ================= */

// IMPORTANT: Replace this URL with your actual Django API endpoint.
const REPORT_API_URL = "/api/reports/";

let isSubmitting = false;

reportForm.addEventListener("submit", async event => {

    event.preventDefault();

    if (isSubmitting) {
        return;
    }

    clearFormMessage();

    // Validate required fields.
    if (!validateRequiredFields()) {
        return;
    }

    try {

        const reportData = collectReportData();

        // Check item name and description.
        if (!reportData.title || !reportData.description) {

            showFormMessage(
                "Please complete all required fields.",
                "error"
            );

            return;
        }

        // Validate selected photo.
        if (reportData.photo && !validatePhoto(reportData.photo)) {
            return;
        }

        const formData = createFormData(reportData);

        if (reportData.photo) {
            photoLoading.hidden = false;
            photoLoading.querySelector("span:last-child")!.textContent =
                "Uploading photo...";

            previewImage.hidden = true;
        }

        // Start loading state.
        isSubmitting = true;
        submitButton.disabled = true;

        submitLabel.textContent = "Submitting...";

        submitButton.setAttribute("aria-busy", "true");

        showFormMessage(
            "Your report is being submitted. Please wait...",
            "info"
        );

        // Send report to Django backend.
        const response = await fetch(REPORT_API_URL, {
            method: "POST",
            body: formData
        });

        const result = await response.json().catch(() => ({}));

        if (!response.ok) {

            // Check whether the photo upload failed.
            if (result.photo) {

                showPhotoError(
                    Array.isArray(result.photo)
                        ? result.photo.join(" ")
                        : String(result.photo)
                );

                throw new Error(
                    "The photo could not be uploaded. Please try again."
                );
            }

            throw new Error(
                result.detail ||
                result.message ||
                "Your report could not be created. Please try again."
            );
        }

        // Success notification.
        showFormMessage(
            "Your report has been created successfully!",
            "success"
        );

        // Reset form after successful submission.
        reportForm.reset();
        updateUniversityCampuses();

        resetPhoto();

        updateCharacterCount();
        updateReportType();

        validateDate();

    } catch (error) {

        const message = error instanceof Error
            ? error.message
            : "Something went wrong. Please try again.";

        showFormMessage(message, "error");

        console.error("Report submission error:", error);

    } finally {
        isSubmitting = false;
        submitButton.disabled = false;
        submitButton.removeAttribute("aria-busy");
        updateReportType();

        if (selectedPhoto) {
            photoLoading.hidden = true;
            photoLoading.querySelector("span:last-child")!.textContent = "Loading photo...";
            previewImage.hidden = false;
        }
    }
});