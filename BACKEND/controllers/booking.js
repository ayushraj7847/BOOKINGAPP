import Booking from "../models/Booking.js";
import Room from "../models/Room.js";
import Hotel from "../models/Hotel.js";
import User from "../models/User.js";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { randomBytes } from "node:crypto";

export const createBooking = async (req, res, next) => {
  try {
    const {
      hotelId,
      selectedRooms,
      dates,
      guestName,
      guestEmail,
      guestPhone,
      guests,
      totalWithTaxes,
    } = req.body;

    if (!hotelId) {
      return res.status(400).json({
        message: "Hotel ID is required",
      });
    }

    if (!dates || dates.length === 0) {
      return res.status(400).json({
        message: "Booking dates are required",
      });
    }

    // Get hotel details
    const hotel = await Hotel.findById(hotelId);

    if (!hotel) {
      return res.status(404).json({
        message: "Hotel not found",
      });
    }

    // Direct booking property types
    const directBookingTypes = [
      "apartment",
      "apartments",
      "flat",
      "flats",
      "resort",
      "resorts",
      "villa",
      "villas",
      "cottage",
      "cottages",
    ];

    const propertyType =
      hotel.type?.toString().trim().toLowerCase() || "";

    const isDirectBooking = directBookingTypes.includes(propertyType);

    const optionalGuestFields = {
      ...(guestName ? { guestName } : {}),
      ...(guestEmail ? { guestEmail } : {}),
      ...(guestPhone ? { guestPhone } : {}),
      ...(guests ? { guests: Number(guests) } : {}),
    };

    // Direct property booking
    if (isDirectBooking) {
      const subtotal = Number(hotel.cheapestPrice || 0) * dates.length;
      const totalPrice =
        Number.isFinite(Number(totalWithTaxes)) && Number(totalWithTaxes) > 0
          ? Number(totalWithTaxes)
          : subtotal;

      const booking = new Booking({
        user: req.user.id,
        hotel: hotelId,
        rooms: [],
        checkIn: new Date(dates[0]),
        checkOut: new Date(dates[dates.length - 1]),
        totalPrice,
        ...optionalGuestFields,
      });

      const savedBooking = await booking.save();

      return res.status(200).json(savedBooking);
    }

    // Existing room booking
    if (!selectedRooms || selectedRooms.length === 0) {
      return res.status(400).json({
        message: "Please select at least one room",
      });
    }

    const bookingRooms = [];
    let totalPrice = 0;

    for (const roomNumberId of selectedRooms) {
      const room = await Room.findOne({
        "roomNumbers._id": roomNumberId,
      });

      if (!room) {
        return res.status(404).json({
          message: "Room not found",
        });
      }

      const roomNumber = room.roomNumbers.id(roomNumberId);

      if (!roomNumber) {
        return res.status(404).json({
          message: "Room number not found",
        });
      }

      bookingRooms.push({
        roomId: room._id,
        roomNumber: roomNumber.number,
        price: room.price,
      });

      totalPrice += Number(room.price || 0) * dates.length;
    }

    const finalTotal =
      Number.isFinite(Number(totalWithTaxes)) && Number(totalWithTaxes) > 0
        ? Number(totalWithTaxes)
        : totalPrice;

    const booking = new Booking({
      user: req.user.id,
      hotel: hotelId,
      rooms: bookingRooms,
      checkIn: new Date(dates[0]),
      checkOut: new Date(dates[dates.length - 1]),
      totalPrice: finalTotal,
      ...optionalGuestFields,
    });

    const savedBooking = await booking.save();

    res.status(200).json(savedBooking);
  } catch (err) {
    next(err);
  }
};

export const getAllBookings = async (req, res, next) => {
  try {
    const hotelId = req.user?.hotelId;

    // Hotel admin must have a hotel ID
    if (!hotelId) {
      return res.status(403).json({
        success: false,
        message: "Hotel information not found",
      });
    }

    // Get only bookings of logged-in hotel
    const bookings = await Booking.find({
      hotel: hotelId,
    })
      .populate("user", "username email")
      .populate("hotel", "name city")
      .sort({
        createdAt: -1,
      });

    res.status(200).json(bookings);
  } catch (err) {
    console.log("GET HOTEL BOOKINGS ERROR:", err);
    next(err);
  }
};

