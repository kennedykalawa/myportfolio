/* --- Bootstrap & Feature Initialization --- */
document.addEventListener("DOMContentLoaded", () => {
    if (window.lucide) {
        window.lucide.createIcons();
    }

    initMobileMenu();
    initNavIndicator();
    initPageTransitions();
    initLiveBackground();
    initMotionToggle();
    initThemeSwitcher();
    initCommandPalette();
    initScrollProgress();
    initCardSpotlight();
    initMagneticButtons();
    initButtonRipples();
    initRoleRotator();
    initTerminalWidget();
    initStatCounters();
    initProjectFilters();
    initProjectModal();
    initScrollReveal();
    initSkillMeters();
    initTimelineReveal();
    initBackToTop();
    initCopyEmail();
    initCopyPhone();
    initContactForm();
});

/* --- Magnetic Buttons, Ripples & Nav Indicator --- */
function initMagneticButtons() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!window.matchMedia("(pointer: fine)").matches) return;

    const buttons = document.querySelectorAll(".btn-primary, .btn-secondary");
    buttons.forEach((btn) => {
        btn.addEventListener("mousemove", (event) => {
            const rect = btn.getBoundingClientRect();
            const dx = (event.clientX - (rect.left + rect.width / 2)) * 0.18;
            const dy = (event.clientY - (rect.top + rect.height / 2)) * 0.22;
            btn.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
        });
        btn.addEventListener("mouseleave", () => {
            btn.style.transform = "";
        });
    });
}

function initButtonRipples() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    document.addEventListener("click", (event) => {
        const target = event.target.closest(".btn, .filter-btn, .copy-btn");
        if (!target) return;

        const rect = target.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height);
        const ripple = document.createElement("span");
        ripple.className = "btn-ripple";
        ripple.style.width = `${size}px`;
        ripple.style.height = `${size}px`;
        ripple.style.left = `${event.clientX - rect.left - size / 2}px`;
        ripple.style.top = `${event.clientY - rect.top - size / 2}px`;

        target.appendChild(ripple);
        setTimeout(() => ripple.remove(), 600);
    });
}

function initNavIndicator() {
    const nav = document.querySelector(".nav-tags");
    if (!nav) return;

    const links = Array.from(nav.querySelectorAll("a"));
    const activeLink = nav.querySelector("a.active") || links[0];
    if (!activeLink) return;

    const indicator = document.createElement("span");
    indicator.className = "nav-indicator";
    indicator.setAttribute("aria-hidden", "true");
    nav.appendChild(indicator);

    function moveTo(link) {
        if (window.innerWidth <= 768) {
            indicator.style.opacity = "0";
            return;
        }
        indicator.style.width = `${link.offsetWidth}px`;
        indicator.style.transform = `translateX(${link.offsetLeft}px)`;
        indicator.style.opacity = "1";
    }

    moveTo(activeLink);
    links.forEach((link) => {
        link.addEventListener("mouseenter", () => moveTo(link));
    });
    nav.addEventListener("mouseleave", () => moveTo(activeLink));
    window.addEventListener("resize", () => moveTo(activeLink));
}

function initPageTransitions() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    document.addEventListener("click", (event) => {
        const link = event.target.closest("a[href]");
        if (!link) return;
        const href = link.getAttribute("href");
        if (!href || href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("sms:") || link.target === "_blank") {
            return;
        }
        if (link.origin !== window.location.origin) return;

        event.preventDefault();
        document.body.classList.add("page-exit");
        setTimeout(() => {
            window.location.href = link.href;
        }, 170);
    });
}

/* --- Skill Meters, Timeline & Role Rotator --- */
function initSkillMeters() {
    const fills = document.querySelectorAll(".skill-meter-fill[data-level]");
    if (!fills.length) return;

    if (!("IntersectionObserver" in window)) {
        fills.forEach((el) => {
            el.style.width = `${el.dataset.level}%`;
        });
        return;
    }

    const observer = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    const target = entry.target;
                    target.style.width = `${target.dataset.level}%`;
                    observer.unobserve(target);
                }
            });
        },
        { threshold: 0.2 }
    );

    fills.forEach((el) => observer.observe(el));
}

