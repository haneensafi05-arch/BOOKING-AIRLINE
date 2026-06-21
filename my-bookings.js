/* ===========================================================
   SKY LINE — منطق صفحة حجوزاتي
=========================================================== */

let currentTab = "upcoming";
let userBookings = [];

document.addEventListener("DOMContentLoaded", () => {
  const user = requireAuth("login.html");
  if (!user) return;

  renderNavbar("bookings");
  renderFooter();

  loadBookings(user.id);
  setupTabs();
  renderList();
});

function loadBookings(userId) {
  userBookings = Store.getBookingsByUser(userId)
    .map((b) => {
      const flight = Store.getFlight(b.flightId) || getFlightById(b.flightId);
      return { ...b, flight };
    })
    .filter((b) => b.flight)
    .sort((a, b) => new Date(b.flight.departTime) - new Date(a.flight.departTime));
}

function setupTabs() {
  document.getElementById("tabUpcoming").addEventListener("click", () => switchTab("upcoming"));
  document.getElementById("tabPast").addEventListener("click", () => switchTab("past"));
  document.getElementById("tabCancelled").addEventListener("click", () => switchTab("cancelled"));
}

function switchTab(tab) {
  currentTab = tab;
  document.querySelectorAll(".bookings-tabs button").forEach((b) => b.classList.remove("active"));
  document.getElementById(`tab${tab.charAt(0).toUpperCase() + tab.slice(1)}`).classList.add("active");
  renderList();
}

function getFilteredBookings() {
  const now = new Date();
  return userBookings.filter((b) => {
    if (currentTab === "cancelled") return b.status === "cancelled";
    if (b.status === "cancelled") return false;
    const departed = new Date(b.flight.departTime) < now;
    return currentTab === "past" ? departed : !departed;
  });
}

function renderList() {
  const list = document.getElementById("bookingsList");
  const emptyState = document.getElementById("emptyState");
  const filtered = getFilteredBookings();

  if (filtered.length === 0) {
    list.innerHTML = "";
    emptyState.style.display = "block";
    const messages = {
      upcoming: ["ما عندك حجوزات قادمة", "لما تحجز رحلتك الجاية، رح تظهر هون."],
      past: ["ما عندك رحلات سابقة", "رحلاتك المكتملة رح تظهر هون بعد ما تسافر."],
      cancelled: ["ما عندك حجوزات ملغاة", "الحجوزات يلي بتلغيها رح تظهر هون."],
    };
    document.getElementById("emptyTitle").textContent = messages[currentTab][0];
    document.getElementById("emptyDesc").textContent = messages[currentTab][1];
    return;
  }
  emptyState.style.display = "none";

  list.innerHTML = filtered
    .map((b) => {
      const f = b.flight;
      const fromAirport = getAirport(f.from);
      const toAirport = getAirport(f.to);
      const statusBadge =
        b.status === "cancelled"
          ? '<span class="badge badge-danger">ملغي</span>'
          : currentTab === "past"
          ? '<span class="badge badge-night">مكتمل</span>'
          : '<span class="badge badge-success">مؤكد</span>';

      return `
      <div class="booking-row">
        <div>${statusBadge}</div>
        <div>
          <div class="br-route">${fromAirport ? fromAirport.city : f.from} <span class="arrow">✈</span> ${toAirport ? toAirport.city : f.to}</div>
          <div class="br-meta">${formatDateAr(f.departTime)} · ${formatTime(f.departTime)} · مقعد ${b.seat} · ${b.class === "business" ? "رجال أعمال" : "اقتصادية"}</div>
        </div>
        <div class="br-ref">${b.ref}</div>
        <div class="br-actions">
          <a href="confirmation.html?ref=${encodeURIComponent(b.ref)}" class="btn btn-outline-dark btn-sm">عرض التذكرة</a>
          ${
            currentTab === "upcoming" && b.status !== "cancelled"
              ? `<button class="btn btn-danger btn-sm cancel-btn" data-ref="${b.ref}">إلغاء</button>`
              : ""
          }
        </div>
      </div>`;
    })
    .join("");

  list.querySelectorAll(".cancel-btn").forEach((btn) => {
    btn.addEventListener("click", () => handleCancel(btn.dataset.ref));
  });
}

function handleCancel(ref) {
  if (!confirm("متأكد إنك بدك تلغي هاد الحجز؟ ما رح تقدر ترجعه بعدين.")) return;
  Store.updateBookingStatus(ref, "cancelled");
  const idx = userBookings.findIndex((b) => b.ref === ref);
  if (idx !== -1) userBookings[idx].status = "cancelled";
  showToast("تم إلغاء الحجز بنجاح", "success");
  renderList();
}
