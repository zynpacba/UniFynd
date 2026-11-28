// =========================================
// UNIFYND - BROWSE ITEMS PAGE
// =========================================

// Mobile navbar
const menuToggle = document.querySelector(".menu-toggle");
const navContent = document.querySelector(".nav-content");

if (menuToggle && navContent) {
  menuToggle.addEventListener("click", () => {
    const isOpen = navContent.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    menuToggle.setAttribute(
      "aria-label",
      isOpen ? "Close navigation" : "Open navigation"
    );
  });
}

// Sample listings used to render the Browse Items page.
// University, category and campus filter options are generated from this array.
const items = [
  {
    id: 1,
    title: "Black AirPods",
    description: "Lost my black AirPods near the library entrance.",
    type: "lost",
    category: "electronics",
    university: "istanbul-medipol-university",
    universityLabel: "Istanbul Medipol University",
    campus: "kavacik-kuzey",
    campusLabel: "Kavacık Kuzey Campus",
    location: "library",
    locationLabel: "Library",
    date: "2026-11-22",
    image: null
  },
  {
    id: 2,
    title: "Student ID Card",
    description: "Found a student ID card near the cafeteria.",
    type: "found",
    category: "documents",
    university: "istanbul-medipol-university",
    universityLabel: "Istanbul Medipol University",
    campus: "kavacik-guney",
    campusLabel: "Kavacık Güney Campus",
    location: "cafeteria",
    locationLabel: "Student Cafeteria",
    date: "2026-11-21",
    image: null
  },
  {
    id: 3,
    title: "Blue Backpack",
    description: "A blue backpack was left in the study area.",
    type: "found",
    category: "accessories",
    university: "istanbul-medipol-university",
    universityLabel: "Istanbul Medipol University",
    campus: "halic",
    campusLabel: "Haliç Campus",
    location: "library",
    locationLabel: "Library",
    date: "2026-11-20",
    image: null
  },
  {
    id: 4,
    title: "Silver Necklace",
    description: "Lost a silver necklace in the classroom.",
    type: "lost",
    category: "accessories",
    university: "istanbul-medipol-university",
    universityLabel: "Istanbul Medipol University",
    campus: "kavacik-guney",
    campusLabel: "Kavacık Güney Campus",
    location: "classroom",
    locationLabel: "Classroom",
    date: "2026-11-18",
    image: null
  },
  {
    id: 5,
    title: "Black Hoodie",
    description: "Found a black hoodie in the library.",
    type: "found",
    category: "clothing",
    university: "istanbul-medipol-university",
    universityLabel: "Istanbul Medipol University",
    campus: "halic",
    campusLabel: "Haliç Campus",
    location: "library",
    locationLabel: "Library",
    date: "2026-11-16",
    image: null
  },
  {
    id: 6,
    title: "USB Flash Drive",
    description: "Lost a small USB drive in the study area.",
    type: "lost",
    category: "electronics",
    university: "istanbul-medipol-university",
    universityLabel: "Istanbul Medipol University",
    campus: "kavacik-kuzey",
    campusLabel: "Kavacık Kuzey Campus",
    location: "lecture-hall",
    locationLabel: "Lecture Halls",
    date: "2026-11-14",
    image: null
  }
];

const categoryLabels = {
  electronics: "Electronics",
  documents: "Documents",
  accessories: "Accessories",
  clothing: "Clothing",
  other: "Other"
};

// Elements
const searchForm = document.getElementById("browse-search-form");
const searchInput = document.getElementById("browse-search-input");
const typeFilter = document.getElementById("filter-type");
const universityFilter = document.getElementById("filter-university");
const categoryFilter = document.getElementById("filter-category");
const campusFilter = document.getElementById("filter-campus");
const locationFilter = document.getElementById("filter-location");
const dateFilter = document.getElementById("filter-date");
const sortFilter = document.getElementById("sort-items");
const itemsGrid = document.getElementById("items-grid");
const resultsCount = document.getElementById("results-count");
const emptyState = document.getElementById("empty-state");
const pagination = document.getElementById("pagination");
const clearFiltersButton = document.getElementById("clear-filters");
const emptyClearButton = document.getElementById("empty-clear-btn");

let currentPage = 1;
const itemsPerPage = 6;

// Read search query from the URL (for example, from the navbar search).
const urlParams = new URLSearchParams(window.location.search);
searchInput.value = urlParams.get("q") || "";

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

function formatDate(dateString) {
  return new Date(`${dateString}T00:00:00`).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric"
  });
}

function getUniqueOptions(property, labelProperty) {
  const uniqueValues = new Map();

  items.forEach((item) => {
    if (item[property]) {
      uniqueValues.set(item[property], item[labelProperty] || item[property]);
    }
  });

  return [...uniqueValues.entries()].sort((a, b) =>
    a[1].localeCompare(b[1])
  );
}

function populateSelect(selectElement, defaultLabel, options) {
  selectElement.innerHTML = `<option value="all">${defaultLabel}</option>`;

  options.forEach(([value, label]) => {
    const option = document.createElement("option");
    option.value = value;
    option.textContent = label;
    selectElement.appendChild(option);
  });
}

