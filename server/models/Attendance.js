
const mongoose = require("mongoose");

const attendanceSchema = new mongoose.Schema(
  {
    player: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Player",
      required: true
    },

    schedule: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Schedule",
      required: true
    },

    status: {
      type: String,
      enum: ["Present", "Absent", "Late"],
      required: true
    }
  },
  {
    timestamps: true
  }
);

attendanceSchema.index(
  { player: 1, schedule: 1 },
  { unique: true }
);

module.exports = mongoose.model("Attendance", attendanceSchema);
