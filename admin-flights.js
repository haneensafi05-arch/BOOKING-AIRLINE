/* ===========================================================
   SKY LINE — منطق إدارة الرحلات (أدمن)
=========================================================== */

let editingFlightId = null;

document.addEventListener("DOMContentLoaded", () => {
  const user = initAdminLayout("flights");
  if (!user) return;

  const main = document.getElementById("adminMain");
  const template = document.getElementById("flightsTemplate");
  main.appendChild(template.content.cloneNode(true));

  populateModalSelects();
  renderFlightsTable();
  setupModalEvents();
});

function populateModalSelects() {
  const airlineSel = document.getElementById("fAirline");
  airlineSel.innerHTML = AIRLINES.map((a) => `<option value="${a.code}">${a.name}</option>`).join("");

  const airportOpts = AIRPORTS.map((a) => `<option value="${a.code}">${a.city} (${a.code})</option>`).join("");
  document.getElementById("fFrom").innerHTML = airportOpts;
  document.getElementById("fTo").innerHTML = airportOpts;
}

function renderFlightsTable() {
  const flights = Store.getFlights().slice().sort((a, b) => new Date(a.departTime) - new Date(b.departTime));
  const tbody = document.getElementById("flightsBody");
  document.getElementById("flightsCount").textContent = `${flights.length} رحلة`;

  if (flights.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" style="text-align:center; color:#8a8f9a; padding: var(--space-6);">ما في رحلات مضافة بعد</td></tr>`;
    return;
  }

  tbody.innerHTML = flights
    .map((f) => {
      const stopsLabel = f.stops === 0 ? "مباشرة" : `${f.stops} توقف`;
      return `
        <tr>
          <td style="font-family: var(--font-mono); font-weight:700;">${f.id}</td>
          <td>${f.from} → ${f.to}</td>
          <td>${formatDateAr(f.departTime)} — ${formatTime(f.departTime)}</td>
          <td>${formatPrice(f.price.economy)} / ${formatPrice(f.price.business)}</td>
          <td>${stopsLabel}</td>
          <td>
            <div class="table-actions">
              <button class="icon-btn edit-btn" data-id="${f.id}" title="تعديل">
                <svg viewBox="0 0 24 24" fill="none"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><path d="M18.5 2.5a2.12 2.12 0 013 3L12 15l-4 1 1-4 9.5-9.5z" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>
              </button>
              <button class="icon-btn danger delete-btn" data-id="${f.id}" title="حذف">
                <svg viewBox="0 0 24 24" fill="none"><path d="M3 6h18M8 6V4a2 2 0 012-2h4a2 2 0 012 2v2m3 0v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6h14z" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>
              </button>
            </div>
          </td>
        </tr>`;
    })
    .join("");

  tbody.querySelectorAll(".edit-btn").forEach((btn) => {
    btn.addEventListener("click", () => openEditModal(btn.dataset.id));
  });
  tbody.querySelectorAll(".delete-btn").forEach((btn) => {
    btn.addEventListener("click", () => handleDelete(btn.dataset.id));
  });
}

function setupModalEvents() {
  document.getElementById("addFlightBtn").addEventListener("click", openAddModal);
  document.getElementById("modalCloseBtn").addEventListener("click", closeModal);
  document.getElementById("cancelModalBtn").addEventListener("click", closeModal);
  document.getElementById("saveFlightBtn").addEventListener("click", handleSaveFlight);
  document.getElementById("flightModal").addEventListener("click", (e) => {
    if (e.target.id === "flightModal") closeModal();
  });
}

function openAddModal() {
  editingFlightId = null;
  document.getElementById("modalTitle").textContent = "إضافة رحلة جديدة";
  document.getElementById("flightForm").reset();
  document.getElementById("fFrom").value = "AMM";
  document.getElementById("fId").disabled = false;
  document.getElementById("flightModal").classList.add("open");
}

function openEditModal(id) {
  const flight = Store.getFlight(id);
  if (!flight) return;
  editingFlightId = id;

  document.getElementById("modalTitle").textContent = `تعديل الرحلة ${id}`;
  document.getElementById("fId").value = flight.id;
  document.getElementById("fId").disabled = true;
  document.getElementById("fAirline").value = flight.airline;
  document.getElementById("fAircraft").value = flight.aircraft;
  document.getElementById("fFrom").value = flight.from;
  document.getElementById("fTo").value = flight.to;
  document.getElementById("fDepart").value = toLocalInputValue(flight.departTime);
  document.getElementById("fArrive").value = toLocalInputValue(flight.arriveTime);
  document.getElementById("fPriceEco").value = flight.price.economy;
  document.getElementById("fPriceBiz").value = flight.price.business;
  document.getElementById("fStops").value = flight.stops;

  document.getElementById("flightModal").classList.add("open");
}

function toLocalInputValue(isoStr) {
  const d = new Date(isoStr);
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function closeModal() {
  document.getElementById("flightModal").classList.remove("open");
}

function calcDuration(departISO, arriveISO) {
  const mins = Math.max(0, Math.round((new Date(arriveISO) - new Date(departISO)) / 60000));
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return `${h}h ${m}m`;
}

function handleSaveFlight() {
  const id = document.getElementById("fId").value.trim();
  const airline = document.getElementById("fAirline").value;
  const aircraft = document.getElementById("fAircraft").value.trim();
  const from = document.getElementById("fFrom").value;
  const to = document.getElementById("fTo").value;
  const depart = document.getElementById("fDepart").value;
  const arrive = document.getElementById("fArrive").value;
  const priceEco = parseFloat(document.getElementById("fPriceEco").value);
  const priceBiz = parseFloat(document.getElementById("fPriceBiz").value);
  const stops = parseInt(document.getElementById("fStops").value, 10);

  if (!id || !aircraft || !depart || !arrive || !priceEco || !priceBiz) {
    showToast("رجاءً عبّي كل الحقول المطلوبة", "error");
    return;
  }
  if (from === to) {
    showToast("ما بصير وجهة المغادرة والوصول تكون نفسها", "error");
    return;
  }
  if (new Date(arrive) <= new Date(depart)) {
    showToast("وقت الوصول لازم يكون بعد وقت المغادرة", "error");
    return;
  }
  if (!editingFlightId && Store.getFlight(id)) {
    showToast("في رحلة موجودة أصلاً بنفس الرقم", "error");
    return;
  }

  const departISO = new Date(depart).toISOString();
  const arriveISO = new Date(arrive).toISOString();

  const flightData = {
    id,
    airline,
    aircraft,
    from,
    to,
    departTime: departISO,
    arriveTime: arriveISO,
    duration: calcDuration(departISO, arriveISO),
    price: { economy: priceEco, business: priceBiz },
    stops,
  };

  if (editingFlightId) {
    Store.updateFlight(editingFlightId, flightData);
    showToast("تم تحديث الرحلة بنجاح", "success");
  } else {
    flightData.seatMap = generateSeatMap([]);
    Store.addFlight(flightData);
    showToast("تم إضافة الرحلة بنجاح", "success");
  }

  closeModal();
  renderFlightsTable();
}

function handleDelete(id) {
  if (!confirm(`متأكد إنك بدك تحذف الرحلة ${id}؟ هاد الإجراء ما إله رجعة.`)) return;
  Store.deleteFlight(id);
  showToast("تم حذف الرحلة", "success");
  renderFlightsTable();
}