export const getUserBookings = async (req, res, next) => {
  try {
    const bookings = await Booking.find({
      user: req.user.id,
    })
      .populate("hotel", "name city address photos type cheapestPrice")
      .sort({
        createdAt: -1,
      });

    res.status(200).json(bookings);
  } catch (err) {
    next(err);
  }
};

export const cancelBooking = async (req, res, next) => {
  try {
    const booking = await Booking.findById(req.params.id);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found",
      });
    }

    const isOwner = booking.user?.toString() === req.user.id;
    const isAdmin = req.user.isAdmin === true;

    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to cancel this booking",
      });
    }

    booking.status = "Cancelled";
    const updatedBooking = await booking.save();

    res.status(200).json(updatedBooking);
  } catch (err) {
    next(err);
  }
};

export const updateBookingStatus = async (req, res, next) => {
  try {
    const hotelId = req.user?.hotelId;
    const { status } = req.body;

    if (!hotelId) {
      return res.status(403).json({
        success: false,
        message: "Hotel information not found",
      });
    }

    if (!["Confirmed", "Cancelled"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid booking status",
      });
    }

    const booking = await Booking.findOneAndUpdate(
      { _id: req.params.id, hotel: hotelId },
      { $set: { status } },
      { new: true }
    );

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Booking not found for this property",
      });
    }

    res.status(200).json(booking);
  } catch (err) {
    next(err);
  }
};

// ===============================
// WHATSAPP BOOKING
// Existing booking functions remain unchanged
// ===============================

