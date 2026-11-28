
// ==================== AUTHENTICATION STATE ====================

const AUTH_KEY = "unifynd_is_authenticated";

function isUserLoggedIn() {
    return localStorage.getItem(AUTH_KEY) === "true";
}


// ==================== I FOUND SOMETHING BUTTON ====================

const foundSomethingButton = document.querySelector("#found-something-button");

if (foundSomethingButton) {
    foundSomethingButton.addEventListener("click", (event) => {
        event.preventDefault();

        if (isUserLoggedIn()) {
            // Logged-in users can go directly to the report page.
            window.location.href = "/pages/report_item.html";
        } else {
            // Guests must log in before reporting a found item.
            const redirectUrl = encodeURIComponent("/pages/report_item.html");

            window.location.href = `/pages/login.html?redirect=${redirectUrl}`;
        }
    });
}


// ==================== MOBILE NAVIGATION ====================

const navToggle = document.querySelector("#nav-toggle");
const navContent = document.querySelector(".nav-content");

if (navToggle && navContent) {
    navToggle.addEventListener("change", () => {
        const isOpen = navToggle.checked;

        navContent.classList.toggle("open", isOpen);
        navToggle.setAttribute("aria-expanded", String(isOpen));
    });
}


// ==================== RECENT ITEMS ====================

// Frontend sample data for the landing page.
// The object fields are aligned with the Browse Items listing structure.
// Replace this array with the database response when the backend is connected.

const recentItems = [
    {
        id: 1,
        title: "Wireless Headphones",
        description: "A pair of wireless headphones was reported near the central library.",
        type: "lost",
        category: "electronics",
        universityLabel: "Istanbul Medipol University",
        campusLabel: "Kavacık Kuzey Campus",
        locationLabel: "Central Library",
        date: "2026-11-22",
        image: null
    },
    {
        id: 2,
        title: "Silver Keychain",
        description: "A silver keychain was found near the engineering building.",
        type: "found",
        category: "accessories",
        universityLabel: "Istanbul Medipol University",
        campusLabel: "Kavacık Güney Campus",
        locationLabel: "Engineering Building",
        date: "2026-11-21",
        image: null
    },
    {
        id: 3,
        title: "Blue Backpack",
        description: "A blue backpack was left in the student center study area.",
        type: "lost",
        category: "accessories",
        universityLabel: "Istanbul Medipol University",
        campusLabel: "Haliç Campus",
        locationLabel: "Student Center",
        date: "2026-11-20",
        image: null
    }
];

const recentItemsGrid = document.querySelector("#recent-items-grid");

const categoryLabels = {
    electronics: "Electronics",
    documents: "Documents",
    accessories: "Accessories",
    clothing: "Clothing",
    other: "Other"
};

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, (character) => {
        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        };

        return entities[character];
    });
}

function formatItemDate(dateString) {
    const date = new Date(`${dateString}T00:00:00`);

    if (Number.isNaN(date.getTime())) {
        return "";
    }

    return date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric"
    });
}

function createRecentItemCard(item) {
    const safeTitle = escapeHTML(item.title);
    const itemType = item.type === "lost" ? "lost" : "found";
    const typeLabel = itemType === "lost" ? "Lost" : "Found";

    const imageContent = item.image
        ? `<img src="${escapeHTML(item.image)}" alt="${safeTitle}" loading="lazy">`
        : `<div class="item-image-placeholder" aria-hidden="true"><span>⌕</span></div>`;

    const categoryLabel = categoryLabels[item.category] || item.category || "Other";
    const detailUrl = `/pages/item_detail.html?id=${encodeURIComponent(item.id)}`;

    return `
        <article class="item-card">
            <div class="item-image">
                ${imageContent}
                <span class="item-type item-type-${itemType}">${typeLabel}</span>
            </div>

            <div class="item-card-content">
                <span class="item-category">${escapeHTML(categoryLabel)}</span>
                <h3>${safeTitle}</h3>
                <p class="item-description">${escapeHTML(item.description)}</p>

                <div class="item-meta">
                    <span class="item-meta-row">
                        <span class="meta-icon" aria-hidden="true">🏛️</span>
                        <span>${escapeHTML(item.universityLabel)}</span>
                    </span>
                    <span class="item-meta-row">
                        <span class="meta-icon" aria-hidden="true">📍</span>
                        <span>${escapeHTML(item.campusLabel)} · ${escapeHTML(item.locationLabel)}</span>
                    </span>
                    <span class="item-meta-row">
                        <span class="meta-icon" aria-hidden="true">📅</span>
                        <span>${formatItemDate(item.date)}</span>
                    </span>
                </div>

                <a href="${detailUrl}" class="item-details-btn">
                    View Details <span aria-hidden="true">↗</span>
                </a>
            </div>
        </article>
    `;
}

function renderRecentItems() {
    if (!recentItemsGrid) return;

    recentItemsGrid.innerHTML = recentItems
        .slice(0, 3)
        .map(createRecentItemCard)
        .join("");
}

renderRecentItems();


// ==================== FOOTER YEAR ====================

const year = document.querySelector("#year");

if (year) {
    year.textContent = new Date().getFullYear();
}
