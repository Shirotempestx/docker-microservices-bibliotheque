const mongoose = require("mongoose");
const Loan = require("../models/Loan");
const { publishEvent } = require("../rabbitmq/publisher");

const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

const borrowBook = async (req, res) => {
  try {
    const bookId = String(req.body.bookId || "").trim();
    if (!bookId) {
      return res.status(400).json({ message: "bookId is required." });
    }

    const existingLoan = await Loan.findOne({ bookId, returnDate: null }).lean();
    if (existingLoan) {
      return res.status(409).json({ message: "Book is already borrowed." });
    }

    const loan = await Loan.create({
      studentId: req.user.id,
      bookId,
      borrowDate: new Date(),
      returnDate: null
    });

    await publishEvent("book_borrowed", {
      bookId,
      loanId: loan._id.toString(),
      studentId: req.user.id,
      occurredAt: new Date().toISOString()
    });

    return res.status(201).json(loan);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Failed to borrow book." });
  }
};

const returnBook = async (req, res) => {
  const { id } = req.params;

  if (!isValidId(id)) {
    return res.status(400).json({ message: "Invalid loan id." });
  }

  try {
    const loan = await Loan.findById(id);
    if (!loan) {
      return res.status(404).json({ message: "Loan not found." });
    }

    if (loan.returnDate) {
      return res.status(409).json({ message: "Loan already returned." });
    }

    if (req.user.role !== "admin" && loan.studentId !== req.user.id) {
      return res.status(403).json({ message: "Not allowed to return this loan." });
    }

    loan.returnDate = new Date();
    await loan.save();

    await publishEvent("book_returned", {
      bookId: loan.bookId,
      loanId: loan._id.toString(),
      studentId: loan.studentId,
      occurredAt: new Date().toISOString()
    });

    return res.status(200).json(loan);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Failed to return book." });
  }
};

const getLoans = async (req, res) => {
  try {
    const filter = { studentId: req.user.id };

    if (typeof req.query.active !== "undefined") {
      const value = String(req.query.active).toLowerCase();
      if (value !== "true" && value !== "false") {
        return res.status(400).json({ message: "active must be true or false." });
      }
      filter.returnDate = value === "true" ? null : { $ne: null };
    }

    const loans = await Loan.find(filter).sort({ borrowDate: -1 }).lean();
    return res.status(200).json(loans);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Failed to fetch loans." });
  }
};

module.exports = {
  borrowBook,
  returnBook,
  getLoans
};
