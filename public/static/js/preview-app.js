/**
 * FreelanceHub — Interactive Bootstrap 5 Preview Controller (Vanilla JS)
 * Mirrors the exact Django templates in /freelancehub/templates/ for live preview.
 */

(function () {
  "use strict";

  const STORAGE_KEYS = {
    users: "fh_preview_users_v1",
    currentUser: "fh_preview_current_user_v1",
    contacts: "fh_preview_contacts_v1",
    customProjects: "fh_preview_custom_projects_v1",
    proposals: "fh_preview_proposals_v1",
    contracts: "fh_preview_contracts_v1",
    conversations: "fh_preview_conversations_v1",
    notifications: "fh_preview_notifications_v1",
    reviews: "fh_preview_reviews_v1",
  };

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  const CATEGORIES = [
    { slug: "web-development", name: "Web Development", icon: "bi-code-slash", desc: "Full-stack sites, Django apps, APIs, and e-commerce builds.", count: 48 },
    { slug: "ui-ux-design", name: "UI/UX Design", icon: "bi-palette", desc: "Modern interfaces, wireframes, design systems, and prototypes.", count: 31 },
    { slug: "mobile-apps", name: "Mobile Apps", icon: "bi-phone", desc: "iOS, Android, and cross-platform mobile product development.", count: 24 },
    { slug: "writing-content", name: "Writing & Content", icon: "bi-pen", desc: "Technical docs, SEO articles, SaaS copywriting, and editing.", count: 37 },
    { slug: "digital-marketing", name: "Digital Marketing", icon: "bi-graph-up-arrow", desc: "Paid acquisition, SEO audits, email funnels, and growth.", count: 19 },
    { slug: "data-analytics", name: "Data & Analytics", icon: "bi-bar-chart-line", desc: "Dashboards, SQL reporting, ETL pipelines, and forecasting.", count: 22 },
    { slug: "video-animation", name: "Video & Animation", icon: "bi-camera-reels", desc: "Explainer videos, motion graphics, and product demos.", count: 14 },
    { slug: "business-consulting", name: "Business Consulting", icon: "bi-briefcase", desc: "Operations, product strategy, finance modeling, and QA.", count: 16 },
  ];

  const PROJECTS = [
    {
      slug: "saas-customer-portal-django",
      title: "SaaS Customer Portal in Django & Bootstrap 5",
      category: "web-development",
      categoryName: "Web Development",
      type: "FIXED",
      typeLabel: "Fixed Price",
      experience: "INTERMEDIATE",
      experienceLabel: "Intermediate",
      budget: "$2,800 – $4,200",
      minBudget: 2800,
      maxBudget: 4200,
      proposals: 9,
      deadline: "2027-01-28",
      client: "Northwave Logistics",
      description:
        "Build a responsive customer portal using Python, Django, SQLite3, and Bootstrap 5. Must include user registration, role-based dashboards, document uploads, ticket messaging, and status notifications.",
      skills: ["Python", "Django", "Bootstrap 5", "SQLite3"],
      featured: true,
    },
    {
      slug: "fintech-dashboard-ui-redesign",
      title: "FinTech Analytics Dashboard UI/UX Redesign",
      category: "ui-ux-design",
      categoryName: "UI/UX Design",
      type: "FIXED",
      typeLabel: "Fixed Price",
      experience: "EXPERT",
      experienceLabel: "Expert",
      budget: "$1,500 – $2,400",
      minBudget: 1500,
      maxBudget: 2400,
      proposals: 14,
      deadline: "2027-01-19",
      client: "Ledgerly Inc.",
      description:
        "Redesign our B2B reporting workspace with clearer typography, responsive tables, clean card hierarchy, and accessible color tokens. Deliver Figma files plus clickable prototype.",
      skills: ["Figma", "UI Design", "UX Research", "Design Systems"],
      featured: true,
    },
    {
      slug: "ecommerce-seo-content-strategy",
      title: "Technical SEO Audit & 12-Article Content Plan",
      category: "digital-marketing",
      categoryName: "Digital Marketing",
      type: "HOURLY",
      typeLabel: "Hourly",
      experience: "INTERMEDIATE",
      experienceLabel: "Intermediate",
      budget: "$45 – $65/hr",
      minBudget: 45,
      maxBudget: 65,
      proposals: 6,
      deadline: "2027-01-15",
      client: "Kestrel Goods",
      description:
        "Conduct a full site crawl, fix metadata and internal linking bottlenecks, and map out 12 high-intent product comparison articles for our Q1 organic growth sprint.",
      skills: ["SEO", "Content Strategy", "Google Analytics", "Copywriting"],
      featured: true,
    },
    {
      slug: "inventory-rest-api-python",
      title: "Inventory Tracking API & Admin Reporting",
      category: "data-analytics",
      categoryName: "Data & Analytics",
      type: "FIXED",
      typeLabel: "Fixed Price",
      experience: "ENTRY",
      experienceLabel: "Entry Level",
      budget: "$900 – $1,400",
      minBudget: 900,
      maxBudget: 1400,
      proposals: 11,
      deadline: "2027-01-22",
      client: "BrightStack Ops",
      description:
        "Create scheduled CSV import scripts, clean warehouse stock tables in SQLite, and expose summary views for daily low-stock alerts.",
      skills: ["Python", "SQL", "Reporting", "Django"],
      featured: true,
    },
    {
      slug: "mobile-booking-app-design",
      title: "Salon & Wellness Mobile Booking Flow",
      category: "mobile-apps",
      categoryName: "Mobile Apps",
      type: "FIXED",
      typeLabel: "Fixed Price",
      experience: "INTERMEDIATE",
      experienceLabel: "Intermediate",
      budget: "$2,200 – $3,500",
      minBudget: 2200,
      maxBudget: 3500,
      proposals: 8,
      deadline: "2027-02-05",
      client: "CalmStudio",
      description:
        "Design and prototype a smooth 4-step appointment booking experience with calendar availability, reminders, and instant rescheduling.",
      skills: ["Mobile UI", "Figma", "Prototyping", "UX Writing"],
      featured: true,
    },
    {
      slug: "developer-docs-saas-launch",
      title: "Developer Documentation & Onboarding Guides",
      category: "writing-content",
      categoryName: "Writing & Content",
      type: "HOURLY",
      typeLabel: "Hourly",
      experience: "EXPERT",
      experienceLabel: "Expert",
      budget: "$60 – $85/hr",
      minBudget: 60,
      maxBudget: 85,
      proposals: 5,
      deadline: "2027-01-30",
      client: "CloudDock Labs",
      description:
        "Write concise getting-started tutorials, endpoint references, and troubleshooting FAQs ahead of our public v2 release.",
      skills: ["Technical Writing", "API Docs", "Markdown", "SaaS"],
      featured: true,
    },
  ];

  const FREELANCERS = [
    {
      username: "alexrivera",
      name: "Alex Rivera",
      initials: "AR",
      avatarClass: "fh-avatar-blue",
      title: "Senior Python & Django Architect",
      rate: 75,
      rating: 4.9,
      reviews: 34,
      completed: 28,
      location: "Austin, USA",
      languages: "English, Spanish",
      experience: "EXPERT",
      availability: "Available for Work",
      skills: ["Python", "Django", "SQLite3", "Bootstrap 5"],
      bio: "8+ years building secure marketplaces, internal dashboards, and custom Django platforms with clean ORM modeling and fast responsive templates.",
    },
    {
      username: "danielchen",
      name: "Daniel Chen",
      initials: "DC",
      avatarClass: "fh-avatar-green",
      title: "Product & UI/UX Designer",
      rate: 65,
      rating: 5.0,
      reviews: 27,
      completed: 22,
      location: "Toronto, Canada",
      languages: "English, Mandarin",
      experience: "EXPERT",
      availability: "Available for Work",
      skills: ["Figma", "UI Design", "Design Systems", "Prototyping"],
      bio: "Designing sharp SaaS dashboards, onboarding flows, and mobile booking experiences that convert visitors into long-term customers.",
    },
    {
      username: "priyanair",
      name: "Priya Nair",
      initials: "PN",
      avatarClass: "fh-avatar-indigo",
      title: "Full-Stack Web Developer",
      rate: 55,
      rating: 4.8,
      reviews: 19,
      completed: 17,
      location: "Bengaluru, India",
      languages: "English, Hindi",
      experience: "INTERMEDIATE",
      availability: "Available for Work",
      skills: ["Django", "HTML5", "CSS3", "JavaScript"],
      bio: "Focused on accessible Bootstrap 5 interfaces, clean backend logic, automated form validation, and maintainable project structures.",
    },
    {
      username: "marcusbell",
      name: "Marcus Bell",
      initials: "MB",
      avatarClass: "fh-avatar-slate",
      title: "Technical Writer & SEO Strategist",
      rate: 50,
      rating: 4.9,
      reviews: 23,
      completed: 31,
      location: "London, UK",
      languages: "English",
      experience: "INTERMEDIATE",
      availability: "Limited Availability",
      skills: ["SEO", "Technical Writing", "Copywriting", "SaaS"],
      bio: "Helping B2B startups turn complex products into crisp documentation, landing page messaging, and high-ranking organic content.",
    },
    {
      username: "sofiaorozco",
      name: "Sofia Orozco",
      initials: "SO",
      avatarClass: "fh-avatar-teal",
      title: "Data Analyst & BI Specialist",
      rate: 60,
      rating: 4.9,
      reviews: 15,
      completed: 14,
      location: "Madrid, Spain",
      languages: "Spanish, English",
      experience: "EXPERT",
      availability: "Available for Work",
      skills: ["SQL", "Python", "Reporting", "Analytics"],
      bio: "Transforming raw operational datasets into clear executive dashboards, automated KPI trackers, and reliable SQL queries.",
    },
    {
      username: "liamokafor",
      name: "Liam Okafor",
      initials: "LO",
      avatarClass: "fh-avatar-amber",
      title: "Digital Growth & Campaigns Lead",
      rate: 45,
      rating: 4.7,
      reviews: 12,
      completed: 11,
      location: "Dublin, Ireland",
      languages: "English",
      experience: "ENTRY",
      availability: "Available for Work",
      skills: ["SEO", "Content Strategy", "Google Analytics", "Email"],
      bio: "Running lean acquisition sprints, conversion audits, and lifecycle email programs for e-commerce brands and SaaS launches.",
    },
  ];

  // State helpers
  function loadCustomProjects() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEYS.customProjects) || "[]");
    } catch {
      return [];
    }
  }

  function saveCustomProjects(list) {
    localStorage.setItem(STORAGE_KEYS.customProjects, JSON.stringify(list));
  }

  function loadProposals() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEYS.proposals) || "[]");
    } catch {
      return [];
    }
  }

  function saveProposals(list) {
    localStorage.setItem(STORAGE_KEYS.proposals, JSON.stringify(list));
  }

  function loadContracts() {
    try {
      const parsed = JSON.parse(localStorage.getItem(STORAGE_KEYS.contracts) || "[]");
      return Array.isArray(parsed)
        ? parsed.map((c) => ({ ...c, submissions: Array.isArray(c.submissions) ? c.submissions : [] }))
        : [];
    } catch {
      return [];
    }
  }

  function saveContracts(list) {
    localStorage.setItem(STORAGE_KEYS.contracts, JSON.stringify(list));
  }

  function loadConversations() {
    try {
      const arr = JSON.parse(localStorage.getItem(STORAGE_KEYS.conversations) || "[]");
      return Array.isArray(arr) ? arr : [];
    } catch {
      return [];
    }
  }

  function saveConversations(list) {
    localStorage.setItem(STORAGE_KEYS.conversations, JSON.stringify(list));
  }

  function getOrCreateConversation(userA, userB, projectSlug, projectTitle) {
    const [p1, p2] = [userA, userB].sort();
    const pSlug = projectSlug || "";
    const list = loadConversations();
    let found = list.find((c) => c.p1 === p1 && c.p2 === p2 && (c.projectSlug || "") === pSlug);
    if (!found) {
      found = {
        id: `conv-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        p1,
        p2,
        projectSlug: pSlug,
        projectTitle: projectTitle || "",
        messages: [],
        updatedAt: new Date().toISOString(),
      };
      list.unshift(found);
      saveConversations(list);
    }
    return found;
  }

  function loadNotifications() {
    try {
      const arr = JSON.parse(localStorage.getItem(STORAGE_KEYS.notifications) || "[]");
      return Array.isArray(arr) ? arr : [];
    } catch {
      return [];
    }
  }

  function saveNotifications(list) {
    localStorage.setItem(STORAGE_KEYS.notifications, JSON.stringify(list));
  }

  function pushNotification(recipient, type, title, message, linkHash) {
    if (!recipient) return;
    const list = loadNotifications();
    list.unshift({
      id: `ntf-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      recipient,
      type,
      title,
      message,
      linkHash: linkHash || "#notifications",
      isRead: false,
      createdAt: new Date().toISOString(),
    });
    saveNotifications(list);
  }

  function loadReviews() {
    try {
      const arr = JSON.parse(localStorage.getItem(STORAGE_KEYS.reviews) || "[]");
      return Array.isArray(arr) ? arr : [];
    } catch {
      return [];
    }
  }

  function saveReviews(list) {
    localStorage.setItem(STORAGE_KEYS.reviews, JSON.stringify(list));
  }

  function getUnreadCountsFor(username) {
    if (!username) return { messages: 0, notifications: 0 };
    const unreadNotifs = loadNotifications().filter((n) => n.recipient === username && !n.isRead).length;
    const unreadMsgs = loadConversations()
      .filter((c) => c.p1 === username || c.p2 === username)
      .reduce((acc, c) => acc + (c.messages || []).filter((m) => m.sender !== username && !m.isRead).length, 0);
    return { messages: unreadMsgs, notifications: unreadNotifs };
  }

  function safeExternalUrl(raw) {
    const val = String(raw || "").trim();
    if (!val) return "";
    try {
      const parsed = new URL(val);
      return parsed.protocol === "https:" || parsed.protocol === "http:" ? parsed.href : "";
    } catch {
      return "";
    }
  }

  function getProposalCountFor(projectSlug, baseCount) {
    const customBids = loadProposals().filter((pr) => pr.projectSlug === projectSlug && pr.status !== "WITHDRAWN").length;
    return Number(baseCount || 0) + customBids;
  }

  function getAllProjects() {
    return [...loadCustomProjects(), ...PROJECTS.map((p) => ({ ...p, status: p.status || "OPEN", isCustom: false }))];
  }

  function formatBudgetDisplay(minB, maxB, type) {
    const a = Number(minB || 0);
    const b = Number(maxB || 0);
    const base = a === b ? `$${a.toLocaleString()}` : `$${a.toLocaleString()} – $${b.toLocaleString()}`;
    return type === "HOURLY" ? `${base}/hr` : base;
  }

  function slugifyTitle(text) {
    const base = String(text || "project")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 60) || "project";
    const existing = new Set(getAllProjects().map((p) => p.slug));
    if (!existing.has(base)) return base;
    let i = 1;
    while (existing.has(`${base}-${i}`)) i++;
    return `${base}-${i}`;
  }

  function loadUsers() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEYS.users) || "[]");
    } catch {
      return [];
    }
  }

  function saveUsers(users) {
    localStorage.setItem(STORAGE_KEYS.users, JSON.stringify(users));
  }

  function getCurrentUser() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEYS.currentUser) || "null");
    } catch {
      return null;
    }
  }

  function setCurrentUser(user) {
    if (user) localStorage.setItem(STORAGE_KEYS.currentUser, JSON.stringify(user));
    else localStorage.removeItem(STORAGE_KEYS.currentUser);
  }

  let flashMessage = null;
  function showFlash(text, type = "success") {
    flashMessage = { text, type };
  }

  function renderFlashHtml() {
    if (!flashMessage) return "";
    const msg = flashMessage;
    flashMessage = null;
    const icon =
      msg.type === "success"
        ? "bi-check-circle-fill"
        : msg.type === "danger"
        ? "bi-exclamation-triangle-fill"
        : "bi-info-circle-fill";
    return `
      <div class="container mt-3">
        <div class="alert alert-${escapeHtml(msg.type)} alert-dismissible fade show shadow-sm border-0 d-flex align-items-center gap-2 fh-auto-dismiss" role="alert">
          <i class="bi ${icon}"></i>
          <span>${escapeHtml(msg.text)}</span>
          <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
        </div>
      </div>`;
  }

  function navigate(hash) {
    if (window.location.hash === hash) renderRoute();
    else window.location.hash = hash;
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function renderNavbar(activeRoute) {
    const user = getCurrentUser();
    const isActive = (r) => (activeRoute === r ? "active" : "");

    const unread = user ? getUnreadCountsFor(user.username) : { messages: 0, notifications: 0 };
    const rightHtml = user
      ? `
        <a href="#messages" class="btn btn-outline-secondary position-relative py-1 px-2" title="Messages" aria-label="Messages">
          <i class="bi bi-chat-dots"></i>
          ${unread.messages ? `<span class="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-primary" style="font-size: 0.65rem;">${unread.messages}</span>` : ""}
        </a>
        <a href="#notifications" class="btn btn-outline-secondary position-relative py-1 px-2" title="Notifications" aria-label="Notifications">
          <i class="bi bi-bell"></i>
          ${unread.notifications ? `<span class="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger" style="font-size: 0.65rem;">${unread.notifications}</span>` : ""}
        </a>
        <div class="dropdown">
          <button class="btn btn-outline-secondary dropdown-toggle d-flex align-items-center gap-2 py-1 px-2" type="button" data-bs-toggle="dropdown" aria-expanded="false">
            <span class="fh-avatar fh-avatar-sm fh-avatar-blue">${escapeHtml(user.firstName.charAt(0).toUpperCase())}</span>
            <span class="small fw-semibold">${escapeHtml(user.firstName)} ${escapeHtml(user.lastName)}</span>
          </button>
          <ul class="dropdown-menu dropdown-menu-end shadow border-0 mt-2">
            <li class="px-3 py-2 border-bottom">
              <div class="fw-semibold small">${escapeHtml(user.firstName)} ${escapeHtml(user.lastName)}</div>
              <div class="text-muted" style="font-size: 0.78rem;">${user.role === "CLIENT" ? "Client" : "Freelancer"}</div>
            </li>
            <li><a class="dropdown-item py-2" href="#dashboard"><i class="bi bi-speedometer2 me-2 text-primary"></i>Dashboard</a></li>
            ${
              user.role === "CLIENT"
                ? `<li><a class="dropdown-item py-2" href="#projects/create"><i class="bi bi-plus-circle me-2 text-primary"></i>Post New Project</a></li>
                   <li><a class="dropdown-item py-2" href="#my-projects"><i class="bi bi-folder2-open me-2 text-primary"></i>My Posted Projects</a></li>
                   <li><a class="dropdown-item py-2" href="#contracts"><i class="bi bi-file-earmark-check me-2 text-primary"></i>My Contracts</a></li>`
                : `<li><a class="dropdown-item py-2" href="#my-proposals"><i class="bi bi-send me-2 text-primary"></i>My Proposals</a></li>
                   <li><a class="dropdown-item py-2" href="#contracts"><i class="bi bi-file-earmark-check me-2 text-primary"></i>My Contracts</a></li>
                   <li><a class="dropdown-item py-2" href="#jobs"><i class="bi bi-search me-2 text-primary"></i>Find Jobs</a></li>`
            }
            <li><a class="dropdown-item py-2" href="#reviews"><i class="bi bi-star me-2 text-warning"></i>Reviews &amp; Ratings</a></li>
            <li><a class="dropdown-item py-2 fw-semibold" href="#admin"><i class="bi bi-shield-check me-2 text-danger"></i>Admin Console (Preview)</a></li>
            <li><a class="dropdown-item py-2" href="#freelancers"><i class="bi bi-people me-2 text-primary"></i>Find Freelancers</a></li>
            <li><hr class="dropdown-divider" /></li>
            <li><button type="button" id="fh-logout-btn" class="dropdown-item text-danger py-2"><i class="bi bi-box-arrow-right me-2"></i>Log Out</button></li>
          </ul>
        </div>`
      : `
        <a href="#login" class="btn btn-outline-secondary">Login</a>
        <a href="#register" class="btn btn-primary">Register</a>`;

    document.getElementById("fh-navbar-mount").innerHTML = `
      <nav class="navbar navbar-expand-lg sticky-top fh-navbar" aria-label="Primary navigation">
        <div class="container">
          <a class="fh-brand" href="#home">
            <span class="fh-brand-mark"><i class="bi bi-briefcase-fill"></i></span>
            <span>Freelance<span class="text-primary">Hub</span></span>
          </a>
          <button class="navbar-toggler border-0 shadow-none" type="button" data-bs-toggle="collapse" data-bs-target="#mainNavbar" aria-controls="mainNavbar" aria-expanded="false" aria-label="Toggle navigation">
            <span class="navbar-toggler-icon"></span>
          </button>
          <div class="collapse navbar-collapse" id="mainNavbar">
            <ul class="navbar-nav mx-auto mb-2 mb-lg-0 gap-lg-1">
              <li class="nav-item"><a class="nav-link ${isActive("home")}" href="#home">Home</a></li>
              <li class="nav-item"><a class="nav-link ${isActive("jobs")}" href="#jobs">Find Jobs</a></li>
              <li class="nav-item"><a class="nav-link ${isActive("freelancers")}" href="#freelancers">Find Freelancers</a></li>
              <li class="nav-item"><a class="nav-link ${isActive("categories")}" href="#categories">Categories</a></li>
              <li class="nav-item"><a class="nav-link ${isActive("about")}" href="#about">About Us</a></li>
              <li class="nav-item"><a class="nav-link ${isActive("contact")}" href="#contact">Contact</a></li>
            </ul>
            <div class="d-flex align-items-center gap-2">${rightHtml}</div>
          </div>
        </div>
      </nav>`;

    const logoutBtn = document.getElementById("fh-logout-btn");
    if (logoutBtn) {
      logoutBtn.addEventListener("click", () => {
        setCurrentUser(null);
        showFlash("You have been signed out successfully.", "info");
        navigate("#home");
      });
    }
  }

  function renderFooter() {
    const user = getCurrentUser();
    document.getElementById("fh-footer-mount").innerHTML = `
      <footer class="fh-footer mt-auto">
        <div class="container">
          <div class="row g-4 pb-4">
            <div class="col-lg-4">
              <a class="fh-brand text-white mb-3 d-inline-flex" href="#home">
                <span class="fh-brand-mark"><i class="bi bi-briefcase-fill"></i></span>
                <span>Freelance<span class="text-primary">Hub</span></span>
              </a>
              <p class="small pe-lg-4 mb-3" style="color: #94a3b8;">
                The trusted marketplace where ambitious businesses connect with vetted independent talent to deliver standout projects.
              </p>
              <div class="d-flex gap-3">
                <a href="#home" aria-label="Twitter"><i class="bi bi-twitter-x fs-5"></i></a>
                <a href="#home" aria-label="LinkedIn"><i class="bi bi-linkedin fs-5"></i></a>
                <a href="#home" aria-label="GitHub"><i class="bi bi-github fs-5"></i></a>
                <a href="#home" aria-label="Instagram"><i class="bi bi-instagram fs-5"></i></a>
              </div>
            </div>
            <div class="col-6 col-md-4 col-lg-2">
              <h6>Marketplace</h6>
              <ul class="list-unstyled d-flex flex-column gap-2">
                <li><a href="#jobs">Find Jobs</a></li>
                <li><a href="#freelancers">Find Freelancers</a></li>
                <li><a href="#categories">Categories</a></li>
                <li><a href="#register?role=FREELANCER">Join as Freelancer</a></li>
                <li><a href="#register?role=CLIENT">Hire Talent</a></li>
              </ul>
            </div>
            <div class="col-6 col-md-4 col-lg-2">
              <h6>Company</h6>
              <ul class="list-unstyled d-flex flex-column gap-2">
                <li><a href="#about">About Us</a></li>
                <li><a href="#contact">Contact Us</a></li>
                <li><a href="#faq">FAQ</a></li>
                <li><a href="#help">Help &amp; Support</a></li>
              </ul>
            </div>
            <div class="col-md-4 col-lg-2">
              <h6>Legal</h6>
              <ul class="list-unstyled d-flex flex-column gap-2">
                <li><a href="#privacy">Privacy Policy</a></li>
                <li><a href="#terms">Terms &amp; Conditions</a></li>
              </ul>
            </div>
            <div class="col-lg-2">
              <h6>Account</h6>
              <ul class="list-unstyled d-flex flex-column gap-2">
                ${
                  user
                    ? `<li><a href="#dashboard">My Dashboard</a></li>`
                    : `<li><a href="#login">Sign In</a></li><li><a href="#register">Create Account</a></li>`
                }
              </ul>
            </div>
          </div>
          <hr class="fh-footer-divider my-3" />
          <div class="d-flex flex-column flex-sm-row justify-content-between align-items-center gap-2 small" style="color: #94a3b8;">
            <div>&copy; ${new Date().getFullYear()} FreelanceHub. All rights reserved.</div>
            <div>HTML5 &bull; CSS3 &bull; JavaScript &bull; Bootstrap 5 &bull; Django &bull; SQLite3</div>
          </div>
        </div>
      </footer>`;
  }

  function renderHomeView() {
    const categoriesHtml = CATEGORIES.map(
      (cat) => `
      <div class="col-6 col-md-4 col-lg-3">
        <a href="#jobs?category=${encodeURIComponent(cat.slug)}" class="fh-card fh-card-hover p-4 d-block h-100">
          <div class="fh-category-icon mb-3"><i class="bi ${cat.icon}"></i></div>
          <h6 class="fw-bold mb-1">${escapeHtml(cat.name)}</h6>
          <div class="small text-muted">${cat.count} open projects</div>
        </a>
      </div>`
    ).join("");

    const openProjects = getAllProjects().filter((p) => (p.status || "OPEN") === "OPEN").slice(0, 6);
    const projectsHtml = openProjects.map(
      (p) => `
      <div class="col-md-6 col-lg-4">
        <div class="fh-card fh-card-hover p-4 h-100 d-flex flex-column">
          <div class="d-flex justify-content-between align-items-center mb-3">
            <span class="badge bg-primary-soft px-2 py-1">${escapeHtml(p.categoryName)}</span>
            <span class="badge bg-light text-dark border">${escapeHtml(p.typeLabel)}</span>
          </div>
          <h5 class="fw-bold mb-2">
            <a href="#project/${encodeURIComponent(p.slug)}" class="text-dark">${escapeHtml(p.title)}</a>
          </h5>
          <p class="small text-muted mb-3 flex-grow-1">${escapeHtml(p.description.slice(0, 125))}...</p>
          <div class="d-flex flex-wrap gap-1 mb-3">
            ${p.skills.slice(0, 3).map((s) => `<span class="fh-skill-tag">${escapeHtml(s)}</span>`).join("")}
          </div>
          <div class="pt-3 border-top d-flex justify-content-between align-items-center">
            <div>
              <div class="fh-price">${escapeHtml(p.budget)}</div>
              <div class="text-muted" style="font-size: 0.78rem;">${p.proposals} proposals</div>
            </div>
            <a href="#project/${encodeURIComponent(p.slug)}" class="btn btn-sm btn-primary">View Project</a>
          </div>
        </div>
      </div>`
    ).join("");

    const freelancersHtml = FREELANCERS.map(
      (f) => `
      <div class="col-md-6 col-lg-4">
        <div class="fh-card fh-card-hover p-4 h-100 d-flex flex-column">
          <div class="d-flex align-items-center gap-3 mb-3">
            <span class="fh-avatar ${f.avatarClass}">${escapeHtml(f.initials)}</span>
            <div>
              <h6 class="fw-bold mb-0">${escapeHtml(f.name)}</h6>
              <div class="small text-muted">${escapeHtml(f.title)}</div>
            </div>
          </div>
          <p class="small text-muted mb-3 flex-grow-1">${escapeHtml(f.bio.slice(0, 115))}...</p>
          <div class="d-flex flex-wrap gap-1 mb-3">
            ${f.skills.slice(0, 3).map((s) => `<span class="fh-skill-tag">${escapeHtml(s)}</span>`).join("")}
          </div>
          <div class="pt-3 border-top d-flex justify-content-between align-items-center">
            <div>
              <span class="fh-price">$${f.rate}/hr</span>
              <span class="ms-2 small fh-stars"><i class="bi bi-star-fill"></i> ${f.rating.toFixed(1)}</span>
            </div>
            <a href="#freelancer/${encodeURIComponent(f.username)}" class="btn btn-sm btn-outline-primary">View Profile</a>
          </div>
        </div>
      </div>`
    ).join("");

    return `
      <!-- Hero Section -->
      <section class="fh-hero">
        <div class="fh-hero-grid"></div>
        <div class="container position-relative">
          <div class="row align-items-center g-5">
            <div class="col-lg-7">
              <div class="fh-eyebrow mb-3">
                <i class="bi bi-patch-check-fill"></i>
                Trusted by ambitious teams &amp; independent talent
              </div>
              <h1 class="fh-hero-title mb-3">
                Hire verified talent. Ship <span>exceptional</span> projects faster.
              </h1>
              <p class="lead text-secondary mb-4 pe-lg-5" style="font-size: 1.08rem;">
                Connect with skilled developers, designers, writers, and strategists—or discover high-value freelance projects tailored to your craft.
              </p>

              <form id="fh-hero-search" class="fh-search-shell mb-4">
                <div class="row g-2 align-items-center">
                  <div class="col-md d-flex align-items-center ps-3">
                    <i class="bi bi-search text-muted fs-5 me-2"></i>
                    <input type="text" id="fh-hero-q" class="form-control form-control-lg" placeholder="Search by project title or skill (e.g. Django, UI/UX)..." aria-label="Search projects" />
                  </div>
                  <div class="col-md-auto">
                    <button type="submit" class="btn btn-primary btn-lg w-100 px-4">Search Projects</button>
                  </div>
                </div>
              </form>

              <div class="d-flex flex-wrap align-items-center gap-3">
                <a href="#jobs" class="btn btn-dark btn-lg px-4"><i class="bi bi-compass me-2"></i>Explore Projects</a>
                <a href="#register?role=FREELANCER" class="btn btn-outline-primary btn-lg px-4"><i class="bi bi-person-plus me-2"></i>Join as Freelancer</a>
              </div>

              <div class="d-flex flex-wrap align-items-center gap-2 mt-4 small text-muted">
                <span class="fw-semibold text-dark">Trending:</span>
                <a href="#jobs?q=Python" class="fh-skill-tag">Python</a>
                <a href="#jobs?q=Django" class="fh-skill-tag">Django</a>
                <a href="#jobs?q=UI" class="fh-skill-tag">UI Design</a>
                <a href="#jobs?q=SEO" class="fh-skill-tag">SEO</a>
              </div>
            </div>

            <div class="col-lg-5 fh-hero-visual">
              <div class="fh-showcase-card">
                <div class="d-flex justify-content-between align-items-center mb-3">
                  <span class="badge bg-success-soft px-3 py-2 rounded-pill fw-semibold">
                    <i class="bi bi-circle-fill me-1" style="font-size: 0.5rem;"></i>Active Contract
                  </span>
                  <span class="fh-price fs-5">$4,800</span>
                </div>
                <h5 class="fw-bold mb-2">SaaS Analytics Dashboard Build</h5>
                <p class="small text-muted mb-3">
                  Full-stack Django marketplace platform with client messaging, invoicing, and reporting.
                </p>
                <div class="d-flex gap-2 flex-wrap mb-4">
                  <span class="fh-skill-tag">Python</span>
                  <span class="fh-skill-tag">Django</span>
                  <span class="fh-skill-tag">Bootstrap 5</span>
                </div>
                <div class="p-3 rounded-3 bg-light border d-flex align-items-center justify-content-between">
                  <div class="d-flex align-items-center gap-3">
                    <span class="fh-avatar fh-avatar-sm fh-avatar-blue">AR</span>
                    <div>
                      <div class="fw-semibold small">Alex Rivera</div>
                      <div class="text-muted" style="font-size: 0.78rem;">Senior Django Architect</div>
                    </div>
                  </div>
                  <div class="text-end">
                    <div class="fh-stars small"><i class="bi bi-star-fill"></i> 5.0</div>
                    <div class="text-muted" style="font-size: 0.75rem;">Milestone 3/3</div>
                  </div>
                </div>
              </div>

              <div class="row g-3 mt-1">
                <div class="col-6">
                  <div class="fh-float-badge d-flex align-items-center gap-2">
                    <i class="bi bi-shield-check text-success fs-4"></i>
                    <div>
                      <div class="fw-bold small">Protected Deals</div>
                      <div class="text-muted" style="font-size: 0.75rem;">Clear contracts</div>
                    </div>
                  </div>
                </div>
                <div class="col-6">
                  <div class="fh-float-badge d-flex align-items-center gap-2">
                    <i class="bi bi-lightning-charge-fill text-primary fs-4"></i>
                    <div>
                      <div class="fw-bold small">Fast Proposals</div>
                      <div class="text-muted" style="font-size: 0.75rem;">Bids in minutes</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- Popular Categories -->
      <section class="fh-section">
        <div class="container">
          <div class="d-flex flex-column flex-md-row justify-content-between align-items-md-end mb-4 gap-3">
            <div>
              <h2 class="fh-section-title mb-2">Popular Categories</h2>
              <p class="text-muted mb-0">Explore high-demand disciplines across every stage of your business.</p>
            </div>
            <a href="#categories" class="btn btn-outline-primary">View All Categories <i class="bi bi-arrow-right ms-1"></i></a>
          </div>
          <div class="row g-3">${categoriesHtml}</div>
        </div>
      </section>

      <!-- Featured Projects -->
      <section class="fh-section fh-section-alt">
        <div class="container">
          <div class="d-flex flex-column flex-md-row justify-content-between align-items-md-end mb-4 gap-3">
            <div>
              <h2 class="fh-section-title mb-2">Featured Projects</h2>
              <p class="text-muted mb-0">Fresh opportunities posted by verified clients ready to hire.</p>
            </div>
            <a href="#jobs" class="btn btn-outline-primary">Browse All Jobs <i class="bi bi-arrow-right ms-1"></i></a>
          </div>
          <div class="row g-4">${projectsHtml}</div>
        </div>
      </section>

      <!-- Top Freelancers -->
      <section class="fh-section">
        <div class="container">
          <div class="d-flex flex-column flex-md-row justify-content-between align-items-md-end mb-4 gap-3">
            <div>
              <h2 class="fh-section-title mb-2">Top Freelancers</h2>
              <p class="text-muted mb-0">Experienced independent professionals rated highly by clients.</p>
            </div>
            <a href="#freelancers" class="btn btn-outline-primary">Explore Talent <i class="bi bi-arrow-right ms-1"></i></a>
          </div>
          <div class="row g-4">${freelancersHtml}</div>
        </div>
      </section>

      <!-- How It Works -->
      <section class="fh-section fh-section-alt">
        <div class="container">
          <div class="text-center mx-auto mb-5" style="max-width: 640px;">
            <h2 class="fh-section-title mb-2">How FreelanceHub Works</h2>
            <p class="text-muted mb-0">A straightforward workflow from project idea to signed-off delivery.</p>
          </div>
          <div class="row g-4">
            <div class="col-md-6 col-lg-3"><div class="fh-card p-4 h-100"><div class="fh-step-number mb-3">1</div><h5 class="fw-bold mb-2">Post a Project</h5><p class="small text-muted mb-0">Outline deliverables, required skills, budget range, and timeline in minutes.</p></div></div>
            <div class="col-md-6 col-lg-3"><div class="fh-card p-4 h-100"><div class="fh-step-number mb-3">2</div><h5 class="fw-bold mb-2">Review Proposals</h5><p class="small text-muted mb-0">Compare bids, cover letters, portfolios, and verified client ratings side by side.</p></div></div>
            <div class="col-md-6 col-lg-3"><div class="fh-card p-4 h-100"><div class="fh-step-number mb-3">3</div><h5 class="fw-bold mb-2">Collaborate &amp; Track</h5><p class="small text-muted mb-0">Message privately, share files, review submissions, and request revisions in one workspace.</p></div></div>
            <div class="col-md-6 col-lg-3"><div class="fh-card p-4 h-100"><div class="fh-step-number mb-3">4</div><h5 class="fw-bold mb-2">Approve &amp; Review</h5><p class="small text-muted mb-0">Sign off on completed work and exchange transparent 5-star reviews.</p></div></div>
          </div>
        </div>
      </section>

      <!-- Stats & Why Choose -->
      <section class="fh-section">
        <div class="container">
          <div class="fh-stats-band mb-5">
            <div class="row g-4 text-center">
              <div class="col-6 col-md-3"><div class="fh-stats-value">1,240+</div><div class="small mt-1" style="color: #94a3b8;">Projects Posted</div></div>
              <div class="col-6 col-md-3"><div class="fh-stats-value">4,850+</div><div class="small mt-1" style="color: #94a3b8;">Active Freelancers</div></div>
              <div class="col-6 col-md-3"><div class="fh-stats-value">920+</div><div class="small mt-1" style="color: #94a3b8;">Hiring Clients</div></div>
              <div class="col-6 col-md-3"><div class="fh-stats-value">3,180+</div><div class="small mt-1" style="color: #94a3b8;">Contracts Completed</div></div>
            </div>
          </div>
          <div class="row g-4">
            <div class="col-md-4"><div class="fh-card p-4 h-100"><div class="fh-category-icon mb-3"><i class="bi bi-shield-lock"></i></div><h5 class="fw-bold mb-2">Role-Based Security</h5><p class="small text-muted mb-0">Protected dashboards, CSRF verification, validated uploads, and encrypted Django authentication.</p></div></div>
            <div class="col-md-4"><div class="fh-card p-4 h-100"><div class="fh-category-icon mb-3"><i class="bi bi-chat-square-text"></i></div><h5 class="fw-bold mb-2">Direct Communication</h5><p class="small text-muted mb-0">Private messaging threads tied to projects with unread indicators and instant notifications.</p></div></div>
            <div class="col-md-4"><div class="fh-card p-4 h-100"><div class="fh-category-icon mb-3"><i class="bi bi-award"></i></div><h5 class="fw-bold mb-2">Verified Reviews</h5><p class="small text-muted mb-0">Only participants on completed contracts can leave reviews, ensuring authentic reputation scores.</p></div></div>
          </div>
        </div>
      </section>

      <!-- Testimonials -->
      <section class="fh-section fh-section-alt">
        <div class="container">
          <div class="text-center mx-auto mb-5" style="max-width: 600px;">
            <h2 class="fh-section-title mb-2">Trusted by Clients &amp; Talent</h2>
            <p class="text-muted mb-0">See how teams ship faster and freelancers grow their careers on FreelanceHub.</p>
          </div>
          <div class="row g-4">
            <div class="col-md-4"><div class="fh-card p-4 h-100"><div class="fh-stars mb-2"><i class="bi bi-star-fill"></i><i class="bi bi-star-fill"></i><i class="bi bi-star-fill"></i><i class="bi bi-star-fill"></i><i class="bi bi-star-fill"></i></div><p class="text-secondary mb-4">"We posted our Django portal brief on Monday and hired an exceptional developer within 48 hours. Communication and revision tracking were effortless."</p><div class="d-flex align-items-center gap-3"><span class="fh-avatar fh-avatar-sm fh-avatar-slate">MP</span><div><div class="fw-bold small">Maya Patel</div><div class="text-muted" style="font-size: 0.78rem;">Founder, BrightStack Ops</div></div></div></div></div>
            <div class="col-md-4"><div class="fh-card p-4 h-100"><div class="fh-stars mb-2"><i class="bi bi-star-fill"></i><i class="bi bi-star-fill"></i><i class="bi bi-star-fill"></i><i class="bi bi-star-fill"></i><i class="bi bi-star-fill"></i></div><p class="text-secondary mb-4">"The structured proposal and contract dashboard keeps all my active engagements organized. Clients appreciate the clean deliverable review flow."</p><div class="d-flex align-items-center gap-3"><span class="fh-avatar fh-avatar-sm fh-avatar-green">DC</span><div><div class="fw-bold small">Daniel Chen</div><div class="text-muted" style="font-size: 0.78rem;">Independent Product Designer</div></div></div></div></div>
            <div class="col-md-4"><div class="fh-card p-4 h-100"><div class="fh-stars mb-2"><i class="bi bi-star-fill"></i><i class="bi bi-star-fill"></i><i class="bi bi-star-fill"></i><i class="bi bi-star-fill"></i><i class="bi bi-star-fill"></i></div><p class="text-secondary mb-4">"Having verified contract reviews and portfolio items in one place made it easy to shortlist three senior specialists with confidence."</p><div class="d-flex align-items-center gap-3"><span class="fh-avatar fh-avatar-sm fh-avatar-indigo">SO</span><div><div class="fw-bold small">Sofia Orozco</div><div class="text-muted" style="font-size: 0.78rem;">Head of Marketing, Northwave</div></div></div></div></div>
          </div>
        </div>
      </section>

      <!-- FAQ -->
      <section class="fh-section">
        <div class="container">
          <div class="row g-5 align-items-start">
            <div class="col-lg-4">
              <h2 class="fh-section-title mb-2">Frequently Asked Questions</h2>
              <p class="text-muted mb-3">Quick answers about getting started, hiring safely, and managing contracts.</p>
              <a href="#faq" class="btn btn-outline-primary">Read Full FAQ</a>
            </div>
            <div class="col-lg-8">
              <div class="accordion fh-accordion" id="homeFaq">
                <div class="accordion-item"><h2 class="accordion-header"><button class="accordion-button" type="button" data-bs-toggle="collapse" data-bs-target="#hfaq1">How do I get started as a freelancer or client?</button></h2><div id="hfaq1" class="accordion-collapse collapse show" data-bs-parent="#homeFaq"><div class="accordion-body text-muted">Click Register, choose either Freelancer or Client, and complete your profile. Freelancers can browse projects and submit bids, while clients can publish project briefs right away.</div></div></div>
                <div class="accordion-item"><h2 class="accordion-header"><button class="accordion-button collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#hfaq2">How does the proposal and contract process work?</button></h2><div id="hfaq2" class="accordion-collapse collapse" data-bs-parent="#homeFaq"><div class="accordion-body text-muted">Freelancers submit proposals with a proposed budget, estimated delivery time, and cover letter. When a client accepts a proposal, FreelanceHub creates a contract and opens the work submission workflow.</div></div></div>
                <div class="accordion-item"><h2 class="accordion-header"><button class="accordion-button collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#hfaq3">Can clients request revisions on submitted work?</button></h2><div id="hfaq3" class="accordion-collapse collapse" data-bs-parent="#homeFaq"><div class="accordion-body text-muted">Yes. Clients can either approve a deliverable to complete the contract or request structured revisions until final approval.</div></div></div>
                <div class="accordion-item"><h2 class="accordion-header"><button class="accordion-button collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#hfaq4">How are ratings and reviews verified?</button></h2><div id="hfaq4" class="accordion-collapse collapse" data-bs-parent="#homeFaq"><div class="accordion-body text-muted">Both clients and freelancers can submit one mutual 1–5 star review strictly after a contract reaches Completed status.</div></div></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- Newsletter -->
      <section class="pb-5">
        <div class="container">
          <div class="fh-newsletter">
            <div class="row align-items-center g-4">
              <div class="col-lg-6">
                <h2 class="fw-bold text-white mb-2">Stay ahead of new opportunities</h2>
                <p class="mb-0" style="color: #cbd5e1;">Get weekly digests of featured freelance projects, hiring tips, and marketplace updates.</p>
              </div>
              <div class="col-lg-6">
                <form class="fh-newsletter-form" novalidate>
                  <div class="input-group input-group-lg">
                    <input type="email" class="form-control border-0" placeholder="Enter your email address" required />
                    <button class="btn btn-primary px-4" type="submit">Subscribe</button>
                  </div>
                  <span class="fh-newsletter-feedback small d-none"></span>
                </form>
              </div>
            </div>
          </div>
        </div>
      </section>`;
  }

  function renderLoginView() {
    return `
      <section class="fh-auth-wrapper">
        <div class="container">
          <div class="row justify-content-center">
            <div class="col-lg-10 col-xl-9">
              <div class="fh-auth-card row g-0">
                <div class="col-md-5 fh-auth-aside d-none d-md-flex flex-column justify-content-between">
                  <div>
                    <a class="fh-brand text-white mb-4 d-inline-flex" href="#home">
                      <span class="fh-brand-mark"><i class="bi bi-briefcase-fill"></i></span>
                      <span>Freelance<span class="text-primary">Hub</span></span>
                    </a>
                    <h3 class="text-white fw-bold mt-3 mb-3">Welcome back to your workspace</h3>
                    <p class="small mb-0" style="color: #cbd5e1;">Sign in to manage projects, review proposals, exchange messages, and track contracts securely.</p>
                  </div>
                  <div class="pt-4 border-top" style="border-color: rgba(255,255,255,0.12) !important;">
                    <div class="d-flex align-items-center gap-2 small mb-2"><i class="bi bi-shield-check text-success"></i> Encrypted Django authentication</div>
                    <div class="d-flex align-items-center gap-2 small"><i class="bi bi-check2-circle text-primary"></i> Role-specific dashboards</div>
                  </div>
                </div>
                <div class="col-md-7 p-4 p-lg-5">
                  <h2 class="fw-bold mb-1">Sign in</h2>
                  <p class="text-muted small mb-4">Don't have an account? <a href="#register" class="fw-semibold text-primary">Create one free</a></p>
                  <div id="fh-login-error" class="alert alert-danger border-0 small d-none"></div>
                  <form id="fh-login-form" novalidate>
                    <div class="mb-3">
                      <label class="form-label" for="login-username">Username or Email</label>
                      <input type="text" id="login-username" class="form-control" placeholder="Enter your username or email" required />
                    </div>
                    <div class="mb-3">
                      <div class="d-flex justify-content-between align-items-center">
                        <label class="form-label" for="login-password">Password</label>
                        <a href="#help" class="small text-primary mb-1">Forgot password?</a>
                      </div>
                      <div class="input-group">
                        <input type="password" id="login-password" class="form-control" placeholder="Enter your password" required />
                        <button class="btn btn-outline-secondary" type="button" data-toggle-password="login-password" aria-label="Toggle password"><i class="bi bi-eye"></i></button>
                      </div>
                    </div>
                    <div class="form-check mb-4">
                      <input type="checkbox" id="login-remember" class="form-check-input" checked />
                      <label class="form-check-label small text-secondary" for="login-remember">Keep me signed in</label>
                    </div>
                    <button type="submit" class="btn btn-primary w-100 btn-lg">Sign In <i class="bi bi-arrow-right ms-1"></i></button>
                  </form>
                  <div class="mt-4 pt-3 border-top small text-muted">
                    Preview note: Register a new Freelancer or Client account to test login and role dashboards live.
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>`;
  }

  function renderRegisterView(params) {
    const preRole = params.get("role") === "CLIENT" ? "CLIENT" : "FREELANCER";
    return `
      <section class="fh-auth-wrapper">
        <div class="container">
          <div class="row justify-content-center">
            <div class="col-lg-10 col-xl-9">
              <div class="fh-auth-card row g-0">
                <div class="col-md-4 fh-auth-aside d-none d-md-flex flex-column justify-content-between">
                  <div>
                    <a class="fh-brand text-white mb-4 d-inline-flex" href="#home">
                      <span class="fh-brand-mark"><i class="bi bi-briefcase-fill"></i></span>
                      <span>Freelance<span class="text-primary">Hub</span></span>
                    </a>
                    <h3 class="text-white fw-bold mt-3 mb-3">Join the marketplace built for results</h3>
                    <p class="small" style="color: #cbd5e1;">Create a free account as a Freelancer to bid on projects, or as a Client to hire vetted experts.</p>
                  </div>
                  <div class="small" style="color: #cbd5e1;">
                    <div class="mb-2"><i class="bi bi-check-circle-fill text-success me-2"></i>Free profile &amp; portfolio</div>
                    <div class="mb-2"><i class="bi bi-check-circle-fill text-success me-2"></i>Private messaging &amp; alerts</div>
                    <div><i class="bi bi-check-circle-fill text-success me-2"></i>Structured contracts &amp; reviews</div>
                  </div>
                </div>
                <div class="col-md-8 p-4 p-lg-5">
                  <h2 class="fw-bold mb-1">Create your account</h2>
                  <p class="text-muted small mb-4">Already registered? <a href="#login" class="fw-semibold text-primary">Sign in</a></p>
                  <div id="fh-register-error" class="alert alert-danger border-0 small d-none"></div>
                  <form id="fh-register-form" novalidate>
                    <div class="mb-4">
                      <label class="form-label d-block">I want to join as</label>
                      <div class="row g-2">
                        <div class="col-6">
                          <input type="radio" class="btn-check" name="role" id="role-freelancer" value="FREELANCER" ${preRole === "FREELANCER" ? "checked" : ""} />
                          <label for="role-freelancer" class="fh-role-option ${preRole === "FREELANCER" ? "active" : ""}">
                            <div class="d-flex align-items-center gap-2 mb-1"><i class="bi bi-laptop text-primary fs-5"></i><span class="fw-bold small">Freelancer</span></div>
                            <div class="text-muted" style="font-size: 0.78rem;">Find work &amp; submit bids</div>
                          </label>
                        </div>
                        <div class="col-6">
                          <input type="radio" class="btn-check" name="role" id="role-client" value="CLIENT" ${preRole === "CLIENT" ? "checked" : ""} />
                          <label for="role-client" class="fh-role-option ${preRole === "CLIENT" ? "active" : ""}">
                            <div class="d-flex align-items-center gap-2 mb-1"><i class="bi bi-building text-primary fs-5"></i><span class="fw-bold small">Client</span></div>
                            <div class="text-muted" style="font-size: 0.78rem;">Post projects &amp; hire talent</div>
                          </label>
                        </div>
                      </div>
                    </div>
                    <div class="row g-3 mb-3">
                      <div class="col-sm-6"><label class="form-label" for="reg-first">First Name</label><input type="text" id="reg-first" class="form-control" placeholder="First name" required /></div>
                      <div class="col-sm-6"><label class="form-label" for="reg-last">Last Name</label><input type="text" id="reg-last" class="form-control" placeholder="Last name" required /></div>
                    </div>
                    <div class="row g-3 mb-3">
                      <div class="col-sm-6"><label class="form-label" for="reg-username">Username</label><input type="text" id="reg-username" class="form-control" placeholder="Choose a username" required /></div>
                      <div class="col-sm-6"><label class="form-label" for="reg-email">Email Address</label><input type="email" id="reg-email" class="form-control" placeholder="you@example.com" required /></div>
                    </div>
                    <div class="row g-3 mb-3">
                      <div class="col-sm-6">
                        <label class="form-label" for="reg-password">Password</label>
                        <div class="input-group">
                          <input type="password" id="reg-password" class="form-control" placeholder="Min. 8 characters" required />
                          <button class="btn btn-outline-secondary" type="button" data-toggle-password="reg-password"><i class="bi bi-eye"></i></button>
                        </div>
                      </div>
                      <div class="col-sm-6">
                        <label class="form-label" for="reg-password2">Confirm Password</label>
                        <div class="input-group">
                          <input type="password" id="reg-password2" class="form-control" placeholder="Repeat password" required />
                          <button class="btn btn-outline-secondary" type="button" data-toggle-password="reg-password2"><i class="bi bi-eye"></i></button>
                        </div>
                      </div>
                    </div>
                    <div class="form-check mb-4">
                      <input type="checkbox" id="reg-terms" class="form-check-input" required />
                      <label class="form-check-label small text-secondary" for="reg-terms">
                        I agree to the <a href="#terms" class="text-primary">Terms &amp; Conditions</a> and <a href="#privacy" class="text-primary">Privacy Policy</a>.
                      </label>
                    </div>
                    <button type="submit" class="btn btn-primary w-100 btn-lg">Create Free Account <i class="bi bi-arrow-right ms-1"></i></button>
                  </form>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>`;
  }

  function renderJobsView(params) {
    const user = getCurrentUser();
    const q = (params.get("q") || "").trim().toLowerCase();
    const cat = params.get("category") || "";
    const type = params.get("type") || "";
    const exp = params.get("experience") || "";
    const minB = params.get("min_budget") ? Number(params.get("min_budget")) : null;
    const maxB = params.get("max_budget") ? Number(params.get("max_budget")) : null;
    const sort = params.get("sort") || "newest";

    let filtered = getAllProjects().filter((p) => {
      if ((p.status || "OPEN") !== "OPEN") return false;
      if (q && !(p.title + " " + p.description + " " + (p.skills || []).join(" ") + " " + p.categoryName).toLowerCase().includes(q)) return false;
      if (cat && p.category !== cat) return false;
      if (type && p.type !== type) return false;
      if (exp && p.experience !== exp) return false;
      if (minB !== null && !Number.isNaN(minB) && p.maxBudget < minB) return false;
      if (maxB !== null && !Number.isNaN(maxB) && p.minBudget > maxB) return false;
      return true;
    });

    if (sort === "budget_high") filtered.sort((a, b) => b.maxBudget - a.maxBudget);
    else if (sort === "budget_low") filtered.sort((a, b) => a.minBudget - b.minBudget);
    else if (sort === "most_bids") filtered.sort((a, b) => (b.proposals || 0) - (a.proposals || 0));

    const cards = filtered.length
      ? filtered
          .map(
            (p) => `
          <div class="col-md-6 col-lg-4">
            <div class="fh-card fh-card-hover p-4 h-100 d-flex flex-column">
              <div class="d-flex justify-content-between mb-2">
                <span class="badge bg-primary-soft">${escapeHtml(p.categoryName)}</span>
                <span class="badge bg-light text-dark border">${escapeHtml(p.experienceLabel)}</span>
              </div>
              <h5 class="fw-bold mb-2"><a href="#project/${encodeURIComponent(p.slug)}" class="text-dark">${escapeHtml(p.title)}</a></h5>
              <p class="small text-muted flex-grow-1">${escapeHtml(p.description.slice(0, 120))}...</p>
              <div class="d-flex flex-wrap gap-1 mb-3">${(p.skills || []).slice(0, 4).map((s) => `<span class="fh-skill-tag">${escapeHtml(s)}</span>`).join("")}</div>
              <div class="pt-3 border-top d-flex justify-content-between align-items-center">
                <div><div class="fh-price">${escapeHtml(p.budget)}</div><div class="small text-muted">${p.proposals || 0} bids &bull; ${escapeHtml(p.typeLabel)}</div></div>
                <a href="#project/${encodeURIComponent(p.slug)}" class="btn btn-sm btn-primary">Details</a>
              </div>
            </div>
          </div>`
          )
          .join("")
      : `<div class="col-12"><div class="fh-card p-5 text-center text-muted">No matching open projects found. Try clearing filters.</div></div>`;

    return `
      <section class="fh-section">
        <div class="container">
          <div class="d-flex flex-column flex-md-row justify-content-between align-items-md-end mb-4 gap-3">
            <div>
              <h1 class="fw-bold mb-1">Browse Open Projects</h1>
              <p class="text-muted mb-0">Showing ${filtered.length} open project${filtered.length === 1 ? "" : "s"}.</p>
            </div>
            ${
              user && user.role === "CLIENT"
                ? `<div class="d-flex gap-2"><a href="#my-projects" class="btn btn-outline-secondary">My Projects</a><a href="#projects/create" class="btn btn-primary"><i class="bi bi-plus-lg me-1"></i>Post Project</a></div>`
                : ""
            }
          </div>
          <div class="fh-card p-3 p-md-4 mb-4">
            <form id="fh-jobs-filter" class="row g-2 align-items-end">
              <div class="col-md-4"><label class="form-label">Search</label><input type="text" id="jf-q" value="${escapeHtml(params.get("q") || "")}" class="form-control" placeholder="Title, skill, keyword..." /></div>
              <div class="col-6 col-md-2"><label class="form-label">Category</label><select id="jf-cat" class="form-select"><option value="">All</option>${CATEGORIES.map((c) => `<option value="${c.slug}" ${cat === c.slug ? "selected" : ""}>${escapeHtml(c.name)}</option>`).join("")}</select></div>
              <div class="col-6 col-md-2"><label class="form-label">Type</label><select id="jf-type" class="form-select"><option value="">Any</option><option value="FIXED" ${type === "FIXED" ? "selected" : ""}>Fixed Price</option><option value="HOURLY" ${type === "HOURLY" ? "selected" : ""}>Hourly</option></select></div>
              <div class="col-6 col-md-2"><label class="form-label">Experience</label><select id="jf-exp" class="form-select"><option value="">Any</option><option value="ENTRY" ${exp === "ENTRY" ? "selected" : ""}>Entry Level</option><option value="INTERMEDIATE" ${exp === "INTERMEDIATE" ? "selected" : ""}>Intermediate</option><option value="EXPERT" ${exp === "EXPERT" ? "selected" : ""}>Expert</option></select></div>
              <div class="col-6 col-md-2"><label class="form-label">Sort By</label><select id="jf-sort" class="form-select"><option value="newest" ${sort === "newest" ? "selected" : ""}>Newest</option><option value="budget_high" ${sort === "budget_high" ? "selected" : ""}>Highest Budget</option><option value="budget_low" ${sort === "budget_low" ? "selected" : ""}>Lowest Budget</option><option value="most_bids" ${sort === "most_bids" ? "selected" : ""}>Most Bids</option></select></div>
              <div class="col-6 col-md-2"><label class="form-label">Min Budget ($)</label><input type="number" id="jf-min" value="${escapeHtml(params.get("min_budget") || "")}" class="form-control" min="0" placeholder="0" /></div>
              <div class="col-6 col-md-2"><label class="form-label">Max Budget ($)</label><input type="number" id="jf-max" value="${escapeHtml(params.get("max_budget") || "")}" class="form-control" min="0" placeholder="Any" /></div>
              <div class="col-md-8 d-flex justify-content-md-end gap-2 mt-2 mt-md-0">
                <a href="#jobs" class="btn btn-outline-secondary">Reset</a>
                <button type="submit" class="btn btn-primary px-4"><i class="bi bi-funnel me-1"></i>Apply Filters</button>
              </div>
            </form>
          </div>
          <div class="row g-4">${cards}</div>
        </div>
      </section>`;
  }

  function renderProjectDetailView(slug) {
    const p = getAllProjects().find((item) => item.slug === slug);
    if (!p) return `<section class="fh-section"><div class="container"><div class="fh-card p-5 text-center"><h4>Project not found</h4><a href="#jobs" class="btn btn-primary mt-3">Back to Projects</a></div></div></section>`;
    const user = getCurrentUser();
    const isOwner = Boolean(user && p.ownerUsername && p.ownerUsername === user.username);
    const status = p.status || "OPEN";
    const statusBadge =
      status === "OPEN" ? "bg-success-soft" : status === "DRAFT" ? "bg-warning-soft" : status === "IN_PROGRESS" ? "bg-primary-soft" : "bg-light text-dark border";
    const totalBids = getProposalCountFor(p.slug, p.proposals);
    const existingBid =
      user && user.role === "FREELANCER"
        ? loadProposals().find((pr) => pr.projectSlug === p.slug && pr.freelancerUsername === user.username)
        : null;

    return `
      <section class="fh-section">
        <div class="container">
          <a href="${isOwner ? "#my-projects" : "#jobs"}" class="small text-primary fw-semibold d-inline-flex align-items-center gap-1 mb-3"><i class="bi bi-arrow-left"></i>Back to ${isOwner ? "My Projects" : "Projects"}</a>
          <div class="row g-4">
            <div class="col-lg-8">
              <div class="fh-card p-4 p-lg-5">
                <div class="d-flex flex-wrap gap-2 mb-3">
                  <span class="badge bg-primary-soft">${escapeHtml(p.categoryName)}</span>
                  <span class="badge ${statusBadge}">${escapeHtml(status)}</span>
                  <span class="badge bg-light text-dark border">${escapeHtml(p.typeLabel)}</span>
                  <span class="badge bg-light text-dark border">${escapeHtml(p.experienceLabel)}</span>
                </div>
                <h1 class="fw-bold mb-3">${escapeHtml(p.title)}</h1>
                <p class="text-secondary mb-4" style="white-space: pre-line;">${escapeHtml(p.description)}</p>
                <h6 class="fw-bold mb-2">Required Skills</h6>
                <div class="d-flex flex-wrap gap-2">${(p.skills || []).length ? p.skills.map((s) => `<span class="fh-skill-tag">${escapeHtml(s)}</span>`).join("") : '<span class="small text-muted">No specific skills listed.</span>'}</div>
              </div>
            </div>
            <div class="col-lg-4">
              <div class="fh-card p-4 mb-3">
                <div class="small text-muted mb-1">Project Budget</div>
                <div class="fh-price fs-3 mb-3">${escapeHtml(p.budget)}</div>
                <div class="d-flex justify-content-between small py-2 border-top"><span class="text-muted">Proposals</span><span class="fw-semibold">${totalBids}</span></div>
                <div class="d-flex justify-content-between small py-2 border-top"><span class="text-muted">Deadline</span><span class="fw-semibold">${escapeHtml(p.deadline || "Flexible")}</span></div>
                <div class="mt-3 d-flex flex-column gap-2">
                  ${
                    isOwner
                      ? `<a href="#project-proposals/${encodeURIComponent(p.slug)}" class="btn btn-primary w-100"><i class="bi bi-people me-1"></i>Review Proposals (${totalBids})</a>
                         ${status !== "COMPLETED" && status !== "CANCELLED" ? `<a href="#projects/edit/${encodeURIComponent(p.slug)}" class="btn btn-outline-primary w-100"><i class="bi bi-pencil me-1"></i>Edit Project</a>` : ""}
                         ${status === "OPEN" || status === "DRAFT" || status === "CLOSED" ? `<button type="button" class="btn ${status === "OPEN" ? "btn-outline-warning" : "btn-outline-success"} w-100" data-proj-toggle="${escapeHtml(p.slug)}">
                           <i class="bi ${status === "OPEN" ? "bi-lock" : "bi-broadcast"} me-1"></i>${status === "OPEN" ? "Close Project" : "Publish Project"}
                         </button>` : ""}
                         ${status !== "IN_PROGRESS" ? `<button type="button" class="btn btn-outline-danger w-100" data-proj-delete="${escapeHtml(p.slug)}"><i class="bi bi-trash me-1"></i>Delete Project</button>` : ""}`
                      : !user
                      ? `<a href="#login" class="btn btn-primary w-100">Login to Submit Proposal</a>`
                      : user.role === "FREELANCER"
                      ? existingBid
                        ? `<a href="#my-proposals" class="btn btn-outline-primary w-100"><i class="bi bi-file-earmark-check me-1"></i>View My Proposal (${escapeHtml(existingBid.status)})</a>`
                        : status === "OPEN"
                        ? `<a href="#proposals/submit/${encodeURIComponent(p.slug)}" class="btn btn-primary w-100"><i class="bi bi-send me-1"></i>Submit a Proposal</a>`
                        : `<span class="badge bg-light text-dark border py-2 text-center">Not accepting proposals</span>`
                      : `<a href="#dashboard" class="btn btn-outline-secondary w-100">Client Dashboard</a>`
                  }
                </div>
              </div>
              <div class="fh-card p-4">
                <div class="small text-muted mb-2">Posted by</div>
                <div class="d-flex align-items-center gap-3">
                  <span class="fh-avatar fh-avatar-sm fh-avatar-slate">${escapeHtml((p.client || "C").charAt(0))}</span>
                  <div><div class="fw-bold">${escapeHtml(p.client)}</div><div class="small text-muted">Verified Client</div></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>`;
  }

  function renderProjectFormView(editSlug) {
    const user = getCurrentUser();
    if (!user || user.role !== "CLIENT") {
      showFlash("Only Client accounts can create or edit projects.", "warning");
      navigate(user ? "#dashboard" : "#login");
      return "";
    }
    const existing = editSlug ? loadCustomProjects().find((p) => p.slug === editSlug && p.ownerUsername === user.username) : null;
    if (editSlug && !existing) {
      showFlash("Project not found or you do not own this listing.", "danger");
      navigate("#my-projects");
      return "";
    }
    return `
      <section class="fh-section">
        <div class="container" style="max-width: 860px;">
          <a href="#my-projects" class="small text-primary fw-semibold d-inline-flex align-items-center gap-1 mb-3"><i class="bi bi-arrow-left"></i>Back to My Posted Projects</a>
          <div class="fh-card p-4 p-lg-5">
            <h2 class="fw-bold mb-1">${existing ? "Edit Project" : "Post a New Project"}</h2>
            <p class="text-muted small mb-4">Define clear scope, budget range, and timeline to attract strong proposals.</p>
            <div id="fh-proj-err" class="alert alert-danger border-0 small d-none"></div>
            <form id="fh-project-form" data-edit-slug="${existing ? escapeHtml(existing.slug) : ""}" novalidate>
              <div class="mb-3">
                <label class="form-label" for="pf-title">Project Title</label>
                <input type="text" id="pf-title" class="form-control" value="${existing ? escapeHtml(existing.title) : ""}" placeholder="e.g., Build a Responsive Django E-Commerce Store" required />
              </div>
              <div class="row g-3 mb-3">
                <div class="col-md-6">
                  <label class="form-label" for="pf-cat">Category</label>
                  <select id="pf-cat" class="form-select">${CATEGORIES.map((c) => `<option value="${c.slug}" ${existing && existing.category === c.slug ? "selected" : ""}>${escapeHtml(c.name)}</option>`).join("")}</select>
                </div>
                <div class="col-md-6">
                  <label class="form-label" for="pf-status">Visibility / Status</label>
                  <select id="pf-status" class="form-select">
                    <option value="OPEN" ${!existing || existing.status === "OPEN" ? "selected" : ""}>Publish Immediately (Open)</option>
                    <option value="DRAFT" ${existing && existing.status === "DRAFT" ? "selected" : ""}>Save as Draft</option>
                    ${existing ? `<option value="CLOSED" ${existing.status === "CLOSED" ? "selected" : ""}>Closed</option>` : ""}
                  </select>
                </div>
              </div>
              <div class="mb-3">
                <label class="form-label" for="pf-desc">Description</label>
                <textarea id="pf-desc" class="form-control" rows="5" placeholder="Describe goals, deliverables, and expectations (min. 30 chars)..." required>${existing ? escapeHtml(existing.description) : ""}</textarea>
              </div>
              <div class="row g-3 mb-3">
                <div class="col-md-6">
                  <label class="form-label" for="pf-type">Project Type</label>
                  <select id="pf-type" class="form-select">
                    <option value="FIXED" ${!existing || existing.type === "FIXED" ? "selected" : ""}>Fixed Price</option>
                    <option value="HOURLY" ${existing && existing.type === "HOURLY" ? "selected" : ""}>Hourly</option>
                  </select>
                </div>
                <div class="col-md-6">
                  <label class="form-label" for="pf-exp">Experience Level</label>
                  <select id="pf-exp" class="form-select">
                    <option value="ENTRY" ${existing && existing.experience === "ENTRY" ? "selected" : ""}>Entry Level</option>
                    <option value="INTERMEDIATE" ${!existing || existing.experience === "INTERMEDIATE" ? "selected" : ""}>Intermediate</option>
                    <option value="EXPERT" ${existing && existing.experience === "EXPERT" ? "selected" : ""}>Expert</option>
                  </select>
                </div>
              </div>
              <div class="row g-3 mb-3">
                <div class="col-sm-4"><label class="form-label" for="pf-min">Min Budget ($)</label><input type="number" id="pf-min" class="form-control" min="1" value="${existing ? existing.minBudget : ""}" placeholder="500" required /></div>
                <div class="col-sm-4"><label class="form-label" for="pf-max">Max Budget ($)</label><input type="number" id="pf-max" class="form-control" min="1" value="${existing ? existing.maxBudget : ""}" placeholder="1500" required /></div>
                <div class="col-sm-4"><label class="form-label" for="pf-deadline">Deadline</label><input type="date" id="pf-deadline" class="form-control" value="${existing ? escapeHtml(existing.deadline || "") : ""}" /></div>
              </div>
              <div class="mb-4">
                <label class="form-label" for="pf-skills">Required Skills (comma-separated)</label>
                <input type="text" id="pf-skills" class="form-control" value="${existing ? escapeHtml((existing.skills || []).join(", ")) : ""}" placeholder="Python, Django, Bootstrap 5, SQLite3" />
              </div>
              <div class="d-flex gap-2">
                <button type="submit" class="btn btn-primary px-4">${existing ? "Update Project" : "Save Project"}</button>
                <a href="#my-projects" class="btn btn-outline-secondary px-4">Cancel</a>
              </div>
            </form>
          </div>
        </div>
      </section>`;
  }

  function renderMyProjectsView(params) {
    const user = getCurrentUser();
    if (!user || user.role !== "CLIENT") {
      showFlash("Please sign in with a Client account to manage posted projects.", "warning");
      navigate(user ? "#dashboard" : "#login");
      return "";
    }
    const statusFilter = (params.get("status") || "").toUpperCase();
    const mine = loadCustomProjects().filter((p) => p.ownerUsername === user.username);
    const filtered = statusFilter ? mine.filter((p) => p.status === statusFilter) : mine;

    return `
      <div class="container py-4">
        <div class="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-2">
          <div>
            <h2 class="fw-bold mb-1">My Posted Projects</h2>
            <p class="text-muted small mb-0">Manage your drafts, open listings, and closed projects.</p>
          </div>
          <div class="d-flex gap-2">
            <a href="#dashboard" class="btn btn-outline-secondary">Dashboard</a>
            <a href="#projects/create" class="btn btn-primary"><i class="bi bi-plus-lg me-1"></i>Post New Project</a>
          </div>
        </div>
        <ul class="nav nav-pills flex-wrap gap-2 mb-4">
          <li class="nav-item"><a class="nav-link ${!statusFilter ? "active" : "bg-white border text-dark"}" href="#my-projects">All (${mine.length})</a></li>
          <li class="nav-item"><a class="nav-link ${statusFilter === "OPEN" ? "active" : "bg-white border text-dark"}" href="#my-projects?status=OPEN">Open (${mine.filter((p) => p.status === "OPEN").length})</a></li>
          <li class="nav-item"><a class="nav-link ${statusFilter === "DRAFT" ? "active" : "bg-white border text-dark"}" href="#my-projects?status=DRAFT">Draft (${mine.filter((p) => p.status === "DRAFT").length})</a></li>
          <li class="nav-item"><a class="nav-link ${statusFilter === "CLOSED" ? "active" : "bg-white border text-dark"}" href="#my-projects?status=CLOSED">Closed (${mine.filter((p) => p.status === "CLOSED").length})</a></li>
        </ul>
        <div class="fh-card p-3 p-md-4">
          ${
            filtered.length
              ? `<div class="table-responsive"><table class="table fh-table mb-0"><thead><tr><th>Project</th><th>Category</th><th>Budget</th><th>Bids</th><th>Status</th><th class="text-end">Actions</th></tr></thead><tbody>
                  ${filtered
                    .map(
                      (p) => `<tr>
                        <td><a href="#project/${encodeURIComponent(p.slug)}" class="fw-bold text-dark">${escapeHtml(p.title)}</a><div class="small text-muted">${escapeHtml(p.typeLabel)}</div></td>
                        <td><span class="badge bg-primary-soft">${escapeHtml(p.categoryName)}</span></td>
                        <td class="fw-semibold">${escapeHtml(p.budget)}</td>
                        <td><a href="#project-proposals/${encodeURIComponent(p.slug)}" class="badge bg-primary-soft text-decoration-none">${getProposalCountFor(p.slug, p.proposals)} bids</a></td>
                        <td><span class="badge ${p.status === "OPEN" ? "bg-success-soft" : p.status === "DRAFT" ? "bg-warning-soft" : p.status === "IN_PROGRESS" ? "bg-primary-soft" : "bg-light text-dark border"}">${escapeHtml(p.status)}</span></td>
                        <td class="text-end">
                          <div class="d-inline-flex gap-1">
                            <a href="#projects/edit/${encodeURIComponent(p.slug)}" class="btn btn-sm btn-outline-primary" title="Edit"><i class="bi bi-pencil"></i></a>
                            ${p.status !== "IN_PROGRESS" ? `<button type="button" class="btn btn-sm ${p.status === "OPEN" ? "btn-outline-warning" : "btn-outline-success"}" data-proj-toggle="${escapeHtml(p.slug)}" title="${p.status === "OPEN" ? "Close" : "Publish"}"><i class="bi ${p.status === "OPEN" ? "bi-lock" : "bi-broadcast"}"></i></button>` : ""}
                            ${p.status !== "IN_PROGRESS" ? `<button type="button" class="btn btn-sm btn-outline-danger" data-proj-delete="${escapeHtml(p.slug)}" title="Delete"><i class="bi bi-trash"></i></button>` : ""}
                          </div>
                        </td>
                      </tr>`
                    )
                    .join("")}
                </tbody></table></div>`
              : `<div class="text-center py-5"><i class="bi bi-folder-plus fs-1 text-primary d-block mb-2"></i><h5 class="fw-bold mb-1">No projects yet</h5><p class="small text-muted mb-3">Create your first project listing to test the full workflow live.</p><a href="#projects/create" class="btn btn-primary">Post New Project</a></div>`
          }
        </div>
      </div>`;
  }

  function renderProposalFormView(projectSlug, editId) {
    const user = getCurrentUser();
    if (!user || user.role !== "FREELANCER") {
      showFlash("Only Freelancer accounts can submit or edit proposals.", "warning");
      navigate(user ? "#dashboard" : "#login");
      return "";
    }
    const existing = editId ? loadProposals().find((pr) => String(pr.id) === String(editId) && pr.freelancerUsername === user.username) : null;
    const p = getAllProjects().find((item) => item.slug === (existing ? existing.projectSlug : projectSlug));
    if (!p) {
      showFlash("Project not found.", "danger");
      navigate("#jobs");
      return "";
    }
    if (!existing && (p.status || "OPEN") !== "OPEN") {
      showFlash("This project is no longer accepting proposals.", "warning");
      navigate(`#project/${encodeURIComponent(p.slug)}`);
      return "";
    }
    return `
      <section class="fh-section">
        <div class="container" style="max-width: 820px;">
          <a href="${existing ? "#my-proposals" : `#project/${encodeURIComponent(p.slug)}`}" class="small text-primary fw-semibold d-inline-flex align-items-center gap-1 mb-3"><i class="bi bi-arrow-left"></i>Back</a>
          <div class="fh-card p-4 mb-4 bg-white">
            <span class="badge bg-primary-soft mb-2">${escapeHtml(p.categoryName)}</span>
            <h4 class="fw-bold mb-1">${escapeHtml(p.title)}</h4>
            <div class="small text-muted">Client Budget: <strong>${escapeHtml(p.budget)}</strong> &bull; ${escapeHtml(p.typeLabel)}</div>
          </div>
          <div class="fh-card p-4 p-lg-5">
            <h2 class="fw-bold mb-1">${existing ? "Edit Your Proposal" : "Submit a Proposal"}</h2>
            <p class="text-muted small mb-4">Present your proposed price, delivery timeline, and a tailored cover letter.</p>
            <div id="fh-prop-err" class="alert alert-danger border-0 small d-none"></div>
            <form id="fh-proposal-form" data-project-slug="${escapeHtml(p.slug)}" data-edit-id="${existing ? escapeHtml(existing.id) : ""}" novalidate>
              <div class="row g-3 mb-3">
                <div class="col-sm-6"><label class="form-label" for="pr-budget">Proposed Budget ($)</label><input type="number" id="pr-budget" class="form-control" min="1" step="0.01" value="${existing ? existing.budget : p.minBudget}" required /></div>
                <div class="col-sm-6"><label class="form-label" for="pr-days">Estimated Delivery (Days)</label><input type="number" id="pr-days" class="form-control" min="1" max="365" value="${existing ? existing.days : 14}" required /></div>
              </div>
              <div class="mb-4"><label class="form-label" for="pr-letter">Cover Letter</label><textarea id="pr-letter" class="form-control" rows="6" placeholder="Describe your approach and relevant experience (min. 40 chars)..." required>${existing ? escapeHtml(existing.coverLetter) : ""}</textarea></div>
              <div class="d-flex gap-2">
                <button type="submit" class="btn btn-primary btn-lg px-4"><i class="bi bi-send me-1"></i>${existing ? "Save Changes" : "Submit Proposal"}</button>
                <a href="${existing ? "#my-proposals" : `#project/${encodeURIComponent(p.slug)}`}" class="btn btn-outline-secondary btn-lg px-4">Cancel</a>
              </div>
            </form>
          </div>
        </div>
      </section>`;
  }

  function renderMyProposalsView(params) {
    const user = getCurrentUser();
    if (!user || user.role !== "FREELANCER") {
      showFlash("Sign in as a Freelancer to view submitted proposals.", "warning");
      navigate(user ? "#dashboard" : "#login");
      return "";
    }
    const statusFilter = (params.get("status") || "").toUpperCase();
    const mine = loadProposals().filter((pr) => pr.freelancerUsername === user.username);
    const filtered = statusFilter ? mine.filter((pr) => pr.status === statusFilter) : mine;

    return `
      <div class="container py-4">
        <div class="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-2">
          <div><h2 class="fw-bold mb-1">My Submitted Proposals</h2><p class="text-muted small mb-0">Track status, edit pending bids, or withdraw submissions.</p></div>
          <a href="#jobs" class="btn btn-primary"><i class="bi bi-search me-1"></i>Find More Projects</a>
        </div>
        <ul class="nav nav-pills flex-wrap gap-2 mb-4">
          <li class="nav-item"><a class="nav-link ${!statusFilter ? "active" : "bg-white border text-dark"}" href="#my-proposals">All (${mine.length})</a></li>
          <li class="nav-item"><a class="nav-link ${statusFilter === "PENDING" ? "active" : "bg-white border text-dark"}" href="#my-proposals?status=PENDING">Pending (${mine.filter((x) => x.status === "PENDING").length})</a></li>
          <li class="nav-item"><a class="nav-link ${statusFilter === "ACCEPTED" ? "active" : "bg-white border text-dark"}" href="#my-proposals?status=ACCEPTED">Accepted (${mine.filter((x) => x.status === "ACCEPTED").length})</a></li>
          <li class="nav-item"><a class="nav-link ${statusFilter === "REJECTED" ? "active" : "bg-white border text-dark"}" href="#my-proposals?status=REJECTED">Rejected (${mine.filter((x) => x.status === "REJECTED").length})</a></li>
          <li class="nav-item"><a class="nav-link ${statusFilter === "WITHDRAWN" ? "active" : "bg-white border text-dark"}" href="#my-proposals?status=WITHDRAWN">Withdrawn (${mine.filter((x) => x.status === "WITHDRAWN").length})</a></li>
        </ul>
        <div class="fh-card p-3 p-md-4">
          ${
            filtered.length
              ? `<div class="table-responsive"><table class="table fh-table mb-0"><thead><tr><th>Project</th><th>Proposed Bid</th><th>Delivery</th><th>Status</th><th class="text-end">Actions</th></tr></thead><tbody>
                  ${filtered
                    .map(
                      (pr) => `<tr>
                        <td><a href="#project/${encodeURIComponent(pr.projectSlug)}" class="fw-bold text-dark">${escapeHtml(pr.projectTitle)}</a></td>
                        <td class="fw-semibold">$${Number(pr.budget).toLocaleString()}</td>
                        <td>${pr.days} days</td>
                        <td><span class="badge ${pr.status === "ACCEPTED" ? "bg-success-soft" : pr.status === "PENDING" ? "bg-primary-soft" : pr.status === "REJECTED" ? "bg-danger-soft" : "bg-light text-dark border"}">${escapeHtml(pr.status)}</span></td>
                        <td class="text-end">
                          ${
                            pr.status === "PENDING"
                              ? `<a href="#proposals/edit/${encodeURIComponent(pr.id)}" class="btn btn-sm btn-outline-primary me-1" title="Edit"><i class="bi bi-pencil"></i></a>
                                 <button type="button" class="btn btn-sm btn-outline-danger" data-prop-withdraw="${escapeHtml(pr.id)}" title="Withdraw"><i class="bi bi-x-circle"></i></button>`
                              : pr.status === "ACCEPTED"
                              ? (() => {
                                  const ctr = loadContracts().find((c) => c.projectSlug === pr.projectSlug && c.freelancerUsername === user.username);
                                  return ctr
                                    ? `<a href="#contract/${encodeURIComponent(ctr.id)}" class="btn btn-sm btn-success"><i class="bi bi-file-earmark-check me-1"></i>Open Contract</a>`
                                    : `<span class="small text-muted">—</span>`;
                                })()
                              : `<span class="small text-muted">—</span>`
                          }
                        </td>
                      </tr>`
                    )
                    .join("")}
                </tbody></table></div>`
              : `<div class="text-center py-5"><i class="bi bi-send fs-1 text-primary d-block mb-2"></i><h5 class="fw-bold mb-1">No proposals yet</h5><p class="small text-muted mb-3">Open any project and submit a bid to see it tracked here.</p><a href="#jobs" class="btn btn-primary">Explore Open Projects</a></div>`
          }
        </div>
      </div>`;
  }

  function renderProjectProposalsView(projectSlug) {
    const user = getCurrentUser();
    const p = loadCustomProjects().find((x) => x.slug === projectSlug && user && x.ownerUsername === user.username);
    if (!p) {
      showFlash("Only the owning client can review proposals for a project.", "warning");
      navigate(user ? "#my-projects" : "#login");
      return "";
    }
    const list = loadProposals().filter((pr) => pr.projectSlug === p.slug && pr.status !== "WITHDRAWN");
    return `
      <div class="container py-4">
        <a href="#my-projects" class="small text-primary fw-semibold d-inline-flex align-items-center gap-1 mb-3"><i class="bi bi-arrow-left"></i>Back to My Posted Projects</a>
        <div class="d-flex flex-wrap justify-content-between align-items-start mb-4 gap-2">
          <div>
            <span class="badge bg-primary-soft mb-2">${escapeHtml(p.categoryName)} &bull; ${escapeHtml(p.status)}</span>
            <h2 class="fw-bold mb-1">Proposals: ${escapeHtml(p.title)}</h2>
            <p class="text-muted small mb-0">Budget: ${escapeHtml(p.budget)} &bull; ${list.length} proposal${list.length === 1 ? "" : "s"} received</p>
          </div>
          <a href="#project/${encodeURIComponent(p.slug)}" class="btn btn-outline-secondary">View Project Brief</a>
        </div>
        <div class="d-flex flex-column gap-3">
          ${
            list.length
              ? list
                  .map(
                    (pr) => `<div class="fh-card p-4">
                      <div class="row g-3 align-items-start">
                        <div class="col-md-8">
                          <div class="d-flex align-items-center gap-3 mb-2">
                            <span class="fh-avatar fh-avatar-blue">${escapeHtml(pr.freelancerName.charAt(0).toUpperCase())}</span>
                            <div>
                              <h5 class="fw-bold mb-0">${escapeHtml(pr.freelancerName)} <span class="badge ms-2 ${pr.status === "ACCEPTED" ? "bg-success-soft" : pr.status === "PENDING" ? "bg-primary-soft" : "bg-danger-soft"}">${escapeHtml(pr.status)}</span></h5>
                              <div class="small text-muted">Bid submitted ${escapeHtml(new Date(pr.createdAt).toLocaleDateString())}</div>
                            </div>
                          </div>
                          <p class="small text-secondary mb-0" style="white-space: pre-line;">${escapeHtml(pr.coverLetter)}</p>
                        </div>
                        <div class="col-md-4 text-md-end">
                          <div class="fh-price fs-4 mb-1">$${Number(pr.budget).toLocaleString()}</div>
                          <div class="small text-muted mb-3">Delivery in ${pr.days} days</div>
                          ${
                            pr.status === "PENDING" && p.status === "OPEN"
                              ? `<button type="button" class="btn btn-sm btn-success me-1" data-prop-accept="${escapeHtml(pr.id)}"><i class="bi bi-check2 me-1"></i>Accept &amp; Hire</button>
                                 <button type="button" class="btn btn-sm btn-outline-danger" data-prop-reject="${escapeHtml(pr.id)}">Reject</button>`
                              : pr.status === "ACCEPTED"
                              ? (() => {
                                  const ctr = loadContracts().find((c) => c.projectSlug === p.slug && c.freelancerUsername === pr.freelancerUsername);
                                  return ctr
                                    ? `<a href="#contract/${encodeURIComponent(ctr.id)}" class="btn btn-sm btn-primary"><i class="bi bi-box-arrow-up-right me-1"></i>Open Contract</a>`
                                    : "";
                                })()
                              : ""
                          }
                        </div>
                      </div>
                    </div>`
                  )
                  .join("")
              : `<div class="fh-card p-5 text-center text-muted"><i class="bi bi-inbox fs-1 text-primary d-block mb-2"></i><h5 class="fw-bold text-dark">No proposals received yet</h5><p class="small mb-0">Register/sign in as a Freelancer account and submit a bid on this project to test Accept &amp; Hire live.</p></div>`
          }
        </div>
      </div>`;
  }

  function renderContractsListView(params) {
    const user = getCurrentUser();
    if (!user) {
      showFlash("Please sign in to view your contracts.", "info");
      navigate("#login");
      return "";
    }
    const isClient = user.role === "CLIENT";
    const statusFilter = (params.get("status") || "").toUpperCase();
    const mine = loadContracts().filter((c) =>
      isClient ? c.clientUsername === user.username : c.freelancerUsername === user.username
    );
    const activeCount = mine.filter((c) => c.status === "ACTIVE").length;
    const completedList = mine.filter((c) => c.status === "COMPLETED");
    const cancelledCount = mine.filter((c) => c.status === "CANCELLED").length;
    const completedTotal = completedList.reduce((acc, c) => acc + Number(c.amount || 0), 0);
    const filtered = statusFilter ? mine.filter((c) => c.status === statusFilter) : mine;

    return `
      <div class="container py-4">
        <div class="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-3">
          <div>
            <h2 class="fw-bold mb-1">My Contracts</h2>
            <p class="text-muted small mb-0">${isClient ? "Client" : "Freelancer"} view &bull; Track active deliverables, approvals, and completed engagements.</p>
          </div>
          <a href="#dashboard" class="btn btn-outline-secondary">Back to Dashboard</a>
        </div>

        <div class="row g-3 mb-4">
          <div class="col-6 col-lg-3">
            <div class="fh-kpi-card">
              <div class="fh-kpi-value">${mine.length}</div>
              <div class="small text-muted">Total Contracts</div>
            </div>
          </div>
          <div class="col-6 col-lg-3">
            <div class="fh-kpi-card">
              <div class="fh-kpi-value text-primary">${activeCount}</div>
              <div class="small text-muted">Active</div>
            </div>
          </div>
          <div class="col-6 col-lg-3">
            <div class="fh-kpi-card">
              <div class="fh-kpi-value text-success">${completedList.length}</div>
              <div class="small text-muted">Completed</div>
            </div>
          </div>
          <div class="col-6 col-lg-3">
            <div class="fh-kpi-card">
              <div class="fh-kpi-value">$${completedTotal.toLocaleString()}</div>
              <div class="small text-muted">${isClient ? "Total Spend" : "Total Earned"}</div>
            </div>
          </div>
        </div>

        <ul class="nav nav-pills flex-wrap gap-2 mb-4">
          <li class="nav-item"><a class="nav-link ${!statusFilter ? "active" : "bg-white border text-dark"}" href="#contracts">All (${mine.length})</a></li>
          <li class="nav-item"><a class="nav-link ${statusFilter === "ACTIVE" ? "active" : "bg-white border text-dark"}" href="#contracts?status=ACTIVE">Active (${activeCount})</a></li>
          <li class="nav-item"><a class="nav-link ${statusFilter === "COMPLETED" ? "active" : "bg-white border text-dark"}" href="#contracts?status=COMPLETED">Completed (${completedList.length})</a></li>
          <li class="nav-item"><a class="nav-link ${statusFilter === "CANCELLED" ? "active" : "bg-white border text-dark"}" href="#contracts?status=CANCELLED">Cancelled (${cancelledCount})</a></li>
        </ul>

        <div class="fh-card p-3 p-md-4">
          ${
            filtered.length
              ? `<div class="table-responsive"><table class="table fh-table mb-0"><thead><tr><th>Contract / Project</th><th>${isClient ? "Freelancer" : "Client"}</th><th>Amount</th><th>Deliverables</th><th>Status</th><th class="text-end">Action</th></tr></thead><tbody>
                  ${filtered
                    .map((c) => {
                      const subCount = (c.submissions || []).length;
                      const badgeCls =
                        c.status === "ACTIVE"
                          ? "bg-primary-soft"
                          : c.status === "COMPLETED"
                          ? "bg-success-soft"
                          : "bg-danger-soft";
                      return `<tr>
                        <td>
                          <a href="#contract/${encodeURIComponent(c.id)}" class="fw-bold text-dark">${escapeHtml(c.projectTitle)}</a>
                          <div class="small text-muted">Started ${escapeHtml(new Date(c.createdAt).toLocaleDateString())}</div>
                        </td>
                        <td class="small fw-semibold">${escapeHtml(isClient ? c.freelancerName : c.clientUsername)}</td>
                        <td class="fw-bold">$${Number(c.amount || 0).toLocaleString()}</td>
                        <td class="small text-muted">${subCount} submission${subCount === 1 ? "" : "s"}</td>
                        <td><span class="badge ${badgeCls}">${escapeHtml(c.status)}</span></td>
                        <td class="text-end"><a href="#contract/${encodeURIComponent(c.id)}" class="btn btn-sm btn-primary">Open Workspace</a></td>
                      </tr>`;
                    })
                    .join("")}
                </tbody></table></div>`
              : `<div class="text-center py-5">
                  <i class="bi bi-file-earmark-check fs-1 text-primary d-block mb-2"></i>
                  <h5 class="fw-bold mb-1">No contracts yet</h5>
                  <p class="small text-muted mb-3">Contracts are created automatically when a client accepts a freelancer's proposal.</p>
                  <a href="${isClient ? "#my-projects" : "#jobs"}" class="btn btn-primary">${isClient ? "Review My Projects" : "Browse Open Projects"}</a>
                </div>`
          }
        </div>
      </div>`;
  }

  function renderContractDetailView(contractId) {
    const user = getCurrentUser();
    if (!user) {
      showFlash("Please sign in to access this contract workspace.", "info");
      navigate("#login");
      return "";
    }
    const c = loadContracts().find((x) => String(x.id) === String(contractId));
    if (!c || (c.clientUsername !== user.username && c.freelancerUsername !== user.username)) {
      showFlash("Contract not found or you do not have permission to view it.", "danger");
      navigate("#contracts");
      return "";
    }
    const isClient = c.clientUsername === user.username;
    const isFreelancer = c.freelancerUsername === user.username;
    const subs = Array.isArray(c.submissions) ? [...c.submissions].sort((a, b) => b.version - a.version) : [];
    const latestSub = subs[0] || null;
    const nextVersion = latestSub ? latestSub.version + 1 : 1;
    const statusBadge =
      c.status === "ACTIVE" ? "bg-primary-soft" : c.status === "COMPLETED" ? "bg-success-soft" : "bg-danger-soft";

    return `
      <section class="fh-section">
        <div class="container">
          <a href="#contracts" class="small text-primary fw-semibold d-inline-flex align-items-center gap-1 mb-3">
            <i class="bi bi-arrow-left"></i>Back to My Contracts
          </a>
          <div class="row g-4">
            <div class="col-lg-8">
              <div class="fh-card p-4 p-lg-5 mb-4">
                <div class="d-flex justify-content-between align-items-start flex-wrap gap-2 mb-3">
                  <div>
                    <span class="badge ${statusBadge} px-3 py-2 mb-2">Contract &bull; ${escapeHtml(c.status)}</span>
                    <h2 class="fw-bold mb-1"><a href="#project/${encodeURIComponent(c.projectSlug)}" class="text-dark">${escapeHtml(c.projectTitle)}</a></h2>
                    <div class="small text-muted">Started ${escapeHtml(new Date(c.createdAt).toLocaleDateString())}</div>
                  </div>
                  <div class="text-md-end">
                    <div class="small text-muted">Contract Amount</div>
                    <div class="fh-price fs-3">$${Number(c.amount || 0).toLocaleString()}</div>
                  </div>
                </div>
                ${
                  c.status === "COMPLETED"
                    ? (() => {
                        const ctrReviews = loadReviews().filter((r) => String(r.contractId) === String(c.id));
                        const myRev = ctrReviews.find((r) => r.reviewer === user.username);
                        const otherRev = ctrReviews.find((r) => r.reviewer !== user.username);
                        return `<div class="alert alert-success border-0 d-flex justify-content-between align-items-center flex-wrap gap-2 mb-0">
                                  <div class="d-flex align-items-center gap-2">
                                    <i class="bi bi-trophy-fill fs-5"></i>
                                    <div><strong>Contract Completed</strong>${c.completedAt ? ` on ${escapeHtml(new Date(c.completedAt).toLocaleDateString())}` : ""}. ${myRev ? `You submitted a ${myRev.rating}/5 review.` : "Share your feedback by leaving a review."}</div>
                                  </div>
                                  ${!myRev ? `<a href="#reviews/contract/${encodeURIComponent(c.id)}" class="btn btn-sm btn-warning fw-semibold"><i class="bi bi-star-fill me-1"></i>Leave a Review</a>` : ""}
                                </div>
                                ${
                                  otherRev
                                    ? `<div class="mt-3 p-3 rounded-3 bg-light border">
                                         <div class="d-flex justify-content-between align-items-center mb-1">
                                           <strong class="small">${escapeHtml(otherRev.reviewer)}'s Review</strong>
                                           <span class="fh-stars small fw-bold"><i class="bi bi-star-fill"></i> ${otherRev.rating}/5</span>
                                         </div>
                                         <p class="small text-secondary mb-0" style="white-space: pre-line;">${escapeHtml(otherRev.comment)}</p>
                                       </div>`
                                    : ""
                                }`;
                      })()
                    : c.status === "CANCELLED"
                    ? `<div class="alert alert-danger border-0 mb-0"><i class="bi bi-x-octagon-fill me-1"></i>This contract has been cancelled.</div>`
                    : ""
                }
              </div>

              ${
                isFreelancer && c.status === "ACTIVE"
                  ? `<div class="fh-card p-4 mb-4">
                       <h5 class="fw-bold mb-1">
                         <i class="bi bi-cloud-upload text-primary me-2"></i>
                         ${latestSub && latestSub.status === "REVISION_REQUESTED" ? `Submit Revised Deliverable (v${nextVersion})` : `Submit Completed Work (v${nextVersion})`}
                       </h5>
                       <p class="small text-muted mb-3">Share deliverable notes and an optional live demo or repository URL for client review.</p>
                       <form data-contract-submit="${escapeHtml(c.id)}">
                         <div class="mb-3">
                           <label class="form-label" for="sub-title">Deliverable Title</label>
                           <input type="text" id="sub-title" class="form-control" required maxlength="150" placeholder="e.g. Complete responsive homepage & API integration" />
                         </div>
                         <div class="mb-3">
                           <label class="form-label" for="sub-desc">Delivery Notes</label>
                           <textarea id="sub-desc" class="form-control" rows="4" required placeholder="Summarize what was built, how to test, and any handoff notes..."></textarea>
                         </div>
                         <div class="mb-3">
                           <label class="form-label" for="sub-link">External Demo / Repo URL (Optional)</label>
                           <input type="url" id="sub-link" class="form-control" placeholder="https://github.com/..." />
                         </div>
                         <button type="submit" class="btn btn-primary px-4"><i class="bi bi-send-check me-1"></i>Submit Deliverable v${nextVersion}</button>
                       </form>
                     </div>`
                  : ""
              }

              <div class="fh-card p-4">
                <h5 class="fw-bold mb-3">Submission History (${subs.length})</h5>
                ${
                  subs.length
                    ? subs
                        .map((sub) => {
                          const wrapBg =
                            sub.status === "APPROVED"
                              ? "bg-success-soft"
                              : sub.status === "REVISION_REQUESTED"
                              ? "bg-warning-soft"
                              : "bg-light";
                          const pillCls =
                            sub.status === "APPROVED"
                              ? "bg-success"
                              : sub.status === "REVISION_REQUESTED"
                              ? "bg-warning text-dark"
                              : "bg-primary";
                          const safeLink = safeExternalUrl(sub.externalLink);
                          const revs = Array.isArray(sub.revisions) ? sub.revisions : [];
                          return `<div class="p-4 rounded-3 border mb-3 ${wrapBg}">
                            <div class="d-flex justify-content-between align-items-start flex-wrap gap-2 mb-2">
                              <div><span class="badge bg-dark me-2">v${sub.version}</span><strong class="text-dark">${escapeHtml(sub.title)}</strong></div>
                              <span class="badge ${pillCls}">${escapeHtml(sub.status.replace("_", " "))}</span>
                            </div>
                            <p class="small text-secondary mb-2" style="white-space: pre-line;">${escapeHtml(sub.description)}</p>
                            <div class="d-flex flex-wrap gap-3 small mb-2">
                              <span class="text-muted"><i class="bi bi-clock me-1"></i>${escapeHtml(new Date(sub.submittedAt).toLocaleString())}</span>
                              ${safeLink ? `<a href="${escapeHtml(safeLink)}" target="_blank" rel="noopener noreferrer" class="fw-semibold text-primary"><i class="bi bi-box-arrow-up-right me-1"></i>Open External Link</a>` : ""}
                            </div>
                            ${revs
                              .map(
                                (rev) => `<div class="p-3 mt-2 bg-white rounded border">
                                  <div class="d-flex justify-content-between small mb-1">
                                    <strong class="text-warning"><i class="bi bi-arrow-repeat me-1"></i>Revision Requested by ${escapeHtml(rev.requestedBy)}</strong>
                                    <span class="text-muted">${escapeHtml(new Date(rev.createdAt).toLocaleString())}</span>
                                  </div>
                                  <p class="small text-dark mb-0" style="white-space: pre-line;">${escapeHtml(rev.feedback)}</p>
                                </div>`
                              )
                              .join("")}
                            ${
                              isClient && c.status === "ACTIVE" && sub.status === "SUBMITTED"
                                ? `<div class="mt-3 pt-3 border-top">
                                     <div class="d-flex flex-wrap gap-2">
                                       <button type="button" class="btn btn-sm btn-success" data-sub-approve="${escapeHtml(c.id)}" data-sub-version="${sub.version}">
                                         <i class="bi bi-check2-circle me-1"></i>Approve &amp; Complete Contract
                                       </button>
                                       <button type="button" class="btn btn-sm btn-outline-warning" data-bs-toggle="collapse" data-bs-target="#rev-collapse-${sub.version}">
                                         <i class="bi bi-arrow-repeat me-1"></i>Request Revision
                                       </button>
                                     </div>
                                     <div class="collapse mt-3" id="rev-collapse-${sub.version}">
                                       <form data-rev-submit="${escapeHtml(c.id)}" data-rev-version="${sub.version}">
                                         <textarea class="form-control form-control-sm mb-2" rows="3" required placeholder="Describe the specific changes or fixes required..."></textarea>
                                         <button type="submit" class="btn btn-sm btn-warning">Send Revision Request</button>
                                       </form>
                                     </div>
                                   </div>`
                                : ""
                            }
                          </div>`;
                        })
                        .join("")
                    : `<div class="text-center py-4 text-muted"><i class="bi bi-inbox fs-2 d-block mb-2"></i><p class="small mb-0">${isFreelancer ? "No deliverables submitted yet. Use the form above to submit v1." : "Waiting for the freelancer to submit the first deliverable."}</p></div>`
                }
              </div>
            </div>

            <div class="col-lg-4">
              <div class="fh-card p-4 mb-4">
                <h6 class="fw-bold mb-3">Contract Participants</h6>
                <div class="mb-3 pb-3 border-bottom">
                  <div class="small text-muted mb-1">Client</div>
                  <div class="d-flex align-items-center gap-2">
                    <span class="fh-avatar fh-avatar-sm fh-avatar-slate">${escapeHtml((c.clientUsername || "C").charAt(0).toUpperCase())}</span>
                    <div class="fw-semibold">${escapeHtml(c.clientUsername)}</div>
                  </div>
                </div>
                <div>
                  <div class="small text-muted mb-1">Freelancer</div>
                  <div class="d-flex align-items-center gap-2">
                    <span class="fh-avatar fh-avatar-sm fh-avatar-blue">${escapeHtml((c.freelancerName || "F").charAt(0).toUpperCase())}</span>
                    <div>
                      <div class="fw-semibold">${escapeHtml(c.freelancerName)}</div>
                      <div class="small text-muted">@${escapeHtml(c.freelancerUsername)}</div>
                    </div>
                  </div>
                </div>
                <hr />
                <a href="#messages/start/${encodeURIComponent(isClient ? c.freelancerUsername : c.clientUsername)}?project=${encodeURIComponent(c.projectSlug)}" class="btn btn-outline-primary btn-sm w-100">
                  <i class="bi bi-chat-dots me-1"></i>Message ${isClient ? "Freelancer" : "Client"}
                </a>
              </div>

              ${
                c.status === "ACTIVE"
                  ? `<div class="fh-card p-4">
                       <h6 class="fw-bold mb-2">Contract Controls</h6>
                       <p class="small text-muted mb-3">Cancel this contract if both parties agree not to continue.</p>
                       <button type="button" class="btn btn-outline-danger w-100" data-contract-cancel="${escapeHtml(c.id)}">
                         <i class="bi bi-x-circle me-1"></i>Cancel Contract
                       </button>
                     </div>`
                  : ""
              }
            </div>
          </div>
        </div>
      </section>`;
  }

  function renderMessagesInboxView() {
    const user = getCurrentUser();
    if (!user) {
      showFlash("Please sign in to access your messages.", "info");
      navigate("#login");
      return "";
    }
    const convs = loadConversations()
      .filter((c) => c.p1 === user.username || c.p2 === user.username)
      .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));

    return `
      <div class="container py-4">
        <div class="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-2">
          <div>
            <h2 class="fw-bold mb-1">Messages</h2>
            <p class="text-muted small mb-0">Communicate directly with clients and freelancers about projects and contracts.</p>
          </div>
          <a href="#dashboard" class="btn btn-outline-secondary">Back to Dashboard</a>
        </div>
        <div class="fh-card overflow-hidden">
          ${
            convs.length
              ? `<div class="list-group list-group-flush">
                  ${convs
                    .map((c) => {
                      const other = c.p1 === user.username ? c.p2 : c.p1;
                      const msgs = c.messages || [];
                      const last = msgs[msgs.length - 1];
                      const unreadCount = msgs.filter((m) => m.sender !== user.username && !m.isRead).length;
                      return `<a href="#messages/${encodeURIComponent(c.id)}" class="list-group-item list-group-item-action p-3 p-md-4 ${unreadCount ? "bg-light" : ""}">
                        <div class="d-flex align-items-center gap-3">
                          <span class="fh-avatar fh-avatar-blue flex-shrink-0">${escapeHtml(other.charAt(0).toUpperCase())}</span>
                          <div class="flex-grow-1 min-w-0">
                            <div class="d-flex justify-content-between align-items-center gap-2 mb-1">
                              <div class="d-flex align-items-center gap-2 flex-wrap">
                                <strong class="text-dark">@${escapeHtml(other)}</strong>
                                ${c.projectTitle ? `<span class="badge bg-primary-soft">${escapeHtml(c.projectTitle)}</span>` : ""}
                              </div>
                              <div class="d-flex align-items-center gap-2 flex-shrink-0">
                                ${last ? `<span class="small text-muted">${escapeHtml(new Date(last.createdAt).toLocaleString())}</span>` : ""}
                                ${unreadCount ? `<span class="badge rounded-pill bg-primary">${unreadCount}</span>` : ""}
                              </div>
                            </div>
                            <p class="small text-muted text-truncate mb-0">${last ? `${last.sender === user.username ? "<strong>You:</strong> " : ""}${escapeHtml(last.body)}` : "No messages yet — click to say hello."}</p>
                          </div>
                        </div>
                      </a>`;
                    })
                    .join("")}
                </div>`
              : `<div class="text-center py-5 px-3">
                  <i class="bi bi-chat-dots fs-1 text-primary d-block mb-2"></i>
                  <h5 class="fw-bold mb-1">No conversations yet</h5>
                  <p class="small text-muted mb-3">Open any active or completed contract and click Message to start a thread.</p>
                  <a href="#contracts" class="btn btn-primary">Go to My Contracts</a>
                </div>`
          }
        </div>
      </div>`;
  }

  function renderConversationDetailView(convId) {
    const user = getCurrentUser();
    if (!user) {
      showFlash("Please sign in to read messages.", "info");
      navigate("#login");
      return "";
    }
    const list = loadConversations();
    const conv = list.find((c) => String(c.id) === String(convId));
    if (!conv || (conv.p1 !== user.username && conv.p2 !== user.username)) {
      showFlash("Conversation not found.", "danger");
      navigate("#messages");
      return "";
    }
    let changed = false;
    (conv.messages || []).forEach((m) => {
      if (m.sender !== user.username && !m.isRead) {
        m.isRead = true;
        changed = true;
      }
    });
    if (changed) saveConversations(list);
    renderNavbar("messages");

    const other = conv.p1 === user.username ? conv.p2 : conv.p1;
    const msgs = conv.messages || [];

    return `
      <div class="container py-4" style="max-width: 860px;">
        <a href="#messages" class="small text-primary fw-semibold d-inline-flex align-items-center gap-1 mb-3">
          <i class="bi bi-arrow-left"></i>Back to Messages
        </a>
        <div class="fh-card overflow-hidden">
          <div class="px-4 py-3 border-bottom d-flex justify-content-between align-items-center bg-white">
            <div class="d-flex align-items-center gap-3">
              <span class="fh-avatar fh-avatar-sm fh-avatar-blue">${escapeHtml(other.charAt(0).toUpperCase())}</span>
              <div>
                <div class="fw-bold">@${escapeHtml(other)}</div>
                ${conv.projectTitle ? `<div class="small text-muted">Project: <a href="#project/${encodeURIComponent(conv.projectSlug)}" class="text-primary">${escapeHtml(conv.projectTitle)}</a></div>` : ""}
              </div>
            </div>
          </div>
          <div class="p-4 bg-light overflow-auto" style="min-height: 280px; max-height: 440px;">
            ${
              msgs.length
                ? msgs
                    .map((m) => {
                      const mine = m.sender === user.username;
                      return `<div class="d-flex mb-3 ${mine ? "justify-content-end" : "justify-content-start"}">
                        <div class="p-3 rounded-3 shadow-sm ${mine ? "bg-primary text-white" : "bg-white text-dark border"}" style="max-width: 75%;">
                          <div class="small mb-1" style="white-space: pre-line;">${escapeHtml(m.body)}</div>
                          <div class="${mine ? "text-white-50" : "text-muted"}" style="font-size: 0.72rem;">${escapeHtml(new Date(m.createdAt).toLocaleString())}</div>
                        </div>
                      </div>`;
                    })
                    .join("")
                : `<div class="text-center text-muted py-5"><i class="bi bi-chat-square-text fs-2 d-block mb-2"></i><p class="small mb-0">Start the conversation by sending a message below.</p></div>`
            }
          </div>
          <div class="p-3 p-md-4 border-top bg-white">
            <form data-msg-send="${escapeHtml(conv.id)}">
              <textarea class="form-control mb-2" rows="3" required maxlength="4000" placeholder="Write your message..."></textarea>
              <div class="text-end">
                <button type="submit" class="btn btn-primary px-4"><i class="bi bi-send me-1"></i>Send Message</button>
              </div>
            </form>
          </div>
        </div>
      </div>`;
  }

  function renderNotificationsView(params) {
    const user = getCurrentUser();
    if (!user) {
      showFlash("Please sign in to view notifications.", "info");
      navigate("#login");
      return "";
    }
    const filter = (params.get("filter") || "all").toLowerCase();
    const all = loadNotifications().filter((n) => n.recipient === user.username);
    const unreadCount = all.filter((n) => !n.isRead).length;
    const shown = filter === "unread" ? all.filter((n) => !n.isRead) : all;

    const iconFor = (t) => {
      const map = {
        PROPOSAL_ACCEPTED: "bi-check-circle-fill text-success",
        PROPOSAL_RECEIVED: "bi-file-earmark-plus text-primary",
        NEW_MESSAGE: "bi-chat-dots-fill text-primary",
        WORK_SUBMITTED: "bi-cloud-upload-fill text-info",
        REVISION_REQUESTED: "bi-arrow-repeat text-warning",
        CONTRACT_COMPLETED: "bi-trophy-fill text-warning",
        NEW_REVIEW: "bi-star-fill text-warning",
      };
      return map[t] || "bi-bell-fill text-secondary";
    };

    return `
      <div class="container py-4">
        <div class="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-2">
          <div>
            <h2 class="fw-bold mb-1">Notifications</h2>
            <p class="text-muted small mb-0">${unreadCount} unread notification${unreadCount === 1 ? "" : "s"}.</p>
          </div>
          <div class="d-flex gap-2">
            ${unreadCount ? `<button type="button" class="btn btn-outline-primary" data-notif-read-all><i class="bi bi-check2-all me-1"></i>Mark All Read</button>` : ""}
            <a href="#dashboard" class="btn btn-outline-secondary">Dashboard</a>
          </div>
        </div>
        <ul class="nav nav-pills gap-2 mb-4">
          <li class="nav-item"><a class="nav-link ${filter !== "unread" ? "active" : "bg-white border text-dark"}" href="#notifications">All (${all.length})</a></li>
          <li class="nav-item"><a class="nav-link ${filter === "unread" ? "active" : "bg-white border text-dark"}" href="#notifications?filter=unread">Unread (${unreadCount})</a></li>
        </ul>
        <div class="fh-card overflow-hidden">
          ${
            shown.length
              ? `<div class="list-group list-group-flush">
                  ${shown
                    .map(
                      (n) => `<div class="list-group-item p-3 p-md-4 ${n.isRead ? "" : "bg-light"}">
                        <div class="d-flex align-items-start gap-3">
                          <div class="fs-4 flex-shrink-0"><i class="bi ${iconFor(n.type)}"></i></div>
                          <div class="flex-grow-1">
                            <div class="d-flex justify-content-between align-items-start flex-wrap gap-2">
                              <div><strong class="text-dark">${escapeHtml(n.title)}</strong>${n.isRead ? "" : ` <span class="badge bg-primary ms-2">New</span>`}</div>
                              <span class="small text-muted">${escapeHtml(new Date(n.createdAt).toLocaleString())}</span>
                            </div>
                            <p class="small text-secondary mb-2 mt-1">${escapeHtml(n.message)}</p>
                            <div class="d-flex gap-2">
                              <button type="button" class="btn btn-sm btn-outline-primary" data-notif-read="${escapeHtml(n.id)}" data-notif-link="${escapeHtml(n.linkHash || "#notifications")}">Open Details</button>
                            </div>
                          </div>
                        </div>
                      </div>`
                    )
                    .join("")}
                </div>`
              : `<div class="text-center py-5"><i class="bi bi-bell fs-1 text-primary d-block mb-2"></i><h5 class="fw-bold mb-1">All caught up!</h5><p class="small text-muted mb-0">No notifications to display in this view.</p></div>`
          }
        </div>
      </div>`;
  }

  function renderReviewFormView(contractId) {
    const user = getCurrentUser();
    if (!user) {
      showFlash("Please sign in to submit a review.", "info");
      navigate("#login");
      return "";
    }
    const c = loadContracts().find((x) => String(x.id) === String(contractId));
    if (!c || (c.clientUsername !== user.username && c.freelancerUsername !== user.username)) {
      showFlash("Contract not found.", "danger");
      navigate("#contracts");
      return "";
    }
    if (c.status !== "COMPLETED") {
      showFlash("Reviews can only be submitted after the contract is completed.", "warning");
      navigate(`#contract/${encodeURIComponent(c.id)}`);
      return "";
    }
    if (loadReviews().some((r) => String(r.contractId) === String(c.id) && r.reviewer === user.username)) {
      showFlash("You have already reviewed this contract.", "info");
      navigate(`#contract/${encodeURIComponent(c.id)}`);
      return "";
    }
    const reviewee = c.clientUsername === user.username ? c.freelancerUsername : c.clientUsername;
    return `
      <div class="container py-5" style="max-width: 680px;">
        <a href="#contract/${encodeURIComponent(c.id)}" class="small text-primary fw-semibold d-inline-flex align-items-center gap-1 mb-3"><i class="bi bi-arrow-left"></i>Back to Contract</a>
        <div class="fh-card p-4 p-lg-5">
          <span class="badge bg-warning-soft mb-2"><i class="bi bi-star-fill me-1"></i>Contract Review</span>
          <h2 class="fw-bold mb-1">Review @${escapeHtml(reviewee)}</h2>
          <p class="text-muted small mb-4">Project: <strong>${escapeHtml(c.projectTitle)}</strong></p>
          <form data-review-submit="${escapeHtml(c.id)}">
            <div class="mb-3">
              <label class="form-label fw-semibold" for="rev-rating">Rating (1–5 Stars)</label>
              <select id="rev-rating" class="form-select" required>
                <option value="5">5 — Outstanding</option>
                <option value="4">4 — Very Good</option>
                <option value="3">3 — Good</option>
                <option value="2">2 — Fair</option>
                <option value="1">1 — Poor</option>
              </select>
            </div>
            <div class="mb-4">
              <label class="form-label fw-semibold" for="rev-comment">Written Review</label>
              <textarea id="rev-comment" class="form-control" rows="4" required maxlength="2000" placeholder="Share honest feedback about communication, quality, and timeliness..."></textarea>
            </div>
            <div class="d-flex gap-2">
              <button type="submit" class="btn btn-primary px-4"><i class="bi bi-send-check me-1"></i>Publish Review</button>
              <a href="#contract/${encodeURIComponent(c.id)}" class="btn btn-outline-secondary">Cancel</a>
            </div>
          </form>
        </div>
      </div>`;
  }

  function renderMyReviewsView(params) {
    const user = getCurrentUser();
    if (!user) {
      showFlash("Please sign in to view your reviews.", "info");
      navigate("#login");
      return "";
    }
    const tab = (params.get("tab") || "received").toLowerCase() === "given" ? "given" : "received";
    const all = loadReviews();
    const received = all.filter((r) => r.reviewee === user.username);
    const given = all.filter((r) => r.reviewer === user.username);
    const avg = received.length ? (received.reduce((a, r) => a + Number(r.rating), 0) / received.length).toFixed(1) : "0.0";
    const shown = tab === "given" ? given : received;

    return `
      <div class="container py-4">
        <div class="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-2">
          <div>
            <h2 class="fw-bold mb-1">Reviews &amp; Ratings</h2>
            <p class="text-muted small mb-0">Average rating: <strong class="text-dark"><i class="bi bi-star-fill text-warning me-1"></i>${avg} / 5.0</strong> (${received.length} received)</p>
          </div>
          <a href="#dashboard" class="btn btn-outline-secondary">Back to Dashboard</a>
        </div>
        <ul class="nav nav-pills gap-2 mb-4">
          <li class="nav-item"><a class="nav-link ${tab === "received" ? "active" : "bg-white border text-dark"}" href="#reviews?tab=received">Received (${received.length})</a></li>
          <li class="nav-item"><a class="nav-link ${tab === "given" ? "active" : "bg-white border text-dark"}" href="#reviews?tab=given">Given (${given.length})</a></li>
        </ul>
        <div class="d-flex flex-column gap-3">
          ${
            shown.length
              ? shown
                  .map(
                    (r) => `<div class="fh-card p-4">
                      <div class="d-flex justify-content-between align-items-start flex-wrap gap-2 mb-2">
                        <div>
                          <strong class="text-dark">${tab === "given" ? `For @${escapeHtml(r.reviewee)}` : `@${escapeHtml(r.reviewer)}`}</strong>
                          <div class="small text-muted">Project: <a href="#contract/${encodeURIComponent(r.contractId)}" class="text-primary">${escapeHtml(r.projectTitle)}</a></div>
                        </div>
                        <div class="text-end">
                          <span class="fh-stars fw-bold"><i class="bi bi-star-fill"></i> ${r.rating}/5</span>
                          <div class="small text-muted">${escapeHtml(new Date(r.createdAt).toLocaleDateString())}</div>
                        </div>
                      </div>
                      <p class="small text-secondary mb-0" style="white-space: pre-line;">${escapeHtml(r.comment)}</p>
                    </div>`
                  )
                  .join("")
              : `<div class="fh-card p-5 text-center text-muted"><i class="bi bi-star fs-1 text-warning d-block mb-2"></i><h5 class="fw-bold text-dark">No reviews yet</h5><p class="small mb-0">Complete contracts to exchange ratings and feedback.</p></div>`
          }
        </div>
      </div>`;
  }

  function renderAdminView(params) {
    const tab = (params.get("tab") || "overview").toLowerCase();
    const users = loadUsers();
    const customProjects = loadCustomProjects();
    const allProjects = getAllProjects();
    const contracts = loadContracts();
    const reviews = loadReviews();
    let contacts = [];
    try {
      contacts = JSON.parse(localStorage.getItem(STORAGE_KEYS.contacts) || "[]");
    } catch {
      contacts = [];
    }
    const completedVolume = contracts
      .filter((c) => c.status === "COMPLETED")
      .reduce((acc, c) => acc + Number(c.amount || 0), 0);
    const activeContracts = contracts.filter((c) => c.status === "ACTIVE").length;
    const openProjects = allProjects.filter((p) => (p.status || "OPEN") === "OPEN").length;
    const avgRating = reviews.length
      ? (reviews.reduce((a, r) => a + Number(r.rating), 0) / reviews.length).toFixed(1)
      : "0.0";

    const sidebar = `
      <div class="fh-dash-sidebar">
        <div class="d-flex align-items-center gap-3 pb-3 mb-3 border-bottom">
          <span class="fh-avatar fh-avatar-slate"><i class="bi bi-shield-check"></i></span>
          <div><div class="fw-bold">Admin Console</div><div class="small text-muted">FreelanceHub</div></div>
        </div>
        <nav class="nav flex-column fh-dash-nav">
          <a class="nav-link ${tab === "overview" ? "active" : ""}" href="#admin?tab=overview"><i class="bi bi-speedometer2"></i>Overview</a>
          <a class="nav-link ${tab === "users" ? "active" : ""}" href="#admin?tab=users"><i class="bi bi-people"></i>Users (${users.length})</a>
          <a class="nav-link ${tab === "projects" ? "active" : ""}" href="#admin?tab=projects"><i class="bi bi-folder2-open"></i>Projects (${allProjects.length})</a>
          <a class="nav-link ${tab === "contracts" ? "active" : ""}" href="#admin?tab=contracts"><i class="bi bi-file-earmark-check"></i>Contracts (${contracts.length})</a>
          <a class="nav-link ${tab === "reviews" ? "active" : ""}" href="#admin?tab=reviews"><i class="bi bi-star"></i>Reviews (${reviews.length})</a>
          <a class="nav-link ${tab === "contacts" ? "active" : ""}" href="#admin?tab=contacts"><i class="bi bi-envelope"></i>Inquiries (${contacts.length})</a>
        </nav>
      </div>`;

    let body = "";
    if (tab === "users") {
      body = `<h2 class="fw-bold mb-3">Manage Users</h2>
        <div class="fh-card p-3 p-md-4"><div class="table-responsive"><table class="table fh-table mb-0"><thead><tr><th>Name</th><th>Username</th><th>Email</th><th>Role</th></tr></thead><tbody>
          ${users.length ? users.map((u) => `<tr><td class="fw-semibold">${escapeHtml(u.firstName)} ${escapeHtml(u.lastName)}</td><td class="small">@${escapeHtml(u.username)}</td><td class="small">${escapeHtml(u.email)}</td><td><span class="badge bg-primary-soft">${escapeHtml(u.role)}</span></td></tr>`).join("") : `<tr><td colspan="4" class="text-center text-muted py-4">No registered users yet in this browser preview.</td></tr>`}
        </tbody></table></div></div>`;
    } else if (tab === "projects") {
      body = `<h2 class="fw-bold mb-3">Manage Custom Projects</h2>
        <div class="fh-card p-3 p-md-4"><div class="table-responsive"><table class="table fh-table mb-0"><thead><tr><th>Title</th><th>Owner</th><th>Status</th><th class="text-end">Action</th></tr></thead><tbody>
          ${customProjects.length ? customProjects.map((p) => `<tr><td><a href="#project/${encodeURIComponent(p.slug)}" class="fw-semibold text-dark">${escapeHtml(p.title)}</a></td><td class="small">@${escapeHtml(p.ownerUsername)}</td><td><span class="badge bg-primary-soft">${escapeHtml(p.status)}</span></td><td class="text-end"><button type="button" class="btn btn-sm btn-outline-secondary me-1" data-admin-proj-toggle="${escapeHtml(p.slug)}">${p.status === "OPEN" ? "Close" : "Reopen"}</button><button type="button" class="btn btn-sm btn-outline-danger" data-admin-proj-delete="${escapeHtml(p.slug)}"><i class="bi bi-trash"></i></button></td></tr>`).join("") : `<tr><td colspan="4" class="text-center text-muted py-4">No custom posted projects yet (${allProjects.length} sample catalog projects active).</td></tr>`}
        </tbody></table></div></div>`;
    } else if (tab === "contracts") {
      body = `<h2 class="fw-bold mb-3">Platform Contracts</h2>
        <div class="fh-card p-3 p-md-4"><div class="table-responsive"><table class="table fh-table mb-0"><thead><tr><th>Project</th><th>Client</th><th>Freelancer</th><th>Amount</th><th>Status</th></tr></thead><tbody>
          ${contracts.length ? contracts.map((c) => `<tr><td class="fw-semibold">${escapeHtml(c.projectTitle)}</td><td class="small">@${escapeHtml(c.clientUsername)}</td><td class="small">@${escapeHtml(c.freelancerUsername)}</td><td class="fw-semibold">$${Number(c.amount || 0).toLocaleString()}</td><td><span class="badge ${c.status === "COMPLETED" ? "bg-success-soft" : c.status === "ACTIVE" ? "bg-primary-soft" : "bg-danger-soft"}">${escapeHtml(c.status)}</span></td></tr>`).join("") : `<tr><td colspan="5" class="text-center text-muted py-4">No contracts created yet.</td></tr>`}
        </tbody></table></div></div>`;
    } else if (tab === "reviews") {
      body = `<h2 class="fw-bold mb-3">Moderate Reviews</h2>
        <div class="d-flex flex-column gap-3">
          ${reviews.length ? reviews.map((r) => `<div class="fh-card p-4"><div class="d-flex justify-content-between align-items-start mb-2"><div><strong>@${escapeHtml(r.reviewer)} → @${escapeHtml(r.reviewee)}</strong><div class="small text-muted">${escapeHtml(r.projectTitle)}</div></div><div class="d-flex align-items-center gap-2"><span class="fh-stars fw-bold"><i class="bi bi-star-fill"></i> ${r.rating}/5</span><button type="button" class="btn btn-sm btn-outline-danger" data-admin-rev-delete="${escapeHtml(r.id)}"><i class="bi bi-trash"></i></button></div></div><p class="small text-secondary mb-0">${escapeHtml(r.comment)}</p></div>`).join("") : `<div class="fh-card p-5 text-center text-muted">No reviews published yet.</div>`}
        </div>`;
    } else if (tab === "contacts") {
      body = `<h2 class="fw-bold mb-3">Contact Inquiries</h2>
        <div class="d-flex flex-column gap-3">
          ${contacts.length ? contacts.map((ct) => `<div class="fh-card p-4"><div class="d-flex justify-content-between mb-1"><strong>${escapeHtml(ct.subject)}</strong><span class="small text-muted">${escapeHtml(new Date(ct.createdAt).toLocaleDateString())}</span></div><div class="small text-muted mb-2">${escapeHtml(ct.name)} (${escapeHtml(ct.email)})</div><p class="small text-secondary mb-0">${escapeHtml(ct.message)}</p></div>`).join("") : `<div class="fh-card p-5 text-center text-muted">No contact inquiries submitted yet.</div>`}
        </div>`;
    } else {
      body = `<div class="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-2">
          <div><h2 class="fw-bold mb-1">Platform Overview</h2><p class="text-muted small mb-0">Live preview of the custom Django Admin Console mounted at <code>/admin/</code>.</p></div>
          <a href="#admin?tab=contacts" class="btn btn-outline-primary btn-sm">${contacts.length} Contact Inquiries</a>
        </div>
        <div class="row g-3 mb-4">
          <div class="col-6 col-xl-3"><div class="fh-kpi-card"><div class="fh-kpi-value">${users.length}</div><div class="small text-muted">Registered Users</div></div></div>
          <div class="col-6 col-xl-3"><div class="fh-kpi-card"><div class="fh-kpi-value text-primary">${allProjects.length}</div><div class="small text-muted">Projects (${openProjects} open)</div></div></div>
          <div class="col-6 col-xl-3"><div class="fh-kpi-card"><div class="fh-kpi-value text-success">${activeContracts}</div><div class="small text-muted">Active Contracts</div></div></div>
          <div class="col-6 col-xl-3"><div class="fh-kpi-card"><div class="fh-kpi-value">$${completedVolume.toLocaleString()}</div><div class="small text-muted">Completed Volume</div></div></div>
        </div>
        <div class="row g-3">
          <div class="col-md-6"><div class="fh-card p-4"><div class="small text-muted">Total Proposals</div><div class="fs-3 fw-bold">${loadProposals().length}</div></div></div>
          <div class="col-md-6"><div class="fh-card p-4"><div class="small text-muted">Reviews (Average Rating)</div><div class="fs-3 fw-bold">${reviews.length} <span class="fs-6 text-warning"><i class="bi bi-star-fill"></i> ${avgRating}</span></div></div></div>
        </div>`;
    }

    return `<div class="container py-4"><div class="row g-4"><div class="col-lg-3">${sidebar}</div><div class="col-lg-9">${body}</div></div></div>`;
  }

  function renderFreelancersView(params) {
    const q = (params.get("q") || "").trim().toLowerCase();
    const exp = params.get("experience") || "";
    const maxRate = params.get("max_rate") ? Number(params.get("max_rate")) : null;

    const filtered = FREELANCERS.filter((f) => {
      if (q && !(f.name + " " + f.title + " " + f.bio + " " + f.skills.join(" ")).toLowerCase().includes(q)) return false;
      if (exp && f.experience !== exp) return false;
      if (maxRate && f.rate > maxRate) return false;
      return true;
    });

    return `
      <section class="fh-section">
        <div class="container">
          <h1 class="fw-bold mb-1">Find Top Freelancers</h1>
          <p class="text-muted mb-4">Showing ${filtered.length} professional${filtered.length === 1 ? "" : "s"}.</p>
          <div class="fh-card p-3 p-md-4 mb-4">
            <form id="fh-talent-filter" class="row g-2 align-items-end">
              <div class="col-md-5"><label class="form-label">Search</label><input type="text" id="tf-q" value="${escapeHtml(params.get("q") || "")}" class="form-control" placeholder="Name, title, or skill..." /></div>
              <div class="col-6 col-md-3"><label class="form-label">Experience</label><select id="tf-exp" class="form-select"><option value="">Any</option><option value="ENTRY" ${exp === "ENTRY" ? "selected" : ""}>Entry Level</option><option value="INTERMEDIATE" ${exp === "INTERMEDIATE" ? "selected" : ""}>Intermediate</option><option value="EXPERT" ${exp === "EXPERT" ? "selected" : ""}>Expert</option></select></div>
              <div class="col-6 col-md-2"><label class="form-label">Max $/hr</label><input type="number" id="tf-rate" value="${escapeHtml(params.get("max_rate") || "")}" class="form-control" placeholder="e.g. 70" /></div>
              <div class="col-md-2 d-flex gap-2"><button type="submit" class="btn btn-primary w-100">Filter</button><a href="#freelancers" class="btn btn-outline-secondary"><i class="bi bi-x-lg"></i></a></div>
            </form>
          </div>
          <div class="row g-4">
            ${
              filtered.length
                ? filtered
                    .map(
                      (f) => `
                  <div class="col-md-6 col-lg-4">
                    <div class="fh-card fh-card-hover p-4 h-100 d-flex flex-column">
                      <div class="d-flex align-items-center gap-3 mb-3">
                        <span class="fh-avatar ${f.avatarClass}">${escapeHtml(f.initials)}</span>
                        <div><h6 class="fw-bold mb-0">${escapeHtml(f.name)}</h6><div class="small text-muted">${escapeHtml(f.title)}</div></div>
                      </div>
                      <p class="small text-muted flex-grow-1">${escapeHtml(f.bio)}</p>
                      <div class="d-flex flex-wrap gap-1 mb-3">${f.skills.map((s) => `<span class="fh-skill-tag">${escapeHtml(s)}</span>`).join("")}</div>
                      <div class="pt-3 border-top d-flex justify-content-between align-items-center">
                        <div><span class="fh-price">$${f.rate}/hr</span> <span class="small fh-stars ms-1"><i class="bi bi-star-fill"></i> ${f.rating.toFixed(1)}</span></div>
                        <a href="#freelancer/${encodeURIComponent(f.username)}" class="btn btn-sm btn-outline-primary">View Profile</a>
                      </div>
                    </div>
                  </div>`
                    )
                    .join("")
                : `<div class="col-12"><div class="fh-card p-5 text-center text-muted">No freelancers found matching your filters.</div></div>`
            }
          </div>
        </div>
      </section>`;
  }

  function renderFreelancerDetailView(username) {
    const f = FREELANCERS.find((x) => x.username === username);
    if (!f) return `<section class="fh-section"><div class="container"><div class="fh-card p-5 text-center"><h4>Freelancer not found</h4><a href="#freelancers" class="btn btn-primary mt-3">Back to Talent</a></div></div></section>`;
    return `
      <section class="fh-section">
        <div class="container">
          <a href="#freelancers" class="small text-primary fw-semibold d-inline-flex align-items-center gap-1 mb-3"><i class="bi bi-arrow-left"></i>Back to Freelancers</a>
          <div class="row g-4">
            <div class="col-lg-4">
              <div class="fh-card p-4 text-center">
                <span class="fh-avatar fh-avatar-lg ${f.avatarClass} mx-auto mb-3">${escapeHtml(f.initials)}</span>
                <h4 class="fw-bold mb-1">${escapeHtml(f.name)}</h4>
                <p class="small text-muted mb-2">${escapeHtml(f.title)}</p>
                <div class="fh-stars mb-3"><i class="bi bi-star-fill"></i> ${f.rating.toFixed(1)} <span class="text-muted small">(${f.reviews} reviews)</span></div>
                <div class="fh-price fs-4 mb-3">$${f.rate}/hr</div>
                <span class="badge bg-success-soft">${escapeHtml(f.availability)}</span>
                <hr />
                <div class="text-start small d-flex flex-column gap-2">
                  <div><i class="bi bi-geo-alt me-2 text-primary"></i>${escapeHtml(f.location)}</div>
                  <div><i class="bi bi-translate me-2 text-primary"></i>${escapeHtml(f.languages)}</div>
                  <div><i class="bi bi-check2-circle me-2 text-primary"></i>${f.completed} completed projects</div>
                </div>
              </div>
            </div>
            <div class="col-lg-8">
              <div class="fh-card p-4 mb-4">
                <h5 class="fw-bold mb-2">About</h5>
                <p class="text-secondary mb-3">${escapeHtml(f.bio)}</p>
                <h6 class="fw-bold mb-2">Skills</h6>
                <div class="d-flex flex-wrap gap-2">${f.skills.map((s) => `<span class="fh-skill-tag">${escapeHtml(s)}</span>`).join("")}</div>
              </div>
              <div class="fh-card p-4">
                <h5 class="fw-bold mb-3">Recent Client Review</h5>
                <div class="d-flex justify-content-between"><span class="fw-bold small">Northwave Logistics</span><span class="fh-stars small">5/5 <i class="bi bi-star-fill"></i></span></div>
                <p class="small text-muted mb-0 mt-1">Clear communication, clean code delivery, and met every milestone ahead of schedule.</p>
              </div>
            </div>
          </div>
        </div>
      </section>`;
  }

  function renderCategoriesView() {
    return `
      <section class="fh-section">
        <div class="container">
          <h1 class="fw-bold mb-2">All Categories</h1>
          <p class="text-muted mb-4">Find projects by discipline and expertise area.</p>
          <div class="row g-3">
            ${CATEGORIES.map(
              (c) => `
              <div class="col-sm-6 col-md-4 col-lg-3">
                <a href="#jobs?category=${encodeURIComponent(c.slug)}" class="fh-card fh-card-hover p-4 d-block h-100">
                  <div class="fh-category-icon mb-3"><i class="bi ${c.icon}"></i></div>
                  <h6 class="fw-bold mb-1">${escapeHtml(c.name)}</h6>
                  <p class="small text-muted mb-2">${escapeHtml(c.desc)}</p>
                  <div class="small fw-semibold text-primary">${c.count} open projects</div>
                </a>
              </div>`
            ).join("")}
          </div>
        </div>
      </section>`;
  }

  function renderAboutView() {
    return `
      <section class="fh-section bg-white border-bottom">
        <div class="container">
          <div class="row align-items-center g-5">
            <div class="col-lg-7">
              <span class="fh-eyebrow mb-3">About FreelanceHub</span>
              <h1 class="fw-bold display-5 mb-3">Connecting ambitious teams with independent experts.</h1>
              <p class="lead text-secondary mb-0">FreelanceHub is a clean, transparent marketplace built so businesses can hire skilled professionals efficiently and freelancers can build sustainable independent careers without friction.</p>
            </div>
            <div class="col-lg-5">
              <div class="fh-card p-4">
                <div class="mb-3 d-flex gap-3 align-items-start"><span class="fh-category-icon flex-shrink-0"><i class="bi bi-eye"></i></span><div><h6 class="fw-bold mb-1">Transparent Proposals</h6><p class="small text-muted mb-0">Clear budgets, realistic timelines, and direct discussion.</p></div></div>
                <div class="mb-3 d-flex gap-3 align-items-start"><span class="fh-category-icon flex-shrink-0"><i class="bi bi-shield-check"></i></span><div><h6 class="fw-bold mb-1">Structured Contracts</h6><p class="small text-muted mb-0">Every accepted bid converts into a tracked contract with versioned submissions.</p></div></div>
                <div class="d-flex gap-3 align-items-start"><span class="fh-category-icon flex-shrink-0"><i class="bi bi-star"></i></span><div><h6 class="fw-bold mb-1">Mutual Trust</h6><p class="small text-muted mb-0">Authentic ratings unlocked strictly after contract completion.</p></div></div>
              </div>
            </div>
          </div>
        </div>
      </section>`;
  }

  function renderContactView() {
    const user = getCurrentUser();
    return `
      <section class="fh-section">
        <div class="container">
          <div class="row g-5">
            <div class="col-lg-5">
              <span class="fh-eyebrow mb-3">Contact Support</span>
              <h1 class="fw-bold mb-3">We're here to help</h1>
              <p class="text-muted mb-4">Have a question about hiring, proposals, accounts, or partnerships? Send us a message and our team will respond shortly.</p>
              <div class="fh-card p-4">
                <div class="d-flex gap-3 mb-3"><i class="bi bi-envelope text-primary fs-5"></i><div><div class="fw-semibold small">Email</div><div class="small text-muted">support@freelancehub.local</div></div></div>
                <div class="d-flex gap-3"><i class="bi bi-clock text-primary fs-5"></i><div><div class="fw-semibold small">Response Time</div><div class="small text-muted">Within 1 business day</div></div></div>
              </div>
            </div>
            <div class="col-lg-7">
              <div class="fh-card p-4 p-lg-5">
                <form id="fh-contact-form" novalidate>
                  <div class="row g-3 mb-3">
                    <div class="col-sm-6"><label class="form-label" for="ct-name">Full Name</label><input type="text" id="ct-name" class="form-control" value="${user ? escapeHtml(user.firstName + " " + user.lastName) : ""}" placeholder="Your full name" required /></div>
                    <div class="col-sm-6"><label class="form-label" for="ct-email">Email Address</label><input type="email" id="ct-email" class="form-control" value="${user ? escapeHtml(user.email) : ""}" placeholder="you@example.com" required /></div>
                  </div>
                  <div class="mb-3"><label class="form-label" for="ct-subject">Subject</label><input type="text" id="ct-subject" class="form-control" placeholder="How can we help?" required /></div>
                  <div class="mb-4"><label class="form-label" for="ct-message">Message</label><textarea id="ct-message" class="form-control" rows="5" placeholder="Tell us more about your inquiry..." required></textarea></div>
                  <button type="submit" class="btn btn-primary btn-lg px-4">Send Message</button>
                </form>
              </div>
            </div>
          </div>
        </div>
      </section>`;
  }

  function renderSimpleInfoView(title, bodyHtml) {
    return `<section class="fh-section"><div class="container" style="max-width: 820px;"><h1 class="fw-bold mb-3">${escapeHtml(title)}</h1><div class="fh-card p-4 p-lg-5 text-secondary">${bodyHtml}</div></div></section>`;
  }

  function renderDashboardView() {
    const user = getCurrentUser();
    if (!user) {
      showFlash("Please sign in to access your dashboard.", "info");
      navigate("#login");
      return "";
    }
    const isClient = user.role === "CLIENT";
    const myProjects = isClient ? loadCustomProjects().filter((p) => p.ownerUsername === user.username) : [];
    const openCount = myProjects.filter((p) => p.status === "OPEN").length;
    const myProposals = !isClient ? loadProposals().filter((pr) => pr.freelancerUsername === user.username) : [];
    const myContracts = loadContracts().filter((c) => (isClient ? c.clientUsername === user.username : c.freelancerUsername === user.username));
    const activeContracts = myContracts.filter((c) => c.status === "ACTIVE");
    const completedTotal = myContracts
      .filter((c) => c.status === "COMPLETED")
      .reduce((acc, c) => acc + Number(c.amount || 0), 0);
    return `
      <div class="container py-4">
        <div class="row g-4">
          <div class="col-lg-3">
            <div class="fh-dash-sidebar">
              <div class="d-flex align-items-center gap-3 pb-3 mb-3 border-bottom">
                <span class="fh-avatar ${isClient ? "fh-avatar-slate" : "fh-avatar-blue"}">${escapeHtml(user.firstName.charAt(0).toUpperCase())}</span>
                <div><div class="fw-bold">${escapeHtml(user.firstName)} ${escapeHtml(user.lastName)}</div><div class="small text-muted">${isClient ? "Client" : "Freelancer"}</div></div>
              </div>
              <nav class="nav flex-column fh-dash-nav">
                <a class="nav-link active" href="#dashboard"><i class="bi bi-speedometer2"></i>Dashboard</a>
                ${
                  isClient
                    ? `<a class="nav-link" href="#projects/create"><i class="bi bi-plus-circle"></i>Post New Project</a>
                       <a class="nav-link" href="#my-projects"><i class="bi bi-folder2-open"></i>My Posted Projects</a>
                       <a class="nav-link" href="#contracts"><i class="bi bi-file-earmark-check"></i>My Contracts</a>`
                    : `<a class="nav-link" href="#my-proposals"><i class="bi bi-send"></i>My Proposals</a>
                       <a class="nav-link" href="#contracts"><i class="bi bi-file-earmark-check"></i>My Contracts</a>
                       <a class="nav-link" href="#jobs"><i class="bi bi-search"></i>Browse Projects</a>`
                }
                <a class="nav-link" href="#messages"><i class="bi bi-chat-dots"></i>Messages</a>
                <a class="nav-link" href="#notifications"><i class="bi bi-bell"></i>Notifications</a>
                <a class="nav-link" href="#reviews"><i class="bi bi-star"></i>Reviews &amp; Ratings</a>
                <a class="nav-link" href="#freelancers"><i class="bi bi-people"></i>Find Freelancers</a>
                <a class="nav-link" href="#contact"><i class="bi bi-life-preserver"></i>Support</a>
              </nav>
            </div>
          </div>
          <div class="col-lg-9">
            <div class="d-flex flex-wrap justify-content-between align-items-center mb-4 gap-2">
              <div>
                <h2 class="fw-bold mb-1">Welcome, ${escapeHtml(user.firstName)}!</h2>
                <p class="text-muted small mb-0">${isClient ? "Manage posted projects, proposals, and active contracts." : "Track your proposals, active contracts, earnings, and rating."}</p>
              </div>
              ${
                isClient
                  ? `<div class="d-flex gap-2"><a href="#my-projects" class="btn btn-outline-secondary">My Projects</a><a href="#projects/create" class="btn btn-primary"><i class="bi bi-plus-lg me-1"></i>Post New Project</a></div>`
                  : `<a href="#jobs" class="btn btn-primary">Find Projects</a>`
              }
            </div>
            <div class="row g-3 mb-4">
              <div class="col-6 col-xl-4"><div class="fh-kpi-card"><div class="fh-kpi-icon bg-primary-soft mb-2"><i class="bi bi-file-earmark-text"></i></div><div class="fh-kpi-value">${isClient ? myProjects.length : myProposals.length}</div><div class="small text-muted">${isClient ? `Posted Projects (${openCount} open)` : "Total Proposals"}</div></div></div>
              <div class="col-6 col-xl-4"><div class="fh-kpi-card"><div class="fh-kpi-icon bg-success-soft mb-2"><i class="bi bi-briefcase"></i></div><div class="fh-kpi-value">${activeContracts.length}</div><div class="small text-muted">Active Contracts</div></div></div>
              <div class="col-12 col-xl-4"><div class="fh-kpi-card"><div class="fh-kpi-icon bg-warning-soft mb-2"><i class="bi bi-currency-dollar"></i></div><div class="fh-kpi-value">$${completedTotal.toLocaleString()}</div><div class="small text-muted">${isClient ? "Total Spend" : "Total Earnings"}</div></div></div>
            </div>
            <div class="fh-card p-4 mb-4">
              <div class="d-flex justify-content-between align-items-center mb-3">
                <h5 class="fw-bold mb-0">Active Contracts</h5>
                <a href="#contracts" class="small text-primary fw-semibold">All Contracts <i class="bi bi-arrow-right"></i></a>
              </div>
              ${
                activeContracts.length
                  ? `<div class="table-responsive"><table class="table fh-table mb-0"><thead><tr><th>Project</th><th>${isClient ? "Freelancer" : "Client"}</th><th>Amount</th><th>Deliverables</th><th class="text-end">Action</th></tr></thead><tbody>
                      ${activeContracts.slice(0, 5).map((c) => `<tr><td><a href="#contract/${encodeURIComponent(c.id)}" class="fw-semibold text-dark">${escapeHtml(c.projectTitle)}</a></td><td class="small">${escapeHtml(isClient ? c.freelancerName : c.clientUsername)}</td><td class="fw-semibold">$${Number(c.amount || 0).toLocaleString()}</td><td class="small text-muted">${(c.submissions || []).length}</td><td class="text-end"><a href="#contract/${encodeURIComponent(c.id)}" class="btn btn-sm btn-outline-primary">Open</a></td></tr>`).join("")}
                    </tbody></table></div>`
                  : `<p class="small text-muted mb-0">No active contracts yet. ${isClient ? "Accept a proposal on one of your projects to start a contract." : "Once a client accepts your proposal, your contract workspace will appear here."}</p>`
              }
            </div>
            <div class="fh-card p-4">
              <div class="d-flex justify-content-between align-items-center mb-3">
                <h5 class="fw-bold mb-0">${isClient ? "Your Recent Projects" : "Recent Proposals"}</h5>
                ${isClient ? `<a href="#my-projects" class="small text-primary fw-semibold">Manage All <i class="bi bi-arrow-right"></i></a>` : `<a href="#my-proposals" class="small text-primary fw-semibold">View All <i class="bi bi-arrow-right"></i></a>`}
              </div>
              ${
                isClient && myProjects.length
                  ? `<div class="table-responsive"><table class="table fh-table mb-0"><thead><tr><th>Title</th><th>Budget</th><th>Bids</th><th>Status</th></tr></thead><tbody>
                      ${myProjects.slice(0, 5).map((p) => `<tr><td><a href="#project/${encodeURIComponent(p.slug)}" class="fw-semibold text-dark">${escapeHtml(p.title)}</a></td><td>${escapeHtml(p.budget)}</td><td><a href="#project-proposals/${encodeURIComponent(p.slug)}" class="badge bg-primary-soft text-decoration-none">${getProposalCountFor(p.slug, p.proposals)} bids</a></td><td><span class="badge ${p.status === "OPEN" ? "bg-success-soft" : p.status === "IN_PROGRESS" ? "bg-primary-soft" : p.status === "COMPLETED" ? "bg-success-soft" : "bg-warning-soft"}">${escapeHtml(p.status)}</span></td></tr>`).join("")}
                    </tbody></table></div>`
                  : !isClient && myProposals.length
                  ? `<div class="table-responsive"><table class="table fh-table mb-0"><thead><tr><th>Project</th><th>Bid</th><th>Delivery</th><th>Status</th></tr></thead><tbody>
                      ${myProposals.slice(0, 5).map((pr) => `<tr><td><a href="#project/${encodeURIComponent(pr.projectSlug)}" class="fw-semibold text-dark">${escapeHtml(pr.projectTitle)}</a></td><td>$${Number(pr.budget).toLocaleString()}</td><td>${pr.days} days</td><td><span class="badge ${pr.status === "ACCEPTED" ? "bg-success-soft" : pr.status === "PENDING" ? "bg-primary-soft" : "bg-danger-soft"}">${escapeHtml(pr.status)}</span></td></tr>`).join("")}
                    </tbody></table></div>`
                  : `<p class="small text-muted mb-0">${
                      isClient
                        ? 'No projects posted yet. Click <a href="#projects/create" class="text-primary fw-semibold">Post New Project</a> to publish your first listing.'
                        : 'No proposals submitted yet. Browse <a href="#jobs" class="text-primary fw-semibold">open projects</a> and send your first bid.'
                    }</p>`
              }
            </div>
          </div>
        </div>
      </div>`;
  }

  function bindViewEvents(route) {
    // Hero search
    const heroSearch = document.getElementById("fh-hero-search");
    if (heroSearch) {
      heroSearch.addEventListener("submit", (e) => {
        e.preventDefault();
        const q = (document.getElementById("fh-hero-q").value || "").trim();
        navigate(q ? `#jobs?q=${encodeURIComponent(q)}` : "#jobs");
      });
    }

    // Jobs filter
    const jobsFilter = document.getElementById("fh-jobs-filter");
    if (jobsFilter) {
      jobsFilter.addEventListener("submit", (e) => {
        e.preventDefault();
        const params = new URLSearchParams();
        const q = document.getElementById("jf-q").value.trim();
        const cat = document.getElementById("jf-cat").value;
        const type = document.getElementById("jf-type").value;
        const exp = document.getElementById("jf-exp").value;
        const sort = document.getElementById("jf-sort").value;
        const minB = document.getElementById("jf-min").value.trim();
        const maxB = document.getElementById("jf-max").value.trim();
        if (q) params.set("q", q);
        if (cat) params.set("category", cat);
        if (type) params.set("type", type);
        if (exp) params.set("experience", exp);
        if (sort && sort !== "newest") params.set("sort", sort);
        if (minB) params.set("min_budget", minB);
        if (maxB) params.set("max_budget", maxB);
        navigate(params.toString() ? `#jobs?${params.toString()}` : "#jobs");
      });
    }

    // Create / Edit Project form
    const projForm = document.getElementById("fh-project-form");
    if (projForm) {
      projForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const user = getCurrentUser();
        const errBox = document.getElementById("fh-proj-err");
        const fail = (msg) => {
          errBox.textContent = msg;
          errBox.classList.remove("d-none");
        };
        const title = document.getElementById("pf-title").value.trim();
        const catSlug = document.getElementById("pf-cat").value;
        const catObj = CATEGORIES.find((c) => c.slug === catSlug) || CATEGORIES[0];
        const status = document.getElementById("pf-status").value;
        const description = document.getElementById("pf-desc").value.trim();
        const type = document.getElementById("pf-type").value;
        const experience = document.getElementById("pf-exp").value;
        const minBudget = Number(document.getElementById("pf-min").value);
        const maxBudget = Number(document.getElementById("pf-max").value);
        const deadline = document.getElementById("pf-deadline").value;
        const skillsRaw = document.getElementById("pf-skills").value;
        const skills = skillsRaw.split(",").map((s) => s.trim()).filter(Boolean);

        if (title.length < 5) return fail("Project title must be at least 5 characters.");
        if (description.length < 30) return fail("Description must be at least 30 characters.");
        if (!minBudget || minBudget < 1 || !maxBudget || maxBudget < 1) return fail("Enter positive minimum and maximum budgets.");
        if (maxBudget < minBudget) return fail("Maximum budget must be greater than or equal to minimum budget.");

        const expLabels = { ENTRY: "Entry Level", INTERMEDIATE: "Intermediate", EXPERT: "Expert" };
        const editSlug = projForm.getAttribute("data-edit-slug");
        const custom = loadCustomProjects();

        if (editSlug) {
          const idx = custom.findIndex((p) => p.slug === editSlug && p.ownerUsername === user.username);
          if (idx !== -1) {
            custom[idx] = {
              ...custom[idx],
              title,
              category: catObj.slug,
              categoryName: catObj.name,
              status,
              description,
              type,
              typeLabel: type === "HOURLY" ? "Hourly" : "Fixed Price",
              experience,
              experienceLabel: expLabels[experience],
              minBudget,
              maxBudget,
              budget: formatBudgetDisplay(minBudget, maxBudget, type),
              deadline,
              skills,
            };
            saveCustomProjects(custom);
            showFlash(`Project "${title}" updated successfully.`, "success");
            navigate(`#project/${encodeURIComponent(editSlug)}`);
            return;
          }
        }

        const slug = slugifyTitle(title);
        custom.unshift({
          slug,
          title,
          category: catObj.slug,
          categoryName: catObj.name,
          status,
          description,
          type,
          typeLabel: type === "HOURLY" ? "Hourly" : "Fixed Price",
          experience,
          experienceLabel: expLabels[experience],
          minBudget,
          maxBudget,
          budget: formatBudgetDisplay(minBudget, maxBudget, type),
          deadline,
          skills,
          proposals: 0,
          client: `${user.firstName} ${user.lastName}`,
          ownerUsername: user.username,
          isCustom: true,
        });
        saveCustomProjects(custom);
        showFlash(`Project "${title}" ${status === "OPEN" ? "published" : "saved as draft"}.`, "success");
        navigate(`#project/${encodeURIComponent(slug)}`);
      });
    }

    // Publish / Close toggle buttons
    document.querySelectorAll("[data-proj-toggle]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const user = getCurrentUser();
        const slug = btn.getAttribute("data-proj-toggle");
        const custom = loadCustomProjects();
        const item = custom.find((p) => p.slug === slug && user && p.ownerUsername === user.username);
        if (!item) return;
        item.status = item.status === "OPEN" ? "CLOSED" : "OPEN";
        saveCustomProjects(custom);
        showFlash(`Project "${item.title}" is now ${item.status}.`, "info");
        renderRoute();
      });
    });

    // Delete project buttons
    document.querySelectorAll("[data-proj-delete]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const user = getCurrentUser();
        const slug = btn.getAttribute("data-proj-delete");
        const custom = loadCustomProjects();
        const target = custom.find((p) => p.slug === slug && user && p.ownerUsername === user.username);
        if (!target) return;
        if (!window.confirm(`Delete "${target.title}"? This cannot be undone.`)) return;
        saveCustomProjects(custom.filter((p) => p.slug !== slug));
        showFlash(`Project "${target.title}" deleted.`, "info");
        navigate("#my-projects");
      });
    });

    // Submit / Edit Proposal form
    const propForm = document.getElementById("fh-proposal-form");
    if (propForm) {
      propForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const user = getCurrentUser();
        const errBox = document.getElementById("fh-prop-err");
        const fail = (msg) => {
          errBox.textContent = msg;
          errBox.classList.remove("d-none");
        };
        const projectSlug = propForm.getAttribute("data-project-slug");
        const editId = propForm.getAttribute("data-edit-id");
        const budget = Number(document.getElementById("pr-budget").value);
        const days = Number(document.getElementById("pr-days").value);
        const coverLetter = document.getElementById("pr-letter").value.trim();

        if (!budget || budget < 1) return fail("Proposed budget must be at least $1.");
        if (!days || days < 1 || days > 365) return fail("Estimated delivery must be between 1 and 365 days.");
        if (coverLetter.length < 40) return fail("Cover letter must be at least 40 characters.");

        const list = loadProposals();
        if (editId) {
          const item = list.find((pr) => String(pr.id) === String(editId) && pr.freelancerUsername === user.username && pr.status === "PENDING");
          if (item) {
            item.budget = budget;
            item.days = days;
            item.coverLetter = coverLetter;
            saveProposals(list);
            showFlash("Proposal updated successfully.", "success");
            navigate("#my-proposals");
            return;
          }
        }
        const project = getAllProjects().find((x) => x.slug === projectSlug);
        if (!project) return fail("Project not found.");
        if (list.some((pr) => pr.projectSlug === projectSlug && pr.freelancerUsername === user.username)) {
          return fail("You have already submitted a proposal for this project.");
        }
        list.unshift({
          id: `prop-${Date.now()}`,
          projectSlug: project.slug,
          projectTitle: project.title,
          freelancerUsername: user.username,
          freelancerName: `${user.firstName} ${user.lastName}`,
          budget,
          days,
          coverLetter,
          status: "PENDING",
          createdAt: new Date().toISOString(),
        });
        saveProposals(list);
        showFlash("Your proposal has been submitted!", "success");
        navigate("#my-proposals");
      });
    }

    // Withdraw proposal
    document.querySelectorAll("[data-prop-withdraw]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-prop-withdraw");
        const user = getCurrentUser();
        const list = loadProposals();
        const item = list.find((pr) => String(pr.id) === String(id) && user && pr.freelancerUsername === user.username);
        if (!item || item.status !== "PENDING") return;
        if (!window.confirm(`Withdraw your proposal for "${item.projectTitle}"?`)) return;
        item.status = "WITHDRAWN";
        saveProposals(list);
        showFlash("Proposal withdrawn.", "info");
        renderRoute();
      });
    });

    // Accept proposal -> create contract & reject competing bids
    document.querySelectorAll("[data-prop-accept]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-prop-accept");
        const user = getCurrentUser();
        const proposals = loadProposals();
        const target = proposals.find((pr) => String(pr.id) === String(id));
        if (!target || target.status !== "PENDING") return;
        const projects = loadCustomProjects();
        const proj = projects.find((p) => p.slug === target.projectSlug && user && p.ownerUsername === user.username);
        if (!proj || proj.status !== "OPEN") return;
        if (!window.confirm(`Accept ${target.freelancerName}'s bid ($${target.budget}) and create a contract?`)) return;

        proposals.forEach((pr) => {
          if (pr.projectSlug === proj.slug && pr.status === "PENDING") {
            pr.status = pr.id === target.id ? "ACCEPTED" : "REJECTED";
          }
        });
        proj.status = "IN_PROGRESS";
        const contracts = loadContracts();
        contracts.unshift({
          id: `ctr-${Date.now()}`,
          projectSlug: proj.slug,
          projectTitle: proj.title,
          clientUsername: user.username,
          freelancerUsername: target.freelancerUsername,
          freelancerName: target.freelancerName,
          amount: target.budget,
          status: "ACTIVE",
          submissions: [],
          createdAt: new Date().toISOString(),
        });
        saveProposals(proposals);
        saveCustomProjects(projects);
        saveContracts(contracts);
        showFlash(`Hired ${target.freelancerName}! Contract created and project moved to In Progress.`, "success");
        renderRoute();
      });
    });

    // Reject proposal
    document.querySelectorAll("[data-prop-reject]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-prop-reject");
        const proposals = loadProposals();
        const target = proposals.find((pr) => String(pr.id) === String(id));
        if (!target || target.status !== "PENDING") return;
        target.status = "REJECTED";
        saveProposals(proposals);
        showFlash(`Declined proposal from ${target.freelancerName}.`, "info");
        renderRoute();
      });
    });

    // Phase 6: Submit / resubmit deliverable
    document.querySelectorAll("[data-contract-submit]").forEach((form) => {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const contractId = form.getAttribute("data-contract-submit");
        const user = getCurrentUser();
        const contracts = loadContracts();
        const ctr = contracts.find((x) => String(x.id) === String(contractId));
        if (!ctr || !user || ctr.freelancerUsername !== user.username || ctr.status !== "ACTIVE") return;
        const title = document.getElementById("sub-title").value.trim();
        const description = document.getElementById("sub-desc").value.trim();
        const rawLink = document.getElementById("sub-link").value.trim();
        if (!title || !description) {
          showFlash("Please provide a deliverable title and delivery notes.", "danger");
          renderRoute();
          return;
        }
        if (rawLink && !safeExternalUrl(rawLink)) {
          showFlash("External URL must start with http:// or https://.", "danger");
          renderRoute();
          return;
        }
        const subs = Array.isArray(ctr.submissions) ? ctr.submissions : [];
        const version = subs.reduce((m, s) => Math.max(m, Number(s.version || 0)), 0) + 1;
        subs.push({
          version,
          title,
          description,
          externalLink: rawLink ? safeExternalUrl(rawLink) : "",
          status: "SUBMITTED",
          revisions: [],
          submittedAt: new Date().toISOString(),
        });
        ctr.submissions = subs;
        saveContracts(contracts);
        showFlash(`Deliverable v${version} submitted for client review.`, "success");
        renderRoute();
      });
    });

    // Phase 6: Request revision on submission
    document.querySelectorAll("[data-rev-submit]").forEach((form) => {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const contractId = form.getAttribute("data-rev-submit");
        const version = Number(form.getAttribute("data-rev-version"));
        const user = getCurrentUser();
        const contracts = loadContracts();
        const ctr = contracts.find((x) => String(x.id) === String(contractId));
        if (!ctr || !user || ctr.clientUsername !== user.username || ctr.status !== "ACTIVE") return;
        const sub = (ctr.submissions || []).find((s) => Number(s.version) === version);
        if (!sub || sub.status !== "SUBMITTED") return;
        const textarea = form.querySelector("textarea");
        const feedback = textarea ? textarea.value.trim() : "";
        if (!feedback) return;
        sub.status = "REVISION_REQUESTED";
        sub.revisions = Array.isArray(sub.revisions) ? sub.revisions : [];
        sub.revisions.push({
          requestedBy: user.username,
          feedback,
          createdAt: new Date().toISOString(),
        });
        saveContracts(contracts);
        showFlash(`Revision requested on deliverable v${version}.`, "warning");
        renderRoute();
      });
    });

    // Phase 6: Approve deliverable & complete contract
    document.querySelectorAll("[data-sub-approve]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const contractId = btn.getAttribute("data-sub-approve");
        const version = Number(btn.getAttribute("data-sub-version"));
        const user = getCurrentUser();
        const contracts = loadContracts();
        const ctr = contracts.find((x) => String(x.id) === String(contractId));
        if (!ctr || !user || ctr.clientUsername !== user.username || ctr.status !== "ACTIVE") return;
        const sub = (ctr.submissions || []).find((s) => Number(s.version) === version);
        if (!sub || sub.status !== "SUBMITTED") return;
        if (!window.confirm(`Approve deliverable v${version} and mark this contract COMPLETED?`)) return;
        sub.status = "APPROVED";
        ctr.status = "COMPLETED";
        ctr.completedAt = new Date().toISOString();
        const projects = loadCustomProjects();
        const proj = projects.find((p) => p.slug === ctr.projectSlug);
        if (proj) {
          proj.status = "COMPLETED";
          saveCustomProjects(projects);
        }
        saveContracts(contracts);
        pushNotification(
          ctr.freelancerUsername,
          "CONTRACT_COMPLETED",
          "Contract Completed!",
          `Your deliverable v${version} for "${ctr.projectTitle}" was approved. You can now leave a review.`,
          `#contract/${encodeURIComponent(ctr.id)}`
        );
        showFlash("Deliverable approved! Contract and project marked as Completed.", "success");
        renderRoute();
      });
    });

    // Phase 6: Cancel contract
    document.querySelectorAll("[data-contract-cancel]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const contractId = btn.getAttribute("data-contract-cancel");
        const user = getCurrentUser();
        const contracts = loadContracts();
        const ctr = contracts.find((x) => String(x.id) === String(contractId));
        if (!ctr || !user || (ctr.clientUsername !== user.username && ctr.freelancerUsername !== user.username)) return;
        if (ctr.status !== "ACTIVE") return;
        if (!window.confirm("Cancel this active contract? This action cannot be undone.")) return;
        ctr.status = "CANCELLED";
        saveContracts(contracts);
        showFlash("Contract cancelled.", "info");
        renderRoute();
      });
    });

    // Phase 7: Send message in thread
    document.querySelectorAll("[data-msg-send]").forEach((form) => {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const convId = form.getAttribute("data-msg-send");
        const user = getCurrentUser();
        const textarea = form.querySelector("textarea");
        const body = textarea ? textarea.value.trim() : "";
        if (!user || !body) return;
        const list = loadConversations();
        const conv = list.find((c) => String(c.id) === String(convId));
        if (!conv || (conv.p1 !== user.username && conv.p2 !== user.username)) return;
        conv.messages = Array.isArray(conv.messages) ? conv.messages : [];
        conv.messages.push({
          id: `msg-${Date.now()}`,
          sender: user.username,
          body,
          isRead: false,
          createdAt: new Date().toISOString(),
        });
        conv.updatedAt = new Date().toISOString();
        saveConversations(list);
        const recipient = conv.p1 === user.username ? conv.p2 : conv.p1;
        pushNotification(
          recipient,
          "NEW_MESSAGE",
          `New message from @${user.username}`,
          body.slice(0, 120),
          `#messages/${encodeURIComponent(conv.id)}`
        );
        renderRoute();
      });
    });

    // Phase 7: Notifications mark read / open
    document.querySelectorAll("[data-notif-read]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-notif-read");
        const link = btn.getAttribute("data-notif-link") || "#notifications";
        const user = getCurrentUser();
        const list = loadNotifications();
        const n = list.find((x) => String(x.id) === String(id) && user && x.recipient === user.username);
        if (n && !n.isRead) {
          n.isRead = true;
          saveNotifications(list);
        }
        navigate(link);
      });
    });

    document.querySelectorAll("[data-notif-read-all]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const user = getCurrentUser();
        if (!user) return;
        const list = loadNotifications();
        list.forEach((n) => {
          if (n.recipient === user.username) n.isRead = true;
        });
        saveNotifications(list);
        showFlash("All notifications marked as read.", "success");
        renderRoute();
      });
    });

    // Phase 7: Submit review
    document.querySelectorAll("[data-review-submit]").forEach((form) => {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const contractId = form.getAttribute("data-review-submit");
        const user = getCurrentUser();
        const ctr = loadContracts().find((x) => String(x.id) === String(contractId));
        if (!user || !ctr || ctr.status !== "COMPLETED") return;
        if (ctr.clientUsername !== user.username && ctr.freelancerUsername !== user.username) return;
        const reviews = loadReviews();
        if (reviews.some((r) => String(r.contractId) === String(ctr.id) && r.reviewer === user.username)) return;
        const rating = Number(document.getElementById("rev-rating").value);
        const comment = document.getElementById("rev-comment").value.trim();
        if (!comment || rating < 1 || rating > 5) return;
        const reviewee = ctr.clientUsername === user.username ? ctr.freelancerUsername : ctr.clientUsername;
        reviews.unshift({
          id: `rev-${Date.now()}`,
          contractId: ctr.id,
          projectTitle: ctr.projectTitle,
          reviewer: user.username,
          reviewee,
          rating,
          comment,
          createdAt: new Date().toISOString(),
        });
        saveReviews(reviews);
        pushNotification(
          reviewee,
          "NEW_REVIEW",
          `New ${rating}-star review received`,
          `@${user.username} left a ${rating}/5 review on "${ctr.projectTitle}".`,
          "#reviews"
        );
        showFlash(`Thank you! Your ${rating}/5 review for @${reviewee} was published.`, "success");
        navigate(`#contract/${encodeURIComponent(ctr.id)}`);
      });
    });

    // Phase 8: Admin Console moderation actions
    document.querySelectorAll("[data-admin-proj-toggle]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const slug = btn.getAttribute("data-admin-proj-toggle");
        const list = loadCustomProjects();
        const p = list.find((x) => x.slug === slug);
        if (!p) return;
        p.status = p.status === "OPEN" ? "CLOSED" : "OPEN";
        saveCustomProjects(list);
        showFlash(`Project "${p.title}" status updated to ${p.status}.`, "info");
        renderRoute();
      });
    });

    document.querySelectorAll("[data-admin-proj-delete]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const slug = btn.getAttribute("data-admin-proj-delete");
        if (!window.confirm("Delete this project from the marketplace?")) return;
        saveCustomProjects(loadCustomProjects().filter((x) => x.slug !== slug));
        showFlash("Project deleted.", "warning");
        renderRoute();
      });
    });

    document.querySelectorAll("[data-admin-rev-delete]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-admin-rev-delete");
        if (!window.confirm("Remove this review permanently?")) return;
        saveReviews(loadReviews().filter((x) => String(x.id) !== String(id)));
        showFlash("Review removed.", "warning");
        renderRoute();
      });
    });

    // Talent filter
    const talentFilter = document.getElementById("fh-talent-filter");
    if (talentFilter) {
      talentFilter.addEventListener("submit", (e) => {
        e.preventDefault();
        const params = new URLSearchParams();
        const q = document.getElementById("tf-q").value.trim();
        const exp = document.getElementById("tf-exp").value;
        const rate = document.getElementById("tf-rate").value;
        if (q) params.set("q", q);
        if (exp) params.set("experience", exp);
        if (rate) params.set("max_rate", rate);
        navigate(params.toString() ? `#freelancers?${params.toString()}` : "#freelancers");
      });
    }

    // Register form
    const regForm = document.getElementById("fh-register-form");
    if (regForm) {
      regForm.querySelectorAll('input[name="role"].btn-check').forEach((radio) => {
        radio.addEventListener("change", () => {
          regForm.querySelectorAll(".fh-role-option").forEach((el) => el.classList.remove("active"));
          const lbl = regForm.querySelector(`label[for="${radio.id}"]`);
          if (lbl) lbl.classList.add("active");
        });
      });

      regForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const errBox = document.getElementById("fh-register-error");
        const firstName = document.getElementById("reg-first").value.trim();
        const lastName = document.getElementById("reg-last").value.trim();
        const username = document.getElementById("reg-username").value.trim();
        const email = document.getElementById("reg-email").value.trim().toLowerCase();
        const password = document.getElementById("reg-password").value;
        const password2 = document.getElementById("reg-password2").value;
        const role = regForm.querySelector('input[name="role"]:checked').value;
        const agreed = document.getElementById("reg-terms").checked;

        const fail = (msg) => {
          errBox.textContent = msg;
          errBox.classList.remove("d-none");
        };

        if (!firstName || !lastName || !username || !email) return fail("All fields are required.");
        if (!/^[a-zA-Z0-9_.-]{3,30}$/.test(username)) return fail("Username must be 3–30 chars (letters, numbers, _, ., -).");
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return fail("Please enter a valid email address.");
        if (password.length < 8) return fail("Password must be at least 8 characters long.");
        if (password !== password2) return fail("Passwords do not match.");
        if (!agreed) return fail("You must accept the Terms & Conditions and Privacy Policy.");

        const users = loadUsers();
        if (users.some((u) => u.email === email)) return fail("An account with this email already exists.");
        if (users.some((u) => u.username.toLowerCase() === username.toLowerCase())) return fail("This username is already taken.");

        const newUser = { firstName, lastName, username, email, role, passwordHash: btoa(password) };
        users.push(newUser);
        saveUsers(users);
        setCurrentUser({ firstName, lastName, username, email, role });
        showFlash(`Welcome to FreelanceHub, ${firstName}! Your ${role === "CLIENT" ? "Client" : "Freelancer"} account is ready.`, "success");
        navigate("#dashboard");
      });
    }

    // Login form
    const loginForm = document.getElementById("fh-login-form");
    if (loginForm) {
      loginForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const errBox = document.getElementById("fh-login-error");
        const identifier = document.getElementById("login-username").value.trim().toLowerCase();
        const password = document.getElementById("login-password").value;

        const users = loadUsers();
        const match = users.find(
          (u) => (u.username.toLowerCase() === identifier || u.email === identifier) && u.passwordHash === btoa(password)
        );
        if (!match) {
          errBox.textContent = "Invalid username/email or password. Register a new account first if you haven't created one yet.";
          errBox.classList.remove("d-none");
          return;
        }
        setCurrentUser({
          firstName: match.firstName,
          lastName: match.lastName,
          username: match.username,
          email: match.email,
          role: match.role,
        });
        showFlash(`Welcome back, ${match.firstName}!`, "success");
        navigate("#dashboard");
      });
    }

    // Contact form
    const contactForm = document.getElementById("fh-contact-form");
    if (contactForm) {
      contactForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const name = document.getElementById("ct-name").value.trim();
        const email = document.getElementById("ct-email").value.trim();
        const subject = document.getElementById("ct-subject").value.trim();
        const message = document.getElementById("ct-message").value.trim();
        if (!name || !email || !subject || !message) {
          showFlash("Please complete all required contact fields.", "danger");
          renderRoute();
          return;
        }
        const saved = JSON.parse(localStorage.getItem(STORAGE_KEYS.contacts) || "[]");
        saved.push({ name, email, subject, message, createdAt: new Date().toISOString() });
        localStorage.setItem(STORAGE_KEYS.contacts, JSON.stringify(saved));
        showFlash("Thank you! Your message has been received and our team will reply shortly.", "success");
        renderRoute();
      });
    }

    // Newsletter forms (re-bind on dynamic render)
    document.querySelectorAll(".fh-newsletter-form").forEach((form) => {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const emailInput = form.querySelector('input[type="email"]');
        const feedback = form.querySelector(".fh-newsletter-feedback");
        const email = emailInput ? emailInput.value.trim() : "";
        if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
          feedback.textContent = "Please enter a valid email address.";
          feedback.className = "fh-newsletter-feedback small text-warning mt-2 d-block";
          return;
        }
        feedback.textContent = `Thanks for subscribing! Weekly project alerts will be sent to ${email}.`;
        feedback.className = "fh-newsletter-feedback small text-white mt-2 d-block";
        form.reset();
      });
    });

    // Auto-dismiss alerts
    if (route) {
      document.querySelectorAll(".alert.fh-auto-dismiss").forEach((el) => {
        setTimeout(() => {
          if (typeof bootstrap !== "undefined" && bootstrap.Alert) {
            bootstrap.Alert.getOrCreateInstance(el).close();
          }
        }, 5000);
      });
    }
  }

  function renderRoute() {
    const rawHash = (window.location.hash || "#home").slice(1);
    const [pathPart, queryPart] = rawHash.split("?");
    const params = new URLSearchParams(queryPart || "");
    const route = pathPart || "home";

    let navKey = route;
    let html = "";

    if (route === "home") html = renderHomeView();
    else if (route === "jobs") html = renderJobsView(params);
    else if (route === "projects/create") {
      navKey = "jobs";
      html = renderProjectFormView(null);
    } else if (route.startsWith("projects/edit/")) {
      navKey = "jobs";
      html = renderProjectFormView(decodeURIComponent(route.replace("projects/edit/", "")));
    } else if (route === "my-projects") {
      navKey = "jobs";
      html = renderMyProjectsView(params);
    } else if (route === "my-proposals") {
      navKey = "jobs";
      html = renderMyProposalsView(params);
    } else if (route.startsWith("proposals/submit/")) {
      navKey = "jobs";
      html = renderProposalFormView(decodeURIComponent(route.replace("proposals/submit/", "")), null);
    } else if (route.startsWith("proposals/edit/")) {
      navKey = "jobs";
      html = renderProposalFormView(null, decodeURIComponent(route.replace("proposals/edit/", "")));
    } else if (route.startsWith("project-proposals/")) {
      navKey = "jobs";
      html = renderProjectProposalsView(decodeURIComponent(route.replace("project-proposals/", "")));
    } else if (route === "contracts") {
      navKey = "dashboard";
      html = renderContractsListView(params);
    } else if (route.startsWith("contract/")) {
      navKey = "dashboard";
      html = renderContractDetailView(decodeURIComponent(route.replace("contract/", "")));
    } else if (route === "messages") {
      navKey = "messages";
      html = renderMessagesInboxView();
    } else if (route.startsWith("messages/start/")) {
      const user = getCurrentUser();
      const target = decodeURIComponent(route.replace("messages/start/", ""));
      if (!user) {
        showFlash("Please sign in to send messages.", "info");
        navigate("#login");
        return;
      }
      if (target === user.username) {
        showFlash("You cannot message yourself.", "warning");
        navigate("#messages");
        return;
      }
      const pSlug = params.get("project") || "";
      const proj = pSlug ? getAllProjects().find((x) => x.slug === pSlug) : null;
      const conv = getOrCreateConversation(user.username, target, pSlug, proj ? proj.title : "");
      navigate(`#messages/${encodeURIComponent(conv.id)}`);
      return;
    } else if (route.startsWith("messages/")) {
      navKey = "messages";
      html = renderConversationDetailView(decodeURIComponent(route.replace("messages/", "")));
    } else if (route === "notifications") {
      navKey = "notifications";
      html = renderNotificationsView(params);
    } else if (route === "reviews") {
      navKey = "reviews";
      html = renderMyReviewsView(params);
    } else if (route.startsWith("reviews/contract/")) {
      navKey = "reviews";
      html = renderReviewFormView(decodeURIComponent(route.replace("reviews/contract/", "")));
    } else if (route === "admin") {
      navKey = "admin";
      html = renderAdminView(params);
    } else if (route.startsWith("project/")) {
      navKey = "jobs";
      html = renderProjectDetailView(decodeURIComponent(route.replace("project/", "")));
    } else if (route === "freelancers") html = renderFreelancersView(params);
    else if (route.startsWith("freelancer/")) {
      navKey = "freelancers";
      html = renderFreelancerDetailView(decodeURIComponent(route.replace("freelancer/", "")));
    } else if (route === "categories") html = renderCategoriesView();
    else if (route === "about") html = renderAboutView();
    else if (route === "contact") html = renderContactView();
    else if (route === "login") html = renderLoginView();
    else if (route === "register") html = renderRegisterView(params);
    else if (route === "dashboard") html = renderDashboardView();
    else if (route === "faq") {
      html = renderSimpleInfoView(
        "Frequently Asked Questions",
        `<h6 class="fw-bold text-dark">Is FreelanceHub free to join?</h6><p>Yes. Creating a Freelancer or Client account, posting projects, and submitting proposals are free.</p>
         <h6 class="fw-bold text-dark">What backend runs this platform?</h6><p class="mb-0">The complete full-stack project uses Python, Django 5.1.4, Django ORM, SQLite3, Django Templates, HTML5, CSS3, Vanilla JavaScript, and Bootstrap 5 inside <code>/freelancehub/</code>.</p>`
      );
    } else if (route === "privacy") {
      html = renderSimpleInfoView("Privacy Policy", "<p>FreelanceHub collects only the information needed to run your account, projects, proposals, contracts, messages, and reviews. Passwords in the Django backend are strictly hashed via Django authentication.</p>");
    } else if (route === "terms") {
      html = renderSimpleInfoView("Terms & Conditions", "<p>Users must provide accurate information, respect intellectual property, and maintain professional conduct across projects, contracts, and reviews.</p>");
    } else if (route === "help") {
      html = renderSimpleInfoView("Help & Support", '<p>Need assistance? Visit our <a href="#faq" class="text-primary">FAQ</a> or <a href="#contact" class="text-primary">send a message to support</a>.</p>');
    } else {
      navKey = "home";
      html = renderHomeView();
    }

    renderNavbar(navKey);
    document.getElementById("fh-main-mount").innerHTML = renderFlashHtml() + html;
    renderFooter();
    bindViewEvents(route);
  }

  window.addEventListener("hashchange", renderRoute);
  document.addEventListener("DOMContentLoaded", renderRoute);
})();
