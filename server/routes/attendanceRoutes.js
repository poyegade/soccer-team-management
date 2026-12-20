
const express = require("express");
const router = express.Router();

const Attendance = require("../models/Attendance");

// Get attendance records
router.get("/", async (req, res) => {
  try {
    const filter = req.query.scheduleId
      ? { schedule: req.query.scheduleId }
      : {};

    const records = await Attendance.find(filter)
      .populate("player")
      .populate("schedule");

    res.json(records);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Add or update a player's attendance
router.post("/", async (req, res) => {
  try {
    const { player, schedule, status } = req.body;

    const record = await Attendance.findOneAndUpdate(
      { player, schedule },
      { status },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true
      }
    );

    res.status(200).json(record);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

module.exports = router;
