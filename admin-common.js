/* ===========================================================
   SKY LINE — شريط جانب لوحة تحكم الأدمن (مشترك)
=========================================================== */

function renderAdminSidebar(activePage) {
  const links = [
    {
      key: "dashboard",
      href: "admin-dashboard.html",
      label: "نظرة عامة",
      icon: `<svg viewBox="0 0 24 24" fill="none"><path d="M4 13h6V4H4v9zm0 7h6v-5H4v5zm10 0h6V11h-6v9zm0-16v5h6V4h-6z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>`,
    },
    {
      key: "flights",
      href: "admin-flights.html",
      label: "إدارة الرحلات",
      icon: `<svg viewBox="0 0 24 24" fill="none"><path d="M21 16v-2l-8-5V3.5a1.5 1.5 0 00-3 0V9l-8 5v2l8-2.5V19l-2.5 1.8V22l3.5-1 3.5 1v-1.2L13 19v-5.5l8 2.5z" stroke="currentColor" stroke-width="1.4"/></svg>`,
    },
    {
      key: "bookings",
      href: "admin-bookings.html",
      label: "كل الحجوزات",
      icon: `<svg viewBox="0 0 24 24" fill="none"><path d="M9 12l2 2 4-4M7 4h10a2 2 0 012 2v13l-3-2-3 2-3-2-3 2V6a2 2 0 012-2z" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>`,
    },
  ];

  const sidebar = document.createElement("aside");
  sidebar.className = "admin-sidebar";
  sidebar.innerHTML = `
    <div class="as-label">لوحة التحكم</div>
    ${links
      .map(
        (l) => `<a href="${l.href}" class="admin-nav-link ${l.key === activePage ? "active" : ""}">${l.icon}<span>${l.label}</span></a>`
      )
      .join("")}
  `;
  return sidebar;
}

function initAdminLayout(activePage) {
  const user = requireAdmin();
  if (!user) return null;

  renderNavbar("admin");

  const shell = document.createElement("div");
  shell.className = "admin-shell";

  const sidebar = renderAdminSidebar(activePage);
  const main = document.createElement("main");
  main.className = "admin-main";
  main.id = "adminMain";

  shell.appendChild(sidebar);
  shell.appendChild(main);
  document.body.appendChild(shell);

  return user;
}
