import express from "express";

import {
  createBooking,
  createWhatsappBooking,
  getAllBookings,
  getUserBookings,
} from "../controllers/booking.js";

import {
  verifyToken,
  verifyAdmin,
  verifyHotelAdmin,
} from "../utils/verifyToken.js";

const router = express.Router();


// ===============================
// WHATSAPP BOOKING AUTH
// ===============================

const verifyWhatsappBookingSecret = (
  req,
  res,
  next
) => {
  const expectedSecret =
    process.env.WHATSAPP_BOOKING_SECRET;

  const providedSecret =
    req.get("x-whatsapp-booking-secret");

  if (
    !expectedSecret ||
    !providedSecret ||
    providedSecret !== expectedSecret
  ) {
    return res.status(401).json({
      success: false,
      message: "Unauthorized WhatsApp booking request",
    });
  }

  next();
};


// ===============================
// WHATSAPP BOOKING
// New endpoint only
// ===============================

router.post(
  "/whatsapp",
  verifyWhatsappBookingSecret,
  createWhatsappBooking
);


// ===============================
// CREATE BOOKING
// Existing route unchanged
// ===============================

router.post(
  "/",
  verifyToken,
  createBooking
);


// ===============================
// GET ALL BOOKINGS - HOTEL ADMIN
// Existing route unchanged
// ===============================

router.get(
  "/",
  verifyHotelAdmin,
  getAllBookings
);


// ===============================
// GET LOGGED-IN USER BOOKINGS
// Existing route unchanged
// ===============================

router.get(
  "/user",
  verifyToken,
  getUserBookings
);

export default router;