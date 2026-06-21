/* ===========================================================
   SKY LINE — منطق نتائج البحث
=========================================================== */

let searchParams = {};
let allMatchingFlights = [];

document.addEventListener("DOMContentLoaded", () => {
  renderNavbar("search");
  renderFooter();

  searchParams = {
    from: qs("from") || "AMM",
    to: qs("to") || "DXB",
    date: qs("date") || new Date().toISOString().split("T")[0],
    class: qs("class") || "economy",
  };

  renderHeader();
  loadFlights();
  setupAirlineFilters();
  setupFilterListeners();
  applyFiltersAndRender();

  document.getElementById("editSearchBtn").addEventListener("click", () => {
    window.location.href = "index.html#searchPanel";
  });
});

function renderHeader() {
  const fromAirport = getAirport(searchParams.from);
  const toAirport = getAirport(searchParams.to);
  document.getElementById("fromCity").textContent = fromAirport
    ? `${fromAirport.city} (${fromAirport.code})`
    : searchParams.from;
  document.getElementById("toCity").textContent = toAirport
    ? `${toAirport.city} (${toAirport.code})`
    : searchParams.to;

  const classLabel = searchParams.class === "business" ? "رجال أعمال" : "اقتصادية";
  document.getElementById(
    "searchMeta"
  ).textContent = `${formatDateAr(searchParams.date)} · مسافر واحد · الدرجة ${classLabel}`;
}

function loadFlights() {
  const allFlights = Store.getFlights();
  // البحث المرن: لو ما في رحلات لنفس الوجهة بالضبط منرجع كل رحلات نفس المسار بغض النظر عن التاريخ
  allMatchingFlights = allFlights.filter(
    (f) => f.from === searchParams.from && f.to === searchParams.to
  );
}

function setupAirlineFilters() {
  const container = document.getElementById("airlineFilters");
  const usedAirlines = [...new Set(allMatchingFlights.map((f) => f.airline))];
  if (usedAirlines.length === 0) {
    container.innerHTML = '<p style="font-size:12.5px;color:#8a8f9a;">لا توجد شركات متاحة</p>';
    return;
  }
  container.innerHTML = usedAirlines
    .map((code) => {
      const airline = getAirlineByCode(code);
      return `<label class="filter-option">
        <input type="checkbox" class="airline-filter" value="${code}" checked>
        ${airline ? airline.name : code}
      </label>`;
    })
    .join("");
  container.querySelectorAll(".airline-filter").forEach((cb) => {
    cb.addEventListener("change", applyFiltersAndRender);
  });
}

function setupFilterListeners() {
  const priceFilter = document.getElementById("priceFilter");
  priceFilter.addEventListener("input", () => {
    document.getElementById("priceValue").textContent = formatPrice(priceFilter.value);
    applyFiltersAndRender();
  });

  document.querySelectorAll(".stops-filter").forEach((cb) => {
    cb.addEventListener("change", applyFiltersAndRender);
  });

  document.getElementById("sortSelect").addEventListener("change", applyFiltersAndRender);
}

function applyFiltersAndRender() {
  const maxPrice = parseInt(document.getElementById("priceFilter").value, 10);
  const allowedStops = [...document.querySelectorAll(".stops-filter:checked")].map((cb) =>
    parseInt(cb.value, 10)
  );
  const allowedAirlines = [...document.querySelectorAll(".airline-filter:checked")].map(
    (cb) => cb.value
  );
  const sortBy = document.getElementById("sortSelect").value;
  const cls = searchParams.class;

  let filtered = allMatchingFlights.filter((f) => {
    const price = f.price[cls];
    return (
      price <= maxPrice &&
      allowedStops.includes(f.stops) &&
      allowedAirlines.includes(f.airline)
    );
  });

  filtered.sort((a, b) => {
    if (sortBy === "price-asc") return a.price[cls] - b.price[cls];
    if (sortBy === "price-desc") return b.price[cls] - a.price[cls];
    if (sortBy === "duration-asc") return durationToMinutes(a.duration) - durationToMinutes(b.duration);
    if (sortBy === "time-asc") return new Date(a.departTime) - new Date(b.departTime);
    return 0;
  });

  renderFlights(filtered);
}

function durationToMinutes(str) {
  const match = str.match(/(\d+)h\s*(\d+)?m?/);
  if (!match) return 0;
  return parseInt(match[1], 10) * 60 + (parseInt(match[2], 10) || 0);
}

function renderFlights(flights) {
  const list = document.getElementById("flightsList");
  const emptyState = document.getElementById("emptyState");
  const countEl = document.getElementById("resultsCount");

  countEl.textContent = `${flights.length} رحلة متاحة`;

  if (flights.length === 0) {
    list.innerHTML = "";
    emptyState.style.display = "block";
    return;
  }
  emptyState.style.display = "none";

  const cls = searchParams.class;

  list.innerHTML = flights
    .map((f) => {
      const airline = getAirlineByCode(f.airline);
      const stopsLabel = f.stops === 0 ? "رحلة مباشرة" : `${f.stops} توقف`;
      return `
      <article class="flight-card">
        <div>
          <div class="fc-airline">
            <span class="dot-logo">${f.airline}</span>
            ${airline ? airline.name : ""} · رحلة ${f.id}
          </div>
          <div class="fc-route">
            <div class="fc-time-block">
              <div class="time">${formatTime(f.departTime)}</div>
              <div class="code">${f.from}</div>
            </div>
            <div class="fc-path">
              <div class="duration">${f.duration}</div>
              <div class="line"><span class="plane-mid">✈</span></div>
              <div class="stops">${stopsLabel}</div>
            </div>
            <div class="fc-time-block">
              <div class="time">${formatTime(f.arriveTime)}</div>
              <div class="code">${f.to}</div>
            </div>
          </div>
          <div class="fc-aircraft">${f.aircraft}</div>
        </div>
        <div class="fc-price-block">
          <div class="price">${formatPrice(f.price[cls])}</div>
          <div class="per">للمقعد الواحد (${cls === "business" ? "رجال أعمال" : "اقتصادية"})</div>
          <button class="btn btn-primary btn-block select-flight-btn" data-id="${f.id}">اختر هاي الرحلة</button>
        </div>
      </article>`;
    })
    .join("");

  list.querySelectorAll(".select-flight-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const flightId = btn.dataset.id;
      const params = new URLSearchParams({ flightId, class: cls });
      window.location.href = `booking.html?${params.toString()}`;
    });
  });
}
