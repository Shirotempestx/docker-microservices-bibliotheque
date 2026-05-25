const mongoose = require("mongoose");
const Book = require("../models/Book");

const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

const getBooks = async (req, res) => {
  try {
    const filter = {};

    if (typeof req.query.available !== "undefined") {
      const value = String(req.query.available).toLowerCase();
      if (value !== "true" && value !== "false") {
        return res.status(400).json({ message: "available must be true or false." });
      }
      filter.isAvailable = value === "true";
    }

    const books = await Book.find(filter).lean();
    return res.status(200).json(books);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Failed to fetch books." });
  }
};

const getBookById = async (req, res) => {
  const { id } = req.params;

  if (!isValidId(id)) {
    return res.status(400).json({ message: "Invalid book id." });
  }

  try {
    const book = await Book.findById(id).lean();
    if (!book) {
      return res.status(404).json({ message: "Book not found." });
    }

    return res.status(200).json(book);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Failed to fetch book." });
  }
};

const createBook = async (req, res) => {
  try {
    const title = String(req.body.title || "").trim();
    const author = String(req.body.author || "").trim();

    if (!title || !author) {
      return res.status(400).json({ message: "Title and author are required." });
    }

    const book = await Book.create({ title, author, isAvailable: true });
    return res.status(201).json(book);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Failed to create book." });
  }
};

const updateBook = async (req, res) => {
  const { id } = req.params;

  if (!isValidId(id)) {
    return res.status(400).json({ message: "Invalid book id." });
  }

  try {
    const updates = {};

    if (typeof req.body.title !== "undefined") {
      updates.title = String(req.body.title).trim();
    }

    if (typeof req.body.author !== "undefined") {
      updates.author = String(req.body.author).trim();
    }

    if (typeof req.body.isAvailable !== "undefined") {
      updates.isAvailable = Boolean(req.body.isAvailable);
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ message: "No valid fields to update." });
    }

    const book = await Book.findByIdAndUpdate(id, updates, {
      new: true,
      runValidators: true
    });

    if (!book) {
      return res.status(404).json({ message: "Book not found." });
    }

    return res.status(200).json(book);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Failed to update book." });
  }
};

const deleteBook = async (req, res) => {
  const { id } = req.params;

  if (!isValidId(id)) {
    return res.status(400).json({ message: "Invalid book id." });
  }

  try {
    const book = await Book.findByIdAndDelete(id);
    if (!book) {
      return res.status(404).json({ message: "Book not found." });
    }

    return res.status(200).json({ message: "Book deleted." });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Failed to delete book." });
  }
};

module.exports = {
  getBooks,
  getBookById,
  createBook,
  updateBook,
  deleteBook
};
