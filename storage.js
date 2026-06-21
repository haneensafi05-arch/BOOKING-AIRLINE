/* ===========================================================
   SKY LINE — طبقة التخزين (Storage Layer)
   كل التعامل مع localStorage يصير من هون بس
=========================================================== */

const STORAGE_KEYS = {
  USERS: "skyline_users",
  CURRENT_USER: "skyline_current_user",
  BOOKINGS: "skyline_bookings",
  FLIGHTS_OVERRIDE: "skyline_flights_override",
  FLIGHT_BOOKED_SEATS: "skyline_booked_seats", // { flightId: [seatId, ...] }
};

const Store = {
  /* ---------- تهيئة أولية ---------- */
  init() {
    if (!localStorage.getItem(STORAGE_KEYS.USERS)) {
      localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(DEFAULT_USERS));
    }
    if (!localStorage.getItem(STORAGE_KEYS.BOOKINGS)) {
      localStorage.setItem(STORAGE_KEYS.BOOKINGS, JSON.stringify([]));
    }
    if (!localStorage.getItem(STORAGE_KEYS.FLIGHTS_OVERRIDE)) {
      localStorage.setItem(STORAGE_KEYS.FLIGHTS_OVERRIDE, JSON.stringify(FLIGHTS));
    }
    if (!localStorage.getItem(STORAGE_KEYS.FLIGHT_BOOKED_SEATS)) {
      localStorage.setItem(STORAGE_KEYS.FLIGHT_BOOKED_SEATS, JSON.stringify({}));
    }
  },

  /* ---------- المستخدمون ---------- */
  getUsers() {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS) || "[]");
  },
  saveUsers(users) {
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
  },
  findUserByEmail(email) {
    return this.getUsers().find(
      (u) => u.email.toLowerCase() === email.toLowerCase()
    );
  },
  addUser(user) {
    const users = this.getUsers();
    users.push(user);
    this.saveUsers(users);
  },

  /* ---------- الجلسة الحالية ---------- */
  getCurrentUser() {
    const raw = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
    return raw ? JSON.parse(raw) : null;
  },
  setCurrentUser(user) {
    localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(user));
  },
  logout() {
    localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
  },

  /* ---------- الرحلات (مع تعديلات الأدمن) ---------- */
  getFlights() {
    return JSON.parse(
      localStorage.getItem(STORAGE_KEYS.FLIGHTS_OVERRIDE) || "[]"
    );
  },
  saveFlights(flights) {
    localStorage.setItem(STORAGE_KEYS.FLIGHTS_OVERRIDE, JSON.stringify(flights));
  },
  getFlight(id) {
    return this.getFlights().find((f) => f.id === id);
  },
  addFlight(flight) {
    const flights = this.getFlights();
    flights.push(flight);
    this.saveFlights(flights);
  },
  updateFlight(id, updates) {
    const flights = this.getFlights();
    const idx = flights.findIndex((f) => f.id === id);
    if (idx !== -1) {
      flights[idx] = { ...flights[idx], ...updates };
      this.saveFlights(flights);
    }
  },
  deleteFlight(id) {
    const flights = this.getFlights().filter((f) => f.id !== id);
    this.saveFlights(flights);
  },

  /* ---------- المقاعد المحجوزة فعلياً (تتراكم مع الحجوزات الحقيقية) ---------- */
  getBookedSeats(flightId) {
    const all = JSON.parse(
      localStorage.getItem(STORAGE_KEYS.FLIGHT_BOOKED_SEATS) || "{}"
    );
    return all[flightId] || [];
  },
  addBookedSeats(flightId, seatIds) {
    const all = JSON.parse(
      localStorage.getItem(STORAGE_KEYS.FLIGHT_BOOKED_SEATS) || "{}"
    );
    all[flightId] = [...(all[flightId] || []), ...seatIds];
    localStorage.setItem(STORAGE_KEYS.FLIGHT_BOOKED_SEATS, JSON.stringify(all));
  },

  /* ---------- الحجوزات ---------- */
  getBookings() {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.BOOKINGS) || "[]");
  },
  getBookingsByUser(userId) {
    return this.getBookings().filter((b) => b.userId === userId);
  },
  getBookingByRef(ref) {
    return this.getBookings().find((b) => b.ref === ref);
  },
  addBooking(booking) {
    const bookings = this.getBookings();
    bookings.push(booking);
    localStorage.setItem(STORAGE_KEYS.BOOKINGS, JSON.stringify(bookings));
  },
  updateBookingStatus(ref, status) {
    const bookings = this.getBookings();
    const idx = bookings.findIndex((b) => b.ref === ref);
    if (idx !== -1) {
      bookings[idx].status = status;
      localStorage.setItem(STORAGE_KEYS.BOOKINGS, JSON.stringify(bookings));
    }
  },
};

Store.init();