function populateFilters() {
  const universities = getUniqueOptions("university", "universityLabel");
  const categories = getUniqueOptions("category", "category").map(
    ([value]) => [value, categoryLabels[value] || value]
  );
  const campuses = getUniqueOptions("campus", "campusLabel");

  populateSelect(universityFilter, "All Universities", universities);
  populateSelect(categoryFilter, "All Categories", categories);
  populateSelect(campusFilter, "All Campuses", campuses);
}

function createItemCard(item) {
  const safeTitle = escapeHTML(item.title);
  const imageContent = item.image
    ? `<img src="${escapeHTML(item.image)}" alt="${safeTitle}" loading="lazy">`
    : `<div class="item-image-placeholder" aria-hidden="true"><span>⌕</span></div>`;

  const typeLabel = item.type === "lost" ? "Lost" : "Found";

  return `
    <article class="item-card">
      <div class="item-image">
        ${imageContent}
        <span class="item-type item-type-${escapeHTML(item.type)}">${typeLabel}</span>
      </div>
      <div class="item-card-content">
        <span class="item-category">${escapeHTML(categoryLabels[item.category] || item.category)}</span>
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
            <span>${formatDate(item.date)}</span>
          </span>
        </div>
        <a href="item_detail.html?id=${encodeURIComponent(item.id)}" class="item-details-btn">
          View Details <span aria-hidden="true">↗</span>
        </a>
      </div>
    </article>
  `;
}

function getFilteredItems() {
  const query = searchInput.value.trim().toLocaleLowerCase();
  const type = typeFilter.value;
  const university = universityFilter.value;
  const category = categoryFilter.value;
  const campus = campusFilter.value;
  const location = locationFilter.value;
  const days = dateFilter.value;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return items.filter((item) => {
    const searchableText = `${item.title} ${item.description}`.toLocaleLowerCase();
    const matchesSearch = searchableText.includes(query);
    const matchesType = type === "all" || item.type === type;
    const matchesUniversity = university === "all" || item.university === university;
    const matchesCategory = category === "all" || item.category === category;
    const matchesCampus = campus === "all" || item.campus === campus;
    const matchesLocation = location === "all" || item.location === location;

    let matchesDate = true;
    if (days !== "all") {
      const itemDate = new Date(`${item.date}T00:00:00`);
      const difference = (today - itemDate) / (1000 * 60 * 60 * 24);
      matchesDate = difference >= 0 && difference <= Number(days);
    }

    return matchesSearch && matchesType && matchesUniversity &&
      matchesCategory && matchesCampus && matchesLocation && matchesDate;
  });
}

function sortItems(filteredItems) {
  return [...filteredItems].sort((a, b) => {
    if (sortFilter.value === "oldest") return a.date.localeCompare(b.date);
    if (sortFilter.value === "az") return a.title.localeCompare(b.title);
    return b.date.localeCompare(a.date);
  });
}

function renderPagination(totalPages) {
  pagination.innerHTML = "";
  pagination.hidden = totalPages <= 1;
  if (totalPages <= 1) return;

  for (let page = 1; page <= totalPages; page += 1) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = page;
    button.className = page === currentPage ? "page-btn active" : "page-btn";

    if (page === currentPage) button.setAttribute("aria-current", "page");

    button.addEventListener("click", () => {
      currentPage = page;
      renderItems();
    });
    pagination.appendChild(button);
  }
}

function renderItems() {
  const filteredItems = sortItems(getFilteredItems());
  const totalPages = Math.ceil(filteredItems.length / itemsPerPage);
  currentPage = Math.max(1, Math.min(currentPage, totalPages || 1));

  const startIndex = (currentPage - 1) * itemsPerPage;
  const visibleItems = filteredItems.slice(startIndex, startIndex + itemsPerPage);

  itemsGrid.innerHTML = visibleItems.map(createItemCard).join("");
  resultsCount.textContent = `Showing ${visibleItems.length} of ${filteredItems.length} items`;
  emptyState.hidden = filteredItems.length !== 0;
  itemsGrid.hidden = filteredItems.length === 0;
  renderPagination(totalPages);
}

function updateResults() {
  currentPage = 1;
  renderItems();
}

function clearFilters() {
  searchInput.value = "";
  typeFilter.value = "all";
  universityFilter.value = "all";
  categoryFilter.value = "all";
  campusFilter.value = "all";
  locationFilter.value = "all";
  dateFilter.value = "all";
  sortFilter.value = "newest";

  const url = new URL(window.location.href);
  url.searchParams.delete("q");
  window.history.replaceState({}, "", url);
  updateResults();
}

searchForm.addEventListener("submit", (event) => {
  event.preventDefault();
  updateResults();
});

[typeFilter, universityFilter, categoryFilter, campusFilter, locationFilter, dateFilter]
  .forEach((filter) => filter.addEventListener("change", updateResults));

sortFilter.addEventListener("change", updateResults);
clearFiltersButton.addEventListener("click", clearFilters);
emptyClearButton.addEventListener("click", clearFilters);

// Build dropdown options from the JavaScript item data, then render the cards.
populateFilters();
renderItems();
