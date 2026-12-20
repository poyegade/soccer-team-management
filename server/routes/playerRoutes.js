
const express = require("express");
const router = express.Router();

const Player = require("../models/player");

// Get all players
router.get("/", async (req, res) => {
  try {
    const players = await Player.find().sort({ lastName: 1 });
    res.json(players);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Add a new player
router.post("/", async (req, res) => {
  try {
    const newPlayer = new Player(req.body);
    const savedPlayer = await newPlayer.save();

    res.status(201).json(savedPlayer);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

module.exports = router;