export const createWhatsappBooking = async (req, res) => {
  let savedBooking = null;
  let roomToUpdate = null;
  let roomNumberToUpdate = null;
  let stayDateKeys = [];

  try {
    const {
      whatsappNumber,
      guestName,
      guestEmail,
      hotelId,
      checkIn: checkInValue,
      checkOut: checkOutValue,
      roomNumberId,
    } = req.body;

    // Validate required fields
    if (
      !whatsappNumber ||
      !guestName ||
      !guestEmail ||
      !hotelId ||
      !checkInValue ||
      !checkOutValue
    ) {
      return res.status(400).json({
        success: false,
        message: "Required booking details are missing",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(hotelId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid property ID",
      });
    }

    const email = String(guestEmail).trim().toLowerCase();

    // Parse date-only values in UTC
    const parseDateOnly = (value) => {
      const dateText = String(value).slice(0, 10);

      if (!/^\d{4}-\d{2}-\d{2}$/.test(dateText)) {
        return null;
      }

      const date = new Date(`${dateText}T00:00:00.000Z`);

      if (
        Number.isNaN(date.getTime()) ||
        date.toISOString().slice(0, 10) !== dateText
      ) {
        return null;
      }

      return date;
    };

    const checkIn = parseDateOnly(checkInValue);
    const checkOut = parseDateOnly(checkOutValue);

    if (!checkIn || !checkOut || checkOut <= checkIn) {
      return res.status(400).json({
        success: false,
        message: "Invalid check-in or check-out date",
      });
    }

    const nights = Math.round(
      (checkOut.getTime() - checkIn.getTime()) / (24 * 60 * 60 * 1000)
    );

    // Build the dates occupied overnight
    stayDateKeys = [];

    for (
      let time = checkIn.getTime();
      time < checkOut.getTime();
      time += 24 * 60 * 60 * 1000
    ) {
      stayDateKeys.push(new Date(time).toISOString().slice(0, 10));
    }

    // Find the selected property
    const hotel = await Hotel.findById(hotelId);

    if (!hotel) {
      return res.status(404).json({
        success: false,
        message: "Property not found",
      });
    }

    // Preserve the direct-booking types used by the existing controller
    const directBookingTypes = [
      "apartment",
      "apartments",
      "flat",
      "flats",
      "resort",
      "resorts",
      "villa",
      "villas",
      "cottage",
      "cottages",
    ];

    const propertyType = String(hotel.type || "").trim().toLowerCase();

    const isDirectBooking = directBookingTypes.includes(propertyType);

    let room = null;
    let roomNumber = null;
    let unitPrice = 0;

    // Hotel/hostel booking requires an actual room number ID
    if (!isDirectBooking) {
      if (!roomNumberId || !mongoose.Types.ObjectId.isValid(roomNumberId)) {
        return res.status(400).json({
          success: false,
          message: "Please select a valid room number",
        });
      }

      room = await Room.findOne({
        _id: {
          $in: hotel.rooms || [],
        },
        "roomNumbers._id": roomNumberId,
      });

      if (!room) {
        return res.status(404).json({
          success: false,
          message: "Selected room was not found in this property",
        });
      }

      roomNumber = room.roomNumbers.id(roomNumberId);

      if (!roomNumber) {
        return res.status(404).json({
          success: false,
          message: "Room number was not found",
        });
      }

      // Check the dates against this exact room number
      const dateKey = (value) => {
        if (value && typeof value === "object" && !(value instanceof Date)) {
          value = value.date ?? value.day ?? value.value;
        }

        if (!value) return null;

        const parsed = new Date(value);

        if (Number.isNaN(parsed.getTime())) {
          return null;
        }

        return parsed.toISOString().slice(0, 10);
      };

      const unavailableDates = (roomNumber.unavailableDates || [])
        .map(dateKey)
        .filter(Boolean);

      const isUnavailable = stayDateKeys.some((date) =>
        unavailableDates.includes(date)
      );

      if (isUnavailable) {
        return res.status(409).json({
          success: false,
          message:
            "This room is no longer available for the selected dates. Please choose another room.",
        });
      }

      const numericRoomNumber = Number(roomNumber.number);

      if (!Number.isFinite(numericRoomNumber)) {
        return res.status(400).json({
          success: false,
          message: "Selected room number is invalid",
        });
      }

      unitPrice = Number(room.price || 0);
      roomToUpdate = room;
      roomNumberToUpdate = roomNumber;
    } else {
      // Apartment/flat/villa/resort: no room selection
      unitPrice = Number(hotel.cheapestPrice || 0);
    }

    if (!Number.isFinite(unitPrice) || unitPrice <= 0) {
      return res.status(400).json({
        success: false,
        message: "The selected property's price is invalid",
      });
    }

    // Reuse a registered account when the email already exists
    let user = await User.findOne({ email });

    if (!user) {
      const nameBase =
        String(guestName)
          .trim()
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "_")
          .replace(/^_+|_+$/g, "")
          .slice(0, 30) || "stayvora_guest";

      const phoneSuffix =
        String(whatsappNumber).replace(/\D/g, "").slice(-8) || "guest";

      let username = "";
      let usernameExists = true;

      // Generate a unique username
      while (usernameExists) {
        username =
          `${nameBase}_${phoneSuffix}_` + randomBytes(3).toString("hex");

        usernameExists = Boolean(await User.exists({ username }));
      }

      // Generate a random inaccessible password for the chatbot-created account
      const randomPassword = randomBytes(32).toString("hex");
      const hashedPassword = await bcrypt.hash(randomPassword, 10);

      user = await User.create({
        username,
        email,
        country: "India",
        city: String(hotel.city || "Unknown"),
        password: hashedPassword,
      });
    }

    // Create the booking using the existing Booking schema
    const booking = new Booking({
      user: user._id,
      hotel: hotel._id,
      rooms: isDirectBooking
        ? []
        : [
            {
              roomId: room._id,
              roomNumber: Number(roomNumber.number),
              price: unitPrice,
            },
          ],
      checkIn,
      checkOut,
      totalPrice: unitPrice * nights,
    });

    savedBooking = await booking.save();

    // Reserve the selected room dates as well
    if (roomToUpdate && roomNumberToUpdate) {
      const reservedDates = stayDateKeys.map(
        (date) => new Date(`${date}T00:00:00.000Z`)
      );

      roomNumberToUpdate.unavailableDates = [
        ...(roomNumberToUpdate.unavailableDates || []),
        ...reservedDates,
      ];

      try {
        await roomToUpdate.save();
      } catch (availabilityError) {
        // Avoid leaving a confirmed booking if room reservation failed
        await Booking.findByIdAndDelete(savedBooking._id);
        savedBooking = null;
        throw availabilityError;
      }
    }

    return res.status(201).json({
      success: true,
      message: "Booking created successfully",
      booking: savedBooking,
    });
  } catch (error) {
    console.error("WHATSAPP BOOKING ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Booking could not be completed. Please try again.",
    });
  }
};
