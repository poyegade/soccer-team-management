
const express = require("express");
const router = express.Router();

const Schedule = require("../models/Schedule");

// Get all scheduled events
router.get("/", async (req, res) => {
  try {
    const events = await Schedule.find().sort({ date: 1 });
    res.json(events);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Add a training session or match
router.post("/", async (req, res) => {
  try {
    const newEvent = new Schedule(req.body);
    const savedEvent = await newEvent.save();

    res.status(201).json(savedEvent);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

module.exports = router;
