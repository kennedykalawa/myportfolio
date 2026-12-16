document.addEventListener("DOMContentLoaded", () => {
    if (window.lucide) {
        window.lucide.createIcons();
    }

    initMobileMenu();
    initProjectFilters();
});

function initMobileMenu() {
    const toggle = document.querySelector(".menu-toggle");
    const nav = document.querySelector(".nav-tags");
    if (!toggle || !nav) return;

    toggle.addEventListener("click", () => {
        const isOpen = nav.classList.toggle("open");
        toggle.setAttribute("aria-expanded", String(isOpen));
    });

    document.addEventListener("click", (event) => {
        if (!nav.classList.contains("open")) return;
        if (!nav.contains(event.target) && !toggle.contains(event.target)) {
            nav.classList.remove("open");
            toggle.setAttribute("aria-expanded", "false");
        }
    });
}

function initProjectFilters() {
    const filterButtons = document.querySelectorAll(".filter-btn");
    const cards = document.querySelectorAll(".project-card");
    const searchInput = document.getElementById("project-search");
    const countLabel = document.getElementById("projects-count");
    const emptyState = document.getElementById("projects-empty");
    if (!cards.length) return;

    let activeCategory = "all";

    function applyFilters() {
        const query = searchInput ? searchInput.value.trim().toLowerCase() : "";
        let visibleCount = 0;

        cards.forEach((card) => {
            const category = card.dataset.category || "";
            const text = card.textContent.toLowerCase();
            const matchesCategory = activeCategory === "all" || category === activeCategory;
            const matchesQuery = !query || text.includes(query);
            const show = matchesCategory && matchesQuery;

            card.classList.toggle("hidden", !show);
            if (show) visibleCount += 1;
        });

        if (countLabel) {
            countLabel.textContent = `Showing ${visibleCount} of ${cards.length} projects`;
        }
        if (emptyState) {
            emptyState.classList.toggle("visible", visibleCount === 0);
        }
    }

    filterButtons.forEach((btn) => {
        btn.addEventListener("click", () => {
            filterButtons.forEach((item) => item.classList.remove("active"));
            btn.classList.add("active");
            activeCategory = btn.dataset.filter || "all";
            applyFilters();
        });
    });

    if (searchInput) {
        searchInput.addEventListener("input", applyFilters);
    }

    applyFilters();
}
