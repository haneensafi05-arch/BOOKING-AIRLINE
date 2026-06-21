/* ===========================================================
   SKY LINE — بيانات وهمية ثابتة (Mock Data)
   هاد الملف بيحتوي على كل بيانات الرحلات، المطارات، والمستخدمين
   الافتراضيين يلي بيستخدمها النظام بالكامل
=========================================================== */

// قائمة المطارات المتاحة
const AIRPORTS = [
  { code: "AMM", city: "عمّان", country: "الأردن" },
  { code: "DXB", city: "دبي", country: "الإمارات" },
  { code: "IST", city: "إسطنبول", country: "تركيا" },
  { code: "CAI", city: "القاهرة", country: "مصر" },
  { code: "BEY", city: "بيروت", country: "لبنان" },
  { code: "DOH", city: "الدوحة", country: "قطر" },
  { code: "JED", city: "جدة", country: "السعودية" },
  { code: "LHR", city: "لندن", country: "بريطانيا" },
  { code: "CDG", city: "باريس", country: "فرنسا" },
  { code: "FRA", city: "فرانكفورت", country: "ألمانيا" },
];

function getAirport(code) {
  return AIRPORTS.find((a) => a.code === code);
}

// قائمة شركات الطيران الوهمية
const AIRLINES = [
  { code: "SL", name: "Sky Line Airways" },
  { code: "RJ", name: "Royal Wings" },
  { code: "QA", name: "Gulf Star" },
  { code: "TK", name: "Bosphorus Air" },
];

/* بيانات الرحلات — كل رحلة فيها مخطط مقاعد مبسّط
   حالات المقعد: available | occupied
   الدرجة: economy | business
*/
function generateSeatMap(occupiedSeats = []) {
  const rows = 12;
  const cols = ["A", "B", "C", "D", "E", "F"];
  const seatMap = [];
  for (let r = 1; r <= rows; r++) {
    const rowSeats = cols.map((c) => {
      const id = `${r}${c}`;
      return {
        id,
        class: r <= 2 ? "business" : "economy",
        status: occupiedSeats.includes(id) ? "occupied" : "available",
      };
    });
    seatMap.push({ row: r, seats: rowSeats });
  }
  return seatMap;
}

const FLIGHTS = [
  {
    id: "SL101",
    airline: "SL",
    from: "AMM",
    to: "DXB",
    departTime: "2026-07-10T08:30:00",
    arriveTime: "2026-07-10T12:15:00",
    duration: "3h 45m",
    price: { economy: 145, business: 410 },
    stops: 0,
    aircraft: "Airbus A320",
    seatMap: generateSeatMap(["3A", "3B", "5C", "7D", "9A", "9B", "11F"]),
  },
  {
    id: "SL202",
    airline: "RJ",
    from: "AMM",
    to: "IST",
    departTime: "2026-07-10T10:00:00",
    arriveTime: "2026-07-10T12:40:00",
    duration: "2h 40m",
    price: { economy: 120, business: 350 },
    stops: 0,
    aircraft: "Boeing 737",
    seatMap: generateSeatMap(["2A", "2B", "4C", "6D", "8A"]),
  },
  {
    id: "SL303",
    airline: "QA",
    from: "AMM",
    to: "DOH",
    departTime: "2026-07-10T14:15:00",
    arriveTime: "2026-07-10T17:05:00",
    duration: "2h 50m",
    price: { economy: 160, business: 430 },
    stops: 0,
    aircraft: "Airbus A321",
    seatMap: generateSeatMap(["1A", "1B", "1C", "5D", "5E", "10A"]),
  },
  {
    id: "SL404",
    airline: "SL",
    from: "AMM",
    to: "CAI",
    departTime: "2026-07-10T19:20:00",
    arriveTime: "2026-07-10T20:50:00",
    duration: "1h 30m",
    price: { economy: 95, business: 280 },
    stops: 0,
    aircraft: "Airbus A320",
    seatMap: generateSeatMap(["3C", "3D", "6A", "6B", "12F"]),
  },
  {
    id: "SL505",
    airline: "TK",
    from: "AMM",
    to: "LHR",
    departTime: "2026-07-11T02:10:00",
    arriveTime: "2026-07-11T08:30:00",
    duration: "7h 20m",
    price: { economy: 320, business: 890 },
    stops: 1,
    aircraft: "Boeing 787",
    seatMap: generateSeatMap(["2A", "4B", "4C", "7D", "7E", "9F", "11A"]),
  },
  {
    id: "SL606",
    airline: "RJ",
    from: "AMM",
    to: "BEY",
    departTime: "2026-07-10T07:00:00",
    arriveTime: "2026-07-10T07:55:00",
    duration: "0h 55m",
    price: { economy: 80, business: 210 },
    stops: 0,
    aircraft: "Embraer E195",
    seatMap: generateSeatMap(["1A", "5C", "8D"]),
  },
  {
    id: "SL707",
    airline: "QA",
    from: "AMM",
    to: "JED",
    departTime: "2026-07-10T16:45:00",
    arriveTime: "2026-07-10T18:20:00",
    duration: "1h 35m",
    price: { economy: 110, business: 300 },
    stops: 0,
    aircraft: "Airbus A320",
    seatMap: generateSeatMap(["2B", "3A", "6E", "9C"]),
  },
  {
    id: "SL808",
    airline: "SL",
    from: "AMM",
    to: "CDG",
    departTime: "2026-07-11T01:00:00",
    arriveTime: "2026-07-11T07:10:00",
    duration: "7h 10m",
    price: { economy: 340, business: 920 },
    stops: 1,
    aircraft: "Airbus A330",
    seatMap: generateSeatMap(["1B", "1C", "4D", "8A", "8B", "10F"]),
  },
  {
    id: "SL909",
    airline: "TK",
    from: "AMM",
    to: "FRA",
    departTime: "2026-07-11T03:30:00",
    arriveTime: "2026-07-11T09:00:00",
    duration: "6h 30m",
    price: { economy: 300, business: 850 },
    stops: 0,
    aircraft: "Boeing 787",
    seatMap: generateSeatMap(["2A", "2C", "5D", "9E", "11A"]),
  },
  {
    id: "SL110",
    airline: "RJ",
    from: "DXB",
    to: "AMM",
    departTime: "2026-07-12T13:00:00",
    arriveTime: "2026-07-12T16:50:00",
    duration: "3h 50m",
    price: { economy: 150, business: 420 },
    stops: 0,
    aircraft: "Boeing 737",
    seatMap: generateSeatMap(["3D", "5A", "7C", "10B"]),
  },
];

function getFlightById(id) {
  return FLIGHTS.find((f) => f.id === id);
}

function getAirlineByCode(code) {
  return AIRLINES.find((a) => a.code === code);
}

/* ===========================================================
   المستخدمون الافتراضيون (Seed Users)
   بيتم تحميلهم لمرة وحدة بالـ localStorage إذا ما كانوا موجودين
=========================================================== */
const DEFAULT_USERS = [
  {
    id: "u-admin",
    name: "مدير النظام",
    email: "admin@skyline.com",
    password: "admin123",
    role: "admin",
  },
  {
    id: "u-demo",
    name: "حنين محمد",
    email: "demo@skyline.com",
    password: "demo123",
    role: "user",
  },
];
