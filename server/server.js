const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const playerRoutes = require("./routes/playerRoutes");
require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());
app.use("/api/players", playerRoutes);

// Test route
app.get("/", (req, res) => {
  res.send("Soccer Team Management API is running!");
});

// API status route
app.get("/api/status", (req, res) => {
  res.json({
    message: "Soccer Team Management Backend",
    status: "Running"
  });
});

// Connect to MongoDB and start server
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB connected successfully!");

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  })
  .catch((error) => {
    console.error("MongoDB connection failed:", error.message);
  });