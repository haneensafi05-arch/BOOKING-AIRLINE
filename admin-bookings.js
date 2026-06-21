/* ===========================================================
   SKY LINE — منطق كل الحجوزات (أدمن)
=========================================================== */

document.addEventListener("DOMContentLoaded", () => {
  const user = initAdminLayout("bookings");
  if (!user) return;

  const main = document.getElementById("adminMain");
  const template = document.getElementById("bookingsTemplate");
  main.appendChild(template.content.cloneNode(true));

  renderBookingsTable();
  document.getElementById("statusFilter").addEventListener("change", renderBookingsTable);
});

function renderBookingsTable() {
  const filter = document.getElementById("statusFilter").value;
  let bookings = Store.getBookings()
    .slice()
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  if (filter !== "all") {
    bookings = bookings.filter((b) => b.status === filter);
  }

  const tbody = document.getElementById("allBookingsBody");
  document.getElementById("bookingsCount").textContent = `${bookings.length} حجز`;

  if (bookings.length === 0) {
    tbody.innerHTML = `<tr><td colspan="7" style="text-align:center; color:#8a8f9a; padding: var(--space-6);">ما في حجوزات مطابقة</td></tr>`;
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
          <td>${flight ? `${flight.from} → ${flight.to} (${flight.id})` : "—"}</td>
          <td>${b.seat}</td>
          <td>${b.class === "business" ? "رجال أعمال" : "اقتصادية"}</td>
          <td>${formatPrice(b.price)}</td>
          <td>${statusBadge}</td>
        </tr>`;
    })
    .join("");
}