function initTimelineReveal() {
    const items = document.querySelectorAll(".timeline-item");
    if (!items.length || !("IntersectionObserver" in window)) return;

    const observer = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add("visible");
                    observer.unobserve(entry.target);
                }
            });
        },
        { threshold: 0.15 }
    );

    items.forEach((item, idx) => {
        item.classList.add("reveal-left");
        item.style.transitionDelay = `${idx * 90}ms`;
        observer.observe(item);
    });
}

function initTerminalWidget() {
    const promptEl = document.getElementById("terminal-cmd");
    const outputEl = document.getElementById("terminal-output");
    const tabs = document.querySelectorAll(".terminal-tab[data-cmd]");
    if (!promptEl || !outputEl || !tabs.length) return;

    const commands = {
        whoami: {
            cmd: "whoami",
            out: "Kennedy Mwiti Kalawa (ktec)\nRole: Full-Stack Web Developer & Linux Enthusiast\nLocation: Nairobi, Kenya"
        },
        stack: {
            cmd: "cat stack.txt",
            out: "Languages : PHP 8+, Python, JavaScript, SQL, Bash\nWeb/API   : Flask, Express.js, HTML5, CSS3\nSystems   : Linux CLI, Docker, MySQL/MariaDB (3NF)"
        },
        focus: {
            cmd: "cat focus.txt",
            out: "• 2FA & hardened authentication flows\n• PDO prepared statements & input validation\n• Normalized 3NF databases with triggers & procedures"
        },
        status: {
            cmd: "uptime --status",
            out: "Status    : Open to collaborations & internships\nProjects  : 10+ builds showcased in /projects.html\nContact   : 0745724768 | kalawamkennedy@gmail.com"
        }
    };

    let typingTimer = null;

    function runCommand(key) {
        const entry = commands[key];
        if (!entry) return;
        clearInterval(typingTimer);

        promptEl.textContent = entry.cmd;
        outputEl.textContent = "";
        let idx = 0;

        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
            outputEl.textContent = entry.out;
            return;
        }

        typingTimer = setInterval(() => {
            idx += 2;
            outputEl.textContent = entry.out.slice(0, idx);
            if (idx >= entry.out.length) {
                clearInterval(typingTimer);
            }
        }, 16);
    }

    tabs.forEach((tab) => {
        tab.addEventListener("click", () => {
            tabs.forEach((t) => t.classList.remove("active"));
            tab.classList.add("active");
            runCommand(tab.dataset.cmd);
        });
    });

    runCommand("whoami");
}

