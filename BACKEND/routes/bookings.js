import express from "express";

import {
  createBooking,
  createWhatsappBooking,
  getAllBookings,
  getUserBookings,
  cancelBooking,
  updateBookingStatus,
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

const verifyWhatsappBookingSecret = (req, res, next) => {
  const expectedSecret = process.env.WHATSAPP_BOOKING_SECRET;
  const providedSecret = req.get("x-whatsapp-booking-secret");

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
// ===============================

router.post(
  "/whatsapp",
  verifyWhatsappBookingSecret,
  createWhatsappBooking
);

// ===============================
// CREATE BOOKING
// ===============================

router.post("/", verifyToken, createBooking);

// ===============================
// GET ALL BOOKINGS - HOTEL ADMIN
// ===============================

router.get("/", verifyHotelAdmin, getAllBookings);

// ===============================
// GET LOGGED-IN USER BOOKINGS
// ===============================

router.get("/user", verifyToken, getUserBookings);

// ===============================
// CANCEL BOOKING (USER OR ADMIN)
// ===============================

router.put("/:id/cancel", verifyToken, cancelBooking);

// ===============================
// UPDATE BOOKING STATUS (HOTEL ADMIN)
// ===============================

router.put("/:id/status", verifyHotelAdmin, updateBookingStatus);

export default router;
