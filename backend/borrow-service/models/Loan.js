const mongoose = require("mongoose");

const LoanSchema = new mongoose.Schema(
  {
    studentId: {
      type: String,
      required: true,
      index: true
    },
    bookId: {
      type: String,
      required: true,
      index: true
    },
    borrowDate: {
      type: Date,
      required: true
    },
    returnDate: {
      type: Date,
      default: null
    }
  },
  { timestamps: true }
);

LoanSchema.index({ bookId: 1, returnDate: 1 });
LoanSchema.index({ studentId: 1, returnDate: 1 });

module.exports = mongoose.model("Loan", LoanSchema);
