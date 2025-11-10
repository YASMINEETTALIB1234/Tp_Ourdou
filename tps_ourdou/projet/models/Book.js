const mongoose = require("mongoose");

const bookSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    author: {
      type: String,
      required: true,
      trim: true,
    },
    totalPages: {
      type: Number,
      required: true,
      min: 1,
    },
    status: {
      type: String,
      enum: [
        "Read",
        "Re-read",
        "DNF",
        "Currently reading",
        "Returned Unread",
        "Want to read",
      ],
      required: true,
      default: "Want to read",
    },
    price: {
      type: Number,
      default: 0,
      min: 0,
    },
    pagesRead: {
      type: Number,
      default: 0,
      min: 0,
      validate: {
        validator: function (v) {
          return v <= this.totalPages;
        },
        message: "Pages read cannot exceed total pages",
      },
    },
    format: {
      type: String,
      enum: ["Print", "PDF", "Ebook", "AudioBook"],
      required: true,
    },
    suggestedBy: {
      type: String,
      trim: true,
    },
    finished: {
      type: Boolean,
      default: false,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

// Middleware to auto-update finished status
bookSchema.pre("save", function (next) {
  this.finished = this.pagesRead >= this.totalPages;
  next();
});

// Method to get progress percentage
bookSchema.methods.getProgressPercentage = function () {
  return this.totalPages > 0
    ? ((this.pagesRead / this.totalPages) * 100).toFixed(1)
    : 0;
};

// Method to get current reading position
bookSchema.methods.currentlyAt = function () {
  const percentage = this.getProgressPercentage();
  return `Page ${this.pagesRead}/${this.totalPages} (${percentage}%)`;
};

module.exports = mongoose.model("Book", bookSchema);