/* --- Live Aurora & Matrix Rain Canvas Engine --- */
function initLiveBackground() {
    const aurora = document.createElement("div");
    aurora.className = "bg-aurora";
    aurora.setAttribute("aria-hidden", "true");
    aurora.innerHTML = `
        <span class="aurora-orb aurora-orb-1"></span>
        <span class="aurora-orb aurora-orb-2"></span>
    `;
    document.body.prepend(aurora);

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const canvas = document.createElement("canvas");
    canvas.id = "live-bg-canvas";
    canvas.className = "live-bg-canvas";
    canvas.setAttribute("aria-hidden", "true");
    document.body.prepend(canvas);

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    function getAccentRgb() {
        const theme = document.documentElement.getAttribute("data-theme") || "aqua";
        if (theme === "terminal") return "52, 211, 153";
        if (theme === "indigo") return "129, 140, 248";
        if (theme === "light") return "2, 132, 199";
        return "0, 255, 255";
    }

    let width = 0;
    let height = 0;

    function resizeCanvas() {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        width = window.innerWidth;
        height = window.innerHeight;
        canvas.width = Math.floor(width * dpr);
        canvas.height = Math.floor(height * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    let particles = [];

    function createParticles() {
        const count = width < 768 ? 28 : 54;
        particles = Array.from({ length: count }, () => ({
            x: Math.random() * width,
            y: Math.random() * height,
            vx: (Math.random() - 0.5) * 0.45,
            vy: (Math.random() - 0.5) * 0.45,
            r: Math.random() * 1.8 + 1.1
        }));
    }

    createParticles();
    window.addEventListener("resize", createParticles);

    const mouse = { x: -9999, y: -9999 };
    window.addEventListener("mousemove", (event) => {
        mouse.x = event.clientX;
        mouse.y = event.clientY;
    }, { passive: true });
    window.addEventListener("mouseleave", () => {
        mouse.x = -9999;
        mouse.y = -9999;
    });

    function updateParticles() {
        for (const p of particles) {
            const dx = p.x - mouse.x;
            const dy = p.y - mouse.y;
            const dist = Math.hypot(dx, dy);
            if (dist > 0 && dist < 110) {
                const force = (110 - dist) / 110;
                p.x += (dx / dist) * force * 0.9;
                p.y += (dy / dist) * force * 0.9;
            }

            p.x += p.vx;
            p.y += p.vy;

            if (p.x < -10) p.x = width + 10;
            if (p.x > width + 10) p.x = -10;
            if (p.y < -10) p.y = height + 10;
            if (p.y > height + 10) p.y = -10;
        }
    }

    function drawConnections(rgb) {
        const maxDist = 135;
        ctx.lineWidth = 0.8;
        for (let i = 0; i < particles.length; i += 1) {
            for (let j = i + 1; j < particles.length; j += 1) {
                const dx = particles[i].x - particles[j].x;
                const dy = particles[i].y - particles[j].y;
                const dist = Math.hypot(dx, dy);
                if (dist < maxDist) {
                    const alpha = (1 - dist / maxDist) * 0.24;
                    ctx.strokeStyle = `rgba(${rgb}, ${alpha.toFixed(3)})`;
                    ctx.beginPath();
                    ctx.moveTo(particles[i].x, particles[i].y);
                    ctx.lineTo(particles[j].x, particles[j].y);
                    ctx.stroke();
                }
            }
        }
    }

    function drawParticles(rgb) {
        for (const p of particles) {
            ctx.fillStyle = `rgba(${rgb}, 0.52)`;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    let matrixMode = localStorage.getItem("portfolio-matrix") !== "off";
    let drops = [];

    const matrixChars = "01";
    const ktecWord = "ktec";

    function resetDrops() {
        const step = width < 768 ? 26 : 22;
        const cols = Math.max(10, Math.floor(width / step));
        drops = Array.from({ length: cols }, (_, idx) => ({
            y: Math.random() * -30,
            speed: 0.25 + Math.random() * 0.35,
            len: 6 + Math.floor(Math.random() * 7),
            step,
            isKtecCol: idx % 5 === 0
        }));
    }

    resetDrops();
    window.addEventListener("resize", resetDrops);

    document.addEventListener("portfolio:matrix", () => {
        matrixMode = !matrixMode;
        localStorage.setItem("portfolio-matrix", matrixMode ? "on" : "off");
        if (matrixMode) resetDrops();
        showToast(matrixMode ? "Matrix Rain mode active" : "Constellation mode active");
    });

    /* Render vertical "ktec" in marked columns, otherwise binary 0/1 */
    function getMatrixGlyph(drop, tailIdx) {
        if (drop.isKtecCol && tailIdx < ktecWord.length) {
            return ktecWord[ktecWord.length - 1 - tailIdx];
        }
        return matrixChars[Math.floor(Math.random() * matrixChars.length)];
    }

    function drawMatrixRain(rgb) {
        const isLight = document.documentElement.getAttribute("data-theme") === "light";
        const headAlpha = isLight ? 0.48 : 0.72;
        const tailAlpha = isLight ? 0.22 : 0.34;
        ctx.font = "13px 'DM Mono', monospace";
        ctx.textBaseline = "top";
        for (let i = 0; i < drops.length; i += 1) {
            const drop = drops[i];
            const x = i * (drop.step || 22);

            for (let t = 0; t < drop.len; t += 1) {
                const rowY = (drop.y - t) * 20;
                if (rowY < -20 || rowY > height + 20) continue;

                const ch = getMatrixGlyph(drop, t);
                ctx.font = t === 0 ? "500 13px 'DM Mono', monospace" : "400 13px 'DM Mono', monospace";
                const isKtecGlyph = drop.isKtecCol && t < ktecWord.length;
                const baseAlpha = t === 0 ? headAlpha : Math.max(0.04, (1 - t / drop.len) * tailAlpha);
                const alpha = isKtecGlyph ? Math.min(0.85, baseAlpha + 0.18) : baseAlpha;
                ctx.shadowBlur = t === 0 ? 6 : 0;
                ctx.shadowColor = `rgba(${rgb}, 0.65)`;
                ctx.fillStyle = `rgba(${rgb}, ${alpha.toFixed(3)})`;
                ctx.fillText(ch, x, rowY);
            }
            ctx.shadowBlur = 0;

            if ((drop.y - drop.len) * 20 > height && Math.random() > 0.94) {
                drop.y = Math.random() * -12;
                drop.speed = 0.25 + Math.random() * 0.35;
                drop.isKtecCol = Math.random() < 0.22;
            }
            drop.y += drop.speed;
        }
    }

    function renderFrame() {
        if (!document.hidden && !document.body.classList.contains("live-bg-paused")) {
            ctx.clearRect(0, 0, width, height);
            const rgb = getAccentRgb();
            if (matrixMode) {
                drawMatrixRain(rgb);
            } else {
                updateParticles();
                drawConnections(rgb);
                drawParticles(rgb);
            }
        }
        requestAnimationFrame(renderFrame);
    }

    requestAnimationFrame(renderFrame);
}

function initMotionToggle() {
    const saved = localStorage.getItem("portfolio-motion") || "on";
    if (saved === "off") {
        document.body.classList.add("live-bg-paused");
    }

    const header = document.querySelector(".hero-section1");
    if (!header) return;

    let actions = header.querySelector(".nav-actions");
    if (!actions) {
        actions = document.createElement("div");
        actions.className = "nav-actions";
        const toggle = header.querySelector(".menu-toggle");
        if (toggle) {
            header.insertBefore(actions, toggle);
        } else {
            header.appendChild(actions);
        }
    }

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "icon-pill-btn";
    btn.id = "motion-toggle-btn";
    btn.title = "Toggle live background motion";
    btn.setAttribute("aria-label", "Toggle live background motion");
    btn.setAttribute("aria-pressed", String(saved === "off"));
    btn.innerHTML = `<i data-lucide="sparkles"></i><span>${saved === "off" ? "Static" : "Live"}</span>`;
    actions.appendChild(btn);

    if (window.lucide) window.lucide.createIcons();

    btn.addEventListener("click", () => {
        const paused = document.body.classList.toggle("live-bg-paused");
        localStorage.setItem("portfolio-motion", paused ? "off" : "on");
        btn.setAttribute("aria-pressed", String(paused));
        const span = btn.querySelector("span");
        if (span) span.textContent = paused ? "Static" : "Live";
        showToast(paused ? "Live background paused" : "Live background active");
    });
}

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

/* --- Project Filters, Details Modal & Terminal Widget --- */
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
            card.classList.remove("wave-in");
            if (show) {
                card.style.animationDelay = `${visibleCount * 40}ms`;
                void card.offsetWidth;
                card.classList.add("wave-in");
                visibleCount += 1;
            }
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
        searchInput.addEventListener("input", () => {
            applyFilters();
            const url = new URL(window.location.href);
            if (searchInput.value.trim()) {
                url.searchParams.set("q", searchInput.value.trim());
            } else {
                url.searchParams.delete("q");
            }
            window.history.replaceState({}, "", url);
        });
        searchInput.addEventListener("keydown", (event) => {
            if (event.key === "Escape" && searchInput.value) {
                searchInput.value = "";
                applyFilters();
                const url = new URL(window.location.href);
                url.searchParams.delete("q");
                window.history.replaceState({}, "", url);
            }
        });
        document.addEventListener("keydown", (event) => {
            const tag = document.activeElement?.tagName;
            if (event.key === "/" && tag !== "INPUT" && tag !== "TEXTAREA") {
                event.preventDefault();
                searchInput.focus();
            }
        });
    }

    applyFilters();
}

function initStatCounters() {
    const counters = document.querySelectorAll("[data-count]");
    if (!counters.length) return;

    counters.forEach((el) => {
        const target = Number(el.dataset.count);
        if (!Number.isFinite(target) || target <= 0) return;
        let current = 0;
        const stepMs = 45;
        const timer = setInterval(() => {
            current += 1;
            el.textContent = String(current);
            if (current >= target) {
                clearInterval(timer);
            }
        }, stepMs);
    });
}

function initRoleRotator() {
    const el = document.getElementById("role-rotator");
    if (!el) return;

    const roles = [
        "Full-Stack Web Developer",
        "Linux & Systems Enthusiast",
        "Secure Backend Engineer",
        "Database & API Builder"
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
    const metricsEl = document.getElementById("modal-metrics");
    const summaryEl = document.getElementById("modal-summary");
    const caseStudyEl = document.getElementById("modal-case-study");
    const challengeEl = document.getElementById("modal-challenge");
    const solutionEl = document.getElementById("modal-solution");
    const featuresEl = document.getElementById("modal-features");
    const stackEl = document.getElementById("modal-stack");
    const linksEl = document.getElementById("modal-links");

    let lastTrigger = null;

    function openModal(card, triggerEl) {
        lastTrigger = triggerEl || document.activeElement;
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
        if (metricsEl) {
            metricsEl.innerHTML = "";
            const metrics = (card.dataset.metrics || "").split("|").filter(Boolean);
            metrics.forEach((metric) => {
                const pill = document.createElement("span");
                pill.className = "metric-pill";
                pill.textContent = metric.trim();
                metricsEl.appendChild(pill);
            });
            metricsEl.classList.toggle("hidden", metrics.length === 0);
        }

        if (summaryEl) summaryEl.textContent = summary;

        const challenge = card.dataset.challenge || "";
        const solution = card.dataset.solution || "";
        if (caseStudyEl) {
            if (challengeEl) challengeEl.textContent = challenge ? `Challenge: ${challenge}` : "";
            if (solutionEl) solutionEl.textContent = solution ? `Solution: ${solution}` : "";
            caseStudyEl.classList.toggle("hidden", !challenge && !solution);
        }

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
        backdrop.setAttribute("aria-hidden", "false");
        document.body.style.overflow = "hidden";
        if (closeBtn) closeBtn.focus();
    }

    function closeModal() {
        backdrop.classList.remove("open");
        backdrop.setAttribute("aria-hidden", "true");
        document.body.style.overflow = "";
        if (lastTrigger && typeof lastTrigger.focus === "function") {
            lastTrigger.focus();
        }
    }

    document.querySelectorAll(".details-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
            const card = btn.closest(".project-card");
            if (card) openModal(card, btn);
        });
    });

    document.querySelectorAll(".project-img-placeholder[data-preview]").forEach((preview) => {
        preview.addEventListener("click", () => {
            const card = preview.closest(".project-card");
            if (card) openModal(card, preview);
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

/* --- Theme Switcher & Ctrl+K Command Palette --- */
function initThemeSwitcher() {
    const themeMap = {
        aqua: { label: "Cyber Aqua", swatch: "#00ffff" },
        terminal: { label: "Terminal Ops", swatch: "#34d399" },
        indigo: { label: "Midnight Indigo", swatch: "#818cf8" },
        light: { label: "Clean Light", swatch: "#0284c7" }
    };
    const saved = themeMap[localStorage.getItem("portfolio-theme")] ? localStorage.getItem("portfolio-theme") : "aqua";
    applyTheme(saved);

    const header = document.querySelector(".hero-section1");
    if (!header) return;

    let actions = header.querySelector(".nav-actions");
    if (!actions) {
        actions = document.createElement("div");
        actions.className = "nav-actions";
        const toggle = header.querySelector(".menu-toggle");
        if (toggle) {
            header.insertBefore(actions, toggle);
        } else {
            header.appendChild(actions);
        }
    }

    const wrap = document.createElement("div");
    wrap.className = "theme-picker-wrap";

    const themeBtn = document.createElement("button");
    themeBtn.type = "button";
    themeBtn.className = "icon-pill-btn";
    themeBtn.id = "theme-toggle-btn";
    themeBtn.setAttribute("aria-haspopup", "true");
    themeBtn.setAttribute("aria-expanded", "false");
    themeBtn.innerHTML = `<i data-lucide="palette"></i><span>${themeMap[saved].label}</span>`;

    const menu = document.createElement("div");
    menu.className = "theme-menu";
    menu.setAttribute("role", "menu");

    Object.entries(themeMap).forEach(([key, info]) => {
        const option = document.createElement("button");
        option.type = "button";
        option.className = `theme-option${key === saved ? " active" : ""}`;
        option.dataset.themeChoice = key;
        option.innerHTML = `
            <span class="theme-option-left">
                <span class="theme-swatch" style="background:${info.swatch}"></span>
                <span>${info.label}</span>
            </span>
        `;
        option.addEventListener("click", () => {
            applyTheme(key);
            menu.classList.remove("open");
            themeBtn.setAttribute("aria-expanded", "false");
            const span = themeBtn.querySelector("span");
            if (span) span.textContent = info.label;
            menu.querySelectorAll(".theme-option").forEach((el) => {
                el.classList.toggle("active", el.dataset.themeChoice === key);
            });
            showToast(`Theme: ${info.label}`);
        });
        menu.appendChild(option);
    });

    wrap.appendChild(themeBtn);
    wrap.appendChild(menu);
    actions.appendChild(wrap);

    if (window.lucide) window.lucide.createIcons();

    themeBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        const isOpen = menu.classList.toggle("open");
        themeBtn.setAttribute("aria-expanded", String(isOpen));
    });

    document.addEventListener("click", (e) => {
        if (menu.classList.contains("open") && !wrap.contains(e.target)) {
            menu.classList.remove("open");
            themeBtn.setAttribute("aria-expanded", "false");
        }
    });

    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && menu.classList.contains("open")) {
            menu.classList.remove("open");
            themeBtn.setAttribute("aria-expanded", "false");
        }
    });

    function applyTheme(theme) {
        if (theme === "aqua") {
            document.documentElement.removeAttribute("data-theme");
        } else {
            document.documentElement.setAttribute("data-theme", theme);
        }
        localStorage.setItem("portfolio-theme", theme);
    }
}

