/* ===========================================================
   SKY LINE — منطق صفحة التأكيد
=========================================================== */

document.addEventListener("DOMContentLoaded", () => {
  const user = requireAuth("login.html");
  if (!user) return;

  // navbar/footer بدون عناصر إضافية لأن الصفحة فيها قسم خاص فوق
  renderNavbar("bookings");
  renderFooter();

  const ref = qs("ref");
  const booking = Store.getBookingByRef(ref);

  if (!booking) {
    showToast("ما لقينا هاد الحجز", "error");
    setTimeout(() => (window.location.href = "my-bookings.html"), 1200);
    return;
  }

  const flight = Store.getFlight(booking.flightId) || getFlightById(booking.flightId);
  renderBoardingPass(booking, flight);
  setupPrintButton();
});

function renderBoardingPass(booking, flight) {
  const fromAirport = getAirport(flight.from);
  const toAirport = getAirport(flight.to);
  const airline = getAirlineByCode(flight.airline);

  document.getElementById("refDisplay").textContent = booking.ref;
  document.getElementById("bpRef").textContent = booking.ref;
  document.getElementById("bpAirline").textContent = airline ? airline.name : "Sky Line Airways";
  document.getElementById("bpClass").textContent =
    booking.class === "business" ? "رجال أعمال" : "اقتصادية";

  document.getElementById("bpFromCode").textContent = flight.from;
  document.getElementById("bpFromCity").textContent = fromAirport ? fromAirport.city : flight.from;
  document.getElementById("bpToCode").textContent = flight.to;
  document.getElementById("bpToCity").textContent = toAirport ? toAirport.city : flight.to;

  document.getElementById("bpPassenger").textContent =
    `${booking.passenger.firstName} ${booking.passenger.lastName}`;
  document.getElementById("bpSeat").textContent = booking.seat;
  document.getElementById("bpFlightId").textContent = flight.id;
  document.getElementById("bpDate").textContent = formatDateAr(flight.departTime);

  // وقت الصعود = قبل الإقلاع بـ 45 دقيقة تقريباً
  const departDate = new Date(flight.departTime);
  const boardingDate = new Date(departDate.getTime() - 45 * 60000);
  document.getElementById("bpBoardingTime").textContent = formatTime(boardingDate.toISOString());

  renderBarcode();
}

function renderBarcode() {
  const container = document.getElementById("bpBarcode");
  let html = "";
  for (let i = 0; i < 28; i++) {
    const height = 30 + Math.floor(Math.random() * 70);
    html += `<span style="height:${height}%"></span>`;
  }
  container.innerHTML = html;
}

function setupPrintButton() {
  document.getElementById("printBtn").addEventListener("click", () => {
    window.print();
  });
}
