const mongoose = require("mongoose");

const playerSchema = new mongoose.Schema(
  {
    firstName: {
      type: String,
      required: true,
      trim: true
    },

    lastName: {
      type: String,
      required: true,
      trim: true
    },

    position: {
      type: String,
      required: true
    },

    jerseyNumber: {
      type: Number,
      default: 0
    },

    email: {
      type: String,
      trim: true,
      lowercase: true
    },

    phone: {
      type: String
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model("Player", playerSchema);