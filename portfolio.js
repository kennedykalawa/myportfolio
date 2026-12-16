document.addEventListener("DOMContentLoaded", () => {
    if (window.lucide) {
        window.lucide.createIcons();
    }

    initMobileMenu();
    initProjectFilters();
    initScrollReveal();
    initBackToTop();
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

function initScrollReveal() {
    const targets = document.querySelectorAll(".project-card, .skill-card, .info-card");
    if (!targets.length || !("IntersectionObserver" in window)) return;

    const observer = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add("visible");
                    observer.unobserve(entry.target);
                }
            });
        },
        { threshold: 0.1 }
    );

    targets.forEach((el) => {
        el.classList.add("reveal");
        observer.observe(el);
    });
}

function initBackToTop() {
    const btn = document.getElementById("back-to-top");
    if (!btn) return;

    window.addEventListener("scroll", () => {
        btn.classList.toggle("visible", window.scrollY > 320);
    });

    btn.addEventListener("click", () => {
        window.scrollTo({ top: 0, behavior: "smooth" });
    });
}
