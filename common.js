/* ===========================================================
   SKY LINE — أدوات مشتركة (Navbar + Helpers)
=========================================================== */

const BRAND_SVG = `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
  <path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 00-3 0V9l-8 5v2l8-2.5V19l-2.5 1.8V22l3.5-1 3.5 1v-1.2L13 19v-5.5l8 2.5z" fill="currentColor"/>
</svg>`;

function renderNavbar(activePage = "") {
  const user = Store.getCurrentUser();
  const links = [
    { href: "index.html", key: "home", label: "الرئيسية" },
    { href: "search-results.html", key: "search", label: "الرحلات" },
  ];
  if (user) {
    links.push({ href: "my-bookings.html", key: "bookings", label: "حجوزاتي" });
  }
  if (user && user.role === "admin") {
    links.push({ href: "admin-dashboard.html", key: "admin", label: "لوحة التحكم" });
  }

  const linksHtml = links
    .map(
      (l) =>
        `<a href="${l.href}" class="${l.key === activePage ? "active" : ""}">${l.label}</a>`
    )
    .join("");

  const actionsHtml = user
    ? `<div class="nav-user-chip">
         <span class="avatar">${user.name.trim().charAt(0)}</span>
         <span>${user.name.split(" ")[0]}</span>
       </div>
       <button class="btn btn-outline btn-sm" id="logoutBtn">تسجيل خروج</button>`
    : `<a href="login.html" class="btn btn-outline btn-sm">تسجيل دخول</a>
       <a href="signup.html" class="btn btn-primary btn-sm">إنشاء حساب</a>`;

  const nav = document.createElement("header");
  nav.className = "navbar";
  nav.innerHTML = `
    <div class="container">
      <a href="index.html" class="brand">
        <span class="brand-mark">${BRAND_SVG}</span>
        <span>
          Sky Line
          <span class="brand-sub">SCHEDULED &nbsp;•&nbsp; ON TIME</span>
        </span>
      </a>
      <nav class="nav-links">${linksHtml}</nav>
      <div class="nav-actions">${actionsHtml}</div>
    </div>
  `;
  document.body.prepend(nav);

  const logoutBtn = document.getElementById("logoutBtn");
  if (logoutBtn) {
    logoutBtn.addEventListener("click", () => {
      Store.logout();
      showToast("تم تسجيل الخروج بنجاح", "success");
      setTimeout(() => (window.location.href = "index.html"), 700);
    });
  }
}

function renderFooter() {
  const footer = document.createElement("footer");
  footer.className = "footer";
  footer.innerHTML = `
    <div class="container">
      <div class="footer-brand">Sky Line</div>
      <div>© 2026 Sky Line Airways — مشروع تعليمي تجريبي لإدارة حجوزات الطيران</div>
    </div>
  `;
  document.body.appendChild(footer);
}

/* ---------- Toast ---------- */
function showToast(message, type = "default") {
  const existing = document.querySelector(".toast");
  if (existing) existing.remove();
  const toast = document.createElement("div");
  toast.className = `toast toast-${type}`;
  toast.textContent = message;
  document.body.appendChild(toast);
  requestAnimationFrame(() => toast.classList.add("show"));
  setTimeout(() => {
    toast.classList.remove("show");
    setTimeout(() => toast.remove(), 300);
  }, 3200);
}

/* ---------- حماية الصفحات ---------- */
function requireAuth(redirectTo = "login.html") {
  const user = Store.getCurrentUser();
  if (!user) {
    window.location.href = redirectTo;
    return null;
  }
  return user;
}

function requireAdmin() {
  const user = Store.getCurrentUser();
  if (!user || user.role !== "admin") {
    window.location.href = "index.html";
    return null;
  }
  return user;
}

/* ---------- تنسيقات مساعدة ---------- */
function formatDateAr(isoStr) {
  const d = new Date(isoStr);
  const days = ["الأحد", "الإثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];
  const months = [
    "يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو",
    "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر",
  ];
  return `${days[d.getDay()]}، ${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
}

function formatTime(isoStr) {
  const d = new Date(isoStr);
  let h = d.getHours();
  const m = d.getMinutes().toString().padStart(2, "0");
  const period = h >= 12 ? "م" : "ص";
  h = h % 12 || 12;
  return `${h}:${m} ${period}`;
}

function formatPrice(n) {
  return `$${n.toLocaleString("en-US")}`;
}

function generateBookingRef() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let ref = "";
  for (let i = 0; i < 6; i++) ref += chars[Math.floor(Math.random() * chars.length)];
  return "SL-" + ref;
}

function qs(name) {
  return new URLSearchParams(window.location.search).get(name);
}
