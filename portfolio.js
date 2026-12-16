document.addEventListener("DOMContentLoaded", () => {
    if (window.lucide) {
        window.lucide.createIcons();
    }

    initMobileMenu();
    initScrollProgress();
    initCardSpotlight();
    initRoleRotator();
    initProjectFilters();
    initProjectModal();
    initScrollReveal();
    initBackToTop();
    initCopyEmail();
    initCopyPhone();
    initContactForm();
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

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && nav.classList.contains("open")) {
            nav.classList.remove("open");
            toggle.setAttribute("aria-expanded", "false");
            toggle.focus();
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
            filterButtons.forEach((item) => {
                item.classList.remove("active");
                item.setAttribute("aria-pressed", "false");
            });
            btn.classList.add("active");
            btn.setAttribute("aria-pressed", "true");
            activeCategory = btn.dataset.filter || "all";
            applyFilters();
        });
    });

    if (searchInput) {
        const params = new URLSearchParams(window.location.search);
        const initialQuery = params.get("q");
        if (initialQuery) {
            searchInput.value = initialQuery;
        }
        searchInput.addEventListener("input", applyFilters);
    }

    applyFilters();
}

function initRoleRotator() {
    const el = document.getElementById("role-rotator");
    if (!el) return;

    const roles = [
        "Full-Stack Web Developer",
        "Flutter Mobile Builder",
        "Backend & Database Engineer",
        "Java & C Systems Crafter"
    ];
    let roleIdx = 0;
    let charIdx = 0;
    let deleting = false;

    function tick() {
        const current = roles[roleIdx];
        if (!deleting) {
            charIdx += 1;
            el.textContent = current.slice(0, charIdx);
            if (charIdx === current.length) {
                deleting = true;
                setTimeout(tick, 1700);
                return;
            }
            setTimeout(tick, 65);
        } else {
            charIdx -= 1;
            el.textContent = current.slice(0, charIdx);
            if (charIdx === 0) {
                deleting = false;
                roleIdx = (roleIdx + 1) % roles.length;
                setTimeout(tick, 320);
                return;
            }
            setTimeout(tick, 35);
        }
    }

    tick();
}

function initProjectModal() {
    const backdrop = document.getElementById("project-modal-backdrop");
    const closeBtn = document.getElementById("modal-close");
    if (!backdrop) return;

    const previewWrap = document.getElementById("modal-preview-wrap");
    const previewImg = document.getElementById("modal-preview-img");
    const categoryEl = document.getElementById("modal-category");
    const titleEl = document.getElementById("modal-title");
    const summaryEl = document.getElementById("modal-summary");
    const featuresEl = document.getElementById("modal-features");
    const stackEl = document.getElementById("modal-stack");
    const linksEl = document.getElementById("modal-links");

    function openModal(card) {
        const title = card.querySelector("h3")?.textContent || "";
        const category = card.querySelector(".project-category-badge")?.textContent || "";
        const summary = card.dataset.summary || card.querySelector(".project-info p")?.textContent || "";
        const features = (card.dataset.features || "").split("|").filter(Boolean);
        const previewSrc = card.querySelector(".project-img-placeholder img")?.getAttribute("src") || "";

        if (previewSrc && previewWrap && previewImg) {
            previewImg.src = previewSrc;
            previewImg.alt = `${title} preview`;
            previewWrap.classList.remove("hidden");
        } else if (previewWrap) {
            previewWrap.classList.add("hidden");
        }

        if (categoryEl) categoryEl.textContent = category;
        if (titleEl) titleEl.textContent = title;
        if (summaryEl) summaryEl.textContent = summary;

        if (featuresEl) {
            featuresEl.innerHTML = "";
            features.forEach((feat) => {
                const li = document.createElement("li");
                li.textContent = feat.trim();
                featuresEl.appendChild(li);
            });
        }

        if (stackEl) {
            stackEl.innerHTML = card.querySelector(".tech-stack")?.innerHTML || "";
        }

        if (linksEl) {
            linksEl.innerHTML = "";
            card.querySelectorAll(".project-links a").forEach((link) => {
                linksEl.appendChild(link.cloneNode(true));
            });
        }

        backdrop.classList.add("open");
        document.body.style.overflow = "hidden";
    }

    function closeModal() {
        backdrop.classList.remove("open");
        document.body.style.overflow = "";
    }

    document.querySelectorAll(".details-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
            const card = btn.closest(".project-card");
            if (card) openModal(card);
        });
    });

    document.querySelectorAll(".project-img-placeholder[data-preview]").forEach((preview) => {
        preview.addEventListener("click", () => {
            const card = preview.closest(".project-card");
            if (card) openModal(card);
        });
    });

    if (closeBtn) closeBtn.addEventListener("click", closeModal);
    backdrop.addEventListener("click", (event) => {
        if (event.target === backdrop) closeModal();
    });
    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && backdrop.classList.contains("open")) {
            closeModal();
        }
    });
}