function initCommandPalette() {
    const header = document.querySelector(".hero-section1");
    if (!header) return;

    let actions = header.querySelector(".nav-actions");
    if (!actions) {
        actions = document.createElement("div");
        actions.className = "nav-actions";
        header.appendChild(actions);
    }

    const cmdBtn = document.createElement("button");
    cmdBtn.type = "button";
    cmdBtn.className = "icon-pill-btn";
    cmdBtn.title = "Open quick command palette (Ctrl+K)";
    cmdBtn.innerHTML = `<i data-lucide="command"></i><span>Ctrl+K</span>`;
    actions.prepend(cmdBtn);

    const backdrop = document.createElement("div");
    backdrop.className = "cmd-backdrop";
    backdrop.id = "cmd-backdrop";
    backdrop.innerHTML = `
        <div class="cmd-palette" role="dialog" aria-modal="true" aria-label="Command palette">
            <div class="cmd-input-wrap">
                <i data-lucide="search"></i>
                <input type="text" class="cmd-input" id="cmd-input" placeholder="Jump to page, filter stack, or run action...">
            </div>
            <ul class="cmd-list" id="cmd-list"></ul>
        </div>
    `;
    document.body.appendChild(backdrop);

    if (window.lucide) window.lucide.createIcons();

    const input = document.getElementById("cmd-input");
    const list = document.getElementById("cmd-list");

    const commands = [
        { label: "Go to Home", icon: "home", hint: "Page", action: () => (window.location.href = "./index.html") },
        { label: "Go to About", icon: "user", hint: "Page", action: () => (window.location.href = "./about.html") },
        { label: "Go to Skills", icon: "code-2", hint: "Page", action: () => (window.location.href = "./skills.html") },
        { label: "Go to Projects (10)", icon: "folder-git-2", hint: "Page", action: () => (window.location.href = "./projects.html") },
        { label: "Go to Engineering Notes", icon: "book-open", hint: "Page", action: () => (window.location.href = "./notes.html") },
        { label: "Go to Contacts", icon: "mail", hint: "Page", action: () => (window.location.href = "./contacts.html") },
        { label: "Filter Projects: PHP / MySQL", icon: "database", hint: "Filter", action: () => (window.location.href = "./projects.html?q=mysql") },
        { label: "Filter Projects: Python / Flask", icon: "terminal", hint: "Filter", action: () => (window.location.href = "./projects.html?q=python") },
        { label: "Filter Projects: JavaScript", icon: "code-2", hint: "Filter", action: () => (window.location.href = "./projects.html?q=javascript") },
        { label: "Copy Email (kalawamkennedy@gmail.com)", icon: "copy", hint: "Action", action: () => navigator.clipboard?.writeText("kalawamkennedy@gmail.com").then(() => showToast("Email copied!")) },
        { label: "Copy Phone (0745724768)", icon: "phone", hint: "Action", action: () => navigator.clipboard?.writeText("0745724768").then(() => showToast("Phone copied!")) },
        { label: "Open Theme Picker", icon: "palette", hint: "Theme", action: () => setTimeout(() => document.getElementById("theme-toggle-btn")?.click(), 30) },
        { label: "Toggle Live Background", icon: "sparkles", hint: "Motion", action: () => document.getElementById("motion-toggle-btn")?.click() },
        { label: "Switch Matrix / Constellation", icon: "terminal", hint: "Canvas", action: () => document.dispatchEvent(new CustomEvent("portfolio:matrix")) }
    ];

    let activeItems = [];
    let selectedIdx = 0;

    function updateSelection() {
        const items = list.querySelectorAll(".cmd-item");
        items.forEach((item, idx) => {
            item.classList.toggle("selected", idx === selectedIdx);
        });
    }

    function render(query = "") {
        const q = query.trim().toLowerCase();
        activeItems = commands.filter((c) => c.label.toLowerCase().includes(q));
        selectedIdx = 0;
        list.innerHTML = "";

        if (!activeItems.length) {
            const empty = document.createElement("li");
            empty.className = "cmd-empty";
            empty.textContent = "No matching commands found.";
            list.appendChild(empty);
            return;
        }

        activeItems.forEach((cmd, idx) => {
            const li = document.createElement("li");
            li.className = `cmd-item${idx === 0 ? " selected" : ""}`;
            li.innerHTML = `
                <span class="cmd-item-left"><i data-lucide="${cmd.icon}"></i><span>${cmd.label}</span></span>
                <span class="cmd-kbd">${cmd.hint}</span>
            `;
            li.addEventListener("click", () => {
                close();
                cmd.action();
            });
            list.appendChild(li);
        });
        if (window.lucide) window.lucide.createIcons();
    }

    function open() {
        render("");
        backdrop.classList.add("open");
        input.value = "";
        setTimeout(() => input.focus(), 20);
    }

    function close() {
        backdrop.classList.remove("open");
    }

    cmdBtn.addEventListener("click", open);
    input.addEventListener("input", () => render(input.value));
    input.addEventListener("keydown", (e) => {
        if (!activeItems.length) return;
        if (e.key === "ArrowDown") {
            e.preventDefault();
            selectedIdx = (selectedIdx + 1) % activeItems.length;
            updateSelection();
        } else if (e.key === "ArrowUp") {
            e.preventDefault();
            selectedIdx = (selectedIdx - 1 + activeItems.length) % activeItems.length;
            updateSelection();
        } else if (e.key === "Enter") {
            e.preventDefault();
            const chosen = activeItems[selectedIdx];
            if (chosen) {
                close();
                chosen.action();
            }
        }
    });
    backdrop.addEventListener("click", (e) => {
        if (e.target === backdrop) close();
    });
    document.addEventListener("keydown", (e) => {
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
            e.preventDefault();
            backdrop.classList.contains("open") ? close() : open();
        } else if (e.key === "Escape" && backdrop.classList.contains("open")) {
            close();
        }
    });
}

