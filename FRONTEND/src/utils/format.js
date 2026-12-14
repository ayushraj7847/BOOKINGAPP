export const formatINR = (amount) => {
  const num = Number(amount || 0);
  return `₹${num.toLocaleString("en-IN")}`;
};

export const formatDateShort = (value) => {
  if (!value) return "Add date";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Add date";
  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

export const formatDateRange = (start, end) => {
  if (!start || !end) return "Select dates";
  const s = new Date(start);
  const e = new Date(end);
  if (Number.isNaN(s.getTime()) || Number.isNaN(e.getTime())) {
    return "Select dates";
  }
  const sameMonth =
    s.getMonth() === e.getMonth() && s.getFullYear() === e.getFullYear();

  if (sameMonth) {
    return `${s.getDate()}–${e.getDate()} ${s.toLocaleDateString("en-IN", {
      month: "short",
      year: "numeric",
    })}`;
  }
  return `${s.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
  })} – ${e.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  })}`;
};

export const getNightsCount = (startDate, endDate) => {
  if (!startDate || !endDate) return 1;
  const start = new Date(startDate);
  const end = new Date(endDate);
  start.setHours(0, 0, 0, 0);
  end.setHours(0, 0, 0, 0);
  const diff = Math.round(
    (end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)
  );
  return diff > 0 ? diff : 1;
};

export const getNightTimestamps = (startDate, endDate) => {
  if (!startDate || !endDate) return [];
  const start = new Date(startDate);
  const end = new Date(endDate);
  start.setHours(0, 0, 0, 0);
  end.setHours(0, 0, 0, 0);

  const list = [];
  const current = new Date(start.getTime());

  // Always reserve at least 1 night when checkIn === checkOut
  if (end.getTime() <= start.getTime()) {
    list.push(current.getTime());
    return list;
  }

  while (current.getTime() < end.getTime()) {
    list.push(current.getTime());
    current.setDate(current.getDate() + 1);
  }
  return list;
};

export const getRatingLabel = (rating) => {
  const num = Number(rating || 0);
  if (num >= 4.5 || num >= 9.0) return "Exceptional";
  if (num >= 4.0 || num >= 8.0) return "Excellent";
  if (num >= 3.5 || num >= 7.0) return "Very Good";
  if (num > 0) return "Good";
  return "New";
};

export const DIRECT_BOOKING_TYPES = [
  "apartment",
  "apartments",
  "flat",
  "flats",
  "villa",
  "villas",
  "resort",
  "resorts",
  "cottage",
  "cottages",
];

export const isDirectBookingType = (type) =>
  DIRECT_BOOKING_TYPES.includes(String(type || "").trim().toLowerCase());
