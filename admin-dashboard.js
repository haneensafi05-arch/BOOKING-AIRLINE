/* ===========================================================
   SKY LINE — منطق نظرة عامة الأدمن
=========================================================== */

document.addEventListener("DOMContentLoaded", () => {
  const user = initAdminLayout("dashboard");
  if (!user) return;

  const main = document.getElementById("adminMain");
  const template = document.getElementById("dashboardTemplate");
  main.appendChild(template.content.cloneNode(true));

  document.getElementById("adminName").textContent = user.name.split(" ")[0];

  renderStats();
  renderRecentBookings();
});

function renderStats() {
  const flights = Store.getFlights();
  const bookings = Store.getBookings().filter((b) => b.status !== "cancelled");
  const users = Store.getUsers().filter((u) => u.role !== "admin");
  const revenue = bookings.reduce((sum, b) => sum + (b.price || 0), 0);

  document.getElementById("statFlights").textContent = flights.length;
  document.getElementById("statBookings").textContent = bookings.length;
  document.getElementById("statRevenue").textContent = formatPrice(revenue);
  document.getElementById("statUsers").textContent = users.length;
}

function renderRecentBookings() {
  const bookings = Store.getBookings()
    .slice()
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 6);

  const tbody = document.getElementById("recentBookingsBody");

  if (bookings.length === 0) {
    tbody.innerHTML = `<tr><td colspan="5" style="text-align:center; color:#8a8f9a; padding: var(--space-6);">لسا ما في حجوزات</td></tr>`;
    return;
  }

  tbody.innerHTML = bookings
    .map((b) => {
      const flight = Store.getFlight(b.flightId) || getFlightById(b.flightId);
      const statusBadge =
        b.status === "cancelled"
          ? '<span class="badge badge-danger">ملغي</span>'
          : '<span class="badge badge-success">مؤكد</span>';
      return `
        <tr>
          <td style="font-family: var(--font-mono); font-size:13px;">${b.ref}</td>
          <td>${b.passenger.firstName} ${b.passenger.lastName}</td>
          <td>${flight ? `${flight.from} → ${flight.to}` : "—"}</td>
          <td>${statusBadge}</td>
          <td>${formatPrice(b.price)}</td>
        </tr>`;
    })
    .join("");
}