/* --- Scroll Reveal, Back to Top & Contact Utilities --- */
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
    let toast = document.getElementById("toast");
    if (!toast) {
        toast = document.createElement("div");
        toast.id = "toast";
        toast.className = "toast";
        toast.setAttribute("role", "status");
        toast.setAttribute("aria-live", "polite");
        document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => {
        toast.classList.remove("show");
    }, 2400);
}

function markCopied(btn) {
    if (!btn) return;
    const originalHtml = btn.dataset.originalHtml || btn.innerHTML;
    btn.dataset.originalHtml = originalHtml;
    btn.classList.add("copied");
    btn.innerHTML = `<i data-lucide="check" class="icon-inline"></i> Copied!`;
    if (window.lucide) window.lucide.createIcons();
    clearTimeout(btn._copyTimer);
    btn._copyTimer = setTimeout(() => {
        btn.classList.remove("copied");
        btn.innerHTML = originalHtml;
        if (window.lucide) window.lucide.createIcons();
    }, 1500);
}

function initCopyEmail() {
    const copyBtn = document.getElementById("copy-email-btn");
    if (!copyBtn) return;

    copyBtn.addEventListener("click", async () => {
        const email = copyBtn.dataset.email || "kalawamkennedy@gmail.com";
        try {
            await navigator.clipboard.writeText(email);
            markCopied(copyBtn);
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
            markCopied(copyBtn);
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

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            status.textContent = "Please enter a valid email address.";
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