function initScrollProgress() {
    const bar = document.createElement("div");
    bar.className = "scroll-progress";
    document.body.prepend(bar);

    const update = () => {
        const scrollTop = window.scrollY;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const pct = docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0;
        bar.style.width = `${pct}%`;
    };

    window.addEventListener("scroll", update, { passive: true });
    update();
}

function initCardSpotlight() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const cards = document.querySelectorAll(".project-card, .skill-card, .service-card");
    cards.forEach((card) => {
        card.addEventListener("mousemove", (event) => {
            const rect = card.getBoundingClientRect();
            const x = event.clientX - rect.left;
            const y = event.clientY - rect.top;
            card.style.setProperty("--mouse-x", `${x}px`);
            card.style.setProperty("--mouse-y", `${y}px`);

            const rotateX = ((y / rect.height) - 0.5) * -4;
            const rotateY = ((x / rect.width) - 0.5) * 4;
            card.style.transform = `perspective(700px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-6px)`;
        });

        card.addEventListener("mouseleave", () => {
            card.style.transform = "";
        });
    });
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

function showToast(message) {
    const toast = document.getElementById("toast");
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => {
        toast.classList.remove("show");
    }, 2400);
}

function initCopyEmail() {
    const copyBtn = document.getElementById("copy-email-btn");
    if (!copyBtn) return;

    copyBtn.addEventListener("click", async () => {
        const email = copyBtn.dataset.email || "kalawamkennedy@gmail.com";
        try {
            await navigator.clipboard.writeText(email);
            showToast("Email copied to clipboard");
        } catch {
            showToast(email);
        }
    });
}

function initCopyPhone() {
    const copyBtn = document.getElementById("copy-phone-btn");
    if (!copyBtn) return;

    copyBtn.addEventListener("click", async () => {
        const phone = copyBtn.dataset.phone || "0745724768";
        try {
            await navigator.clipboard.writeText(phone);
            showToast("Phone number copied to clipboard");
        } catch {
            showToast(phone);
        }
    });
}

function initContactForm() {
    const form = document.getElementById("contact-form");
    const status = document.getElementById("form-status");
    if (!form || !status) return;

    form.addEventListener("submit", (event) => {
        event.preventDefault();
        const name = form.querySelector("#sender-name").value.trim();
        const email = form.querySelector("#sender-email").value.trim();
        const message = form.querySelector("#sender-message").value.trim();

        if (!name || !email || !message) {
            status.textContent = "Please fill in all fields before sending.";
            return;
        }

        const subject = encodeURIComponent(`Portfolio inquiry from ${name}`);
        const body = encodeURIComponent(`From: ${name} (${email})\n\n${message}`);
        status.textContent = "Opening your email client with the drafted message...";
        showToast("Draft ready in email client");
        window.location.href = `mailto:kalawamkennedy@gmail.com?subject=${subject}&body=${body}`;
        form.reset();
    });
}
