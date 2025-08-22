import Booking from "./booking.model";
import express from "express";
import { protect } from "../middleware/auth.js"; //

const bookingroutes = express.Router();

// ✅ 1. Save a Booking
bookingroutes.post("/", protect, async (req, res) => {
  const { countryId, numPeople, dates } = req.body;
  const userId = req.user._id; // ✅ from JWT token

  const newBooking = new Booking({
    userId,
    countryId,
    numPeople,
    dates,
  });

  await newBooking.save();
  res.status(201).json({ success: true, booking: newBooking });
});


// ✅ 2. Get Bookings for a User
bookingroutes.get("/:userId", async (req, res) => {
  try {
    const bookings = await Booking.find({ userId: req.params.userId }).populate("countryId");
    res.status(200).json({ success: true, bookings });
  } catch (err) {
    res.status(500).json({ success: false, message: "Failed to get user bookings" });
  }
});

// ✅ 3. Get All Booked Dates for a Country (NEW!)
bookingroutes.get("/booked-dates/:countryId", async (req, res) => {
  try {
    const bookings = await Booking.find({ countryId: req.params.countryId });
    const allDates = bookings.flatMap(b => b.dates);
    res.status(200).json({ success: true, dates: allDates });
  } catch (err) {
    res.status(500).json({ success: false, message: "Failed to fetch booked dates" });
  }
});
bookingroutes.get("/user/:userId", async (req, res) => {
  try {
    const bookings = await Booking.find({ userId: req.params.userId }).populate("countryId");
    res.status(200).json({ success: true, bookings });
  } catch (err) {
    res.status(500).json({ success: false, message: "Server error" });
  }
});

bookingroutes.delete("/:id", async (req, res) => {
  try {
    await Booking.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: "Booking deleted" });
  } catch (err) {
    res.status(500).json({ success: false, message: "Delete failed" });
  }
});


export default bookingroutes;

