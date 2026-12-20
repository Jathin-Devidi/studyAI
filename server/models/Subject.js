const mongoose = require("mongoose");

const subjectSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Subject name is required"],
      trim: true,
      maxlength: [50, "Subject name must be 50 characters or fewer"]
    },
    description: {
      type: String,
      trim: true,
      default: "",
      maxlength: [250, "Description must be 250 characters or fewer"]
    },
    color: {
      type: String,
      trim: true,
      default: "#f97316"
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Subject must belong to a user"],
      index: true
    }
  },
  {
    timestamps: true
  }
);

// Prevent duplicate subject names for the same user
subjectSchema.index({ userId: 1, name: 1 }, { unique: true });

module.exports = mongoose.model("Subject", subjectSchema);
