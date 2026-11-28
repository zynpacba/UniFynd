"use strict";
/* ========================================
   UNIFYND - PROFILE PAGE
======================================== */
/* Update these paths if the Django URL configuration uses different routes. */
const REPORTS_API_URL = "/api/reports/";
function getCookie(name) {
    const prefix = `${name}=`;
    const cookie = document.cookie.split(";").map(part => part.trim()).find(part => part.startsWith(prefix));
    return cookie ? decodeURIComponent(cookie.slice(prefix.length)) : null;
}
function initializeIcons() {
    const lucide = window.lucide;
    lucide?.createIcons();
}
function getListingElements() {
    return Array.from(document.querySelectorAll(".profile-listing"));
}
function showProfileFeedback(message, type) {
    const feedback = document.getElementById("profile-feedback");
    if (!feedback)
        return;
    feedback.textContent = message;
    feedback.className = `profile-feedback ${type}`;
    feedback.hidden = false;
}
function clearProfileFeedback() {
    const feedback = document.getElementById("profile-feedback");
    if (feedback) {
        feedback.hidden = true;
        feedback.textContent = "";
        feedback.className = "profile-feedback";
    }
}
function setListingLoading(isLoading, message = "Loading your listings...") {
    const loading = document.getElementById("listing-loading");
    const list = document.getElementById("listing-list");
    if (loading) {
        const label = loading.querySelector("span:last-child");
        if (label)
            label.textContent = message;
        loading.hidden = !isLoading;
    }
    if (list)
        list.setAttribute("aria-busy", String(isLoading));
}
function updateEmptyStates(selectedVisibleCount) {
    const allListings = getListingElements();
    const noListingsState = document.getElementById("no-listings-state");
    const filteredEmptyState = document.getElementById("listing-empty-state");
    const hasNoListings = allListings.length === 0;
    const visibleCount = selectedVisibleCount ?? allListings.filter(item => !item.hidden).length;
    if (noListingsState)
        noListingsState.hidden = !hasNoListings;
    if (filteredEmptyState)
        filteredEmptyState.hidden = hasNoListings || visibleCount > 0;
}
function initializeListingFilters() {
    const listingTabs = document.querySelectorAll(".listing-tab");
    const statusFilter = document.querySelector(".status-filter");
    const emptyState = document.getElementById("listing-empty-state");
    const resetFiltersButton = document.getElementById("reset-filters");
    let selectedType = "all";
    let selectedStatus = statusFilter?.value || "all";
    function applyFilters() {
        let visibleCount = 0;
        const listings = getListingElements();
        listings.forEach(listing => {
            const itemType = listing.querySelector(".item-type");
            const itemStatus = listing.querySelector(".status-select");
            const matchesType = selectedType === "all" || Boolean(itemType?.classList.contains(selectedType));
            const matchesStatus = selectedStatus === "all" || itemStatus?.value === selectedStatus;
            listing.hidden = !(matchesType && matchesStatus);
            if (!listing.hidden)
                visibleCount++;
        });
        updateEmptyStates(visibleCount);
        if (emptyState)
            emptyState.setAttribute("aria-live", "polite");
    }
    function updateActiveTab() {
        listingTabs.forEach(tab => {
            const active = tab.dataset.filter === selectedType;
            tab.classList.toggle("active", active);
            tab.setAttribute("aria-pressed", String(active));
        });
    }
    listingTabs.forEach(tab => tab.addEventListener("click", () => {
        selectedType = (tab.dataset.filter || "all");
        updateActiveTab();
        applyFilters();
    }));
    statusFilter?.addEventListener("change", () => {
        selectedStatus = statusFilter.value;
        applyFilters();
    });
    resetFiltersButton?.addEventListener("click", () => {
        selectedType = "all";
        selectedStatus = "all";
        if (statusFilter)
            statusFilter.value = "all";
        updateActiveTab();
        applyFilters();
    });
    getListingElements().forEach(listing => {
        const statusSelect = listing.querySelector(".status-select");
        if (!statusSelect)
            return;
        statusSelect.addEventListener("change", async () => {
            const itemId = listing.querySelector(".delete-button")?.dataset.itemId;
            const previousStatus = statusSelect.dataset.previousStatus || (statusSelect.value === "active" ? "returned" : "active");
            if (!itemId) {
                statusSelect.value = previousStatus;
                showProfileFeedback("This listing could not be updated because its ID is missing.", "error");
                return;
            }
            clearProfileFeedback();
            statusSelect.disabled = true;
            setListingLoading(true, "Updating listing status...");
            try {
                const response = await fetch(`${REPORTS_API_URL}${encodeURIComponent(itemId)}/`, {
                    method: "PATCH",
                    credentials: "same-origin",
                    headers: {
                        "Content-Type": "application/json",
                        "X-Requested-With": "XMLHttpRequest",
                        ...(getCookie("csrftoken") ? { "X-CSRFToken": getCookie("csrftoken") } : {})
                    },
                    body: JSON.stringify({ status: statusSelect.value })
                });
                if (!response.ok) {
                    let detail = "Please try again.";
                    try {
                        const data = await response.json();
                        detail = data.detail || data.message || detail;
                    }
                    catch { /* Keep fallback message. */ }
                    throw new Error(detail);
                }
                statusSelect.dataset.previousStatus = statusSelect.value;
                updateStatistics();
                applyFilters();
                showProfileFeedback("Listing status updated successfully.", "success");
            }
            catch (error) {
                statusSelect.value = previousStatus;
                showProfileFeedback(error instanceof Error ? `Could not update listing status. ${error.message}` : "Could not update listing status. Please try again.", "error");
            }
            finally {
                statusSelect.disabled = false;
                setListingLoading(false);
            }
        });
        statusSelect.dataset.previousStatus = statusSelect.value;
    });
    updateActiveTab();
    applyFilters();
}
function updateStatistics() {
    const listings = getListingElements();
    const activeCount = listings.filter(item => item.querySelector(".status-select")?.value === "active").length;
    const returnedCount = listings.filter(item => item.querySelector(".status-select")?.value === "returned").length;
    const totalElement = document.querySelector(".stat-listings + .stat-information strong");
    const activeElement = document.querySelector(".stat-active + .stat-information strong");
    const returnedElement = document.querySelector(".stat-returned + .stat-information strong");
    if (totalElement)
        totalElement.textContent = String(listings.length);
    if (activeElement)
        activeElement.textContent = String(activeCount);
    if (returnedElement)
        returnedElement.textContent = String(returnedCount);
}
function initializeDeleteModal() {
    const modal = document.querySelector("#delete-modal");
    const confirmButton = document.querySelector("#confirm-delete");
    if (!modal || !confirmButton)
        return;
    document.querySelectorAll(".delete-button").forEach(button => {
        button.addEventListener("click", () => {
            const itemId = button.dataset.itemId;
            if (!itemId)
                return;
            confirmButton.dataset.itemId = itemId;
            clearProfileFeedback();
            modal.showModal();
        });
    });
    document.getElementById("cancel-delete")?.addEventListener("click", () => modal.close());
    document.getElementById("close-delete-modal")?.addEventListener("click", () => modal.close());
    confirmButton.addEventListener("click", async () => {
        const itemId = confirmButton.dataset.itemId;
        if (!itemId || confirmButton.disabled)
            return;
        const listing = getListingElements().find(item => item.querySelector(".delete-button")?.dataset.itemId === itemId);
        if (!listing) {
            showProfileFeedback("This listing could not be found. Refresh the page and try again.", "error");
            modal.close();
            return;
        }
        clearProfileFeedback();
        confirmButton.disabled = true;
        confirmButton.innerHTML = '<span class="loading-spinner loading-spinner-small" aria-hidden="true"></span> Deleting...';
        setListingLoading(true, "Deleting listing...");
        try {
            const response = await fetch(`${REPORTS_API_URL}${encodeURIComponent(itemId)}/`, {
                method: "DELETE",
                credentials: "same-origin",
                headers: {
                    "X-Requested-With": "XMLHttpRequest",
                    ...(getCookie("csrftoken") ? { "X-CSRFToken": getCookie("csrftoken") } : {})
                }
            });
            if (!response.ok) {
                let detail = "Please try again.";
                try {
                    const data = await response.json();
                    detail = data.detail || data.message || detail;
                }
                catch { /* Keep fallback message. */ }
                throw new Error(detail);
            }
            listing.remove();
            updateStatistics();
            updateEmptyStates();
            modal.close();
            showProfileFeedback("Listing deleted successfully.", "success");
        }
        catch (error) {
            showProfileFeedback(error instanceof Error ? `Could not delete listing. ${error.message}` : "Could not delete listing. Please try again.", "error");
        }
        finally {
            confirmButton.disabled = false;
            confirmButton.innerHTML = '<i data-lucide="trash-2"></i> Delete Listing';
            initializeIcons();
            setListingLoading(false);
        }
    });
    modal.addEventListener("close", () => { delete confirmButton.dataset.itemId; });
}
function initializeMatchesEmptyState() {
    const matches = document.querySelectorAll("#matches-list .match-item");
    const emptyState = document.getElementById("matches-empty-state");
    if (emptyState)
        emptyState.hidden = matches.length > 0;
}
document.addEventListener("DOMContentLoaded", () => {
    initializeIcons();
    initializeListingFilters();
    updateStatistics();
    initializeDeleteModal();
    initializeMatchesEmptyState();
});
