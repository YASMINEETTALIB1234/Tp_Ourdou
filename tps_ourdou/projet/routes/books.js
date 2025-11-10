const express = require("express");
const router = express.Router();
const Book = require("../models/Book");
const { ensureAuthenticated } = require("./auth");

// All routes are protected
router.use(ensureAuthenticated);

// Get all books for current user
router.get("/", async (req, res) => {
  try {
    const books = await Book.find({ userId: req.user._id }).sort({
      createdAt: -1,
    });

    // Calculate statistics
    const totalBooks = books.length;
    const booksFinished = books.filter((b) => b.finished).length;
    const totalPagesRead = books.reduce((sum, b) => sum + b.pagesRead, 0);

    res.render("books", {
      title: "My Books",
      books,
      stats: { totalBooks, booksFinished, totalPagesRead },
    });
  } catch (error) {
    console.error(error);
    req.flash("error_msg", "Error loading books");
    res.redirect("/");
  }
});

// Add book form
router.get("/add", (req, res) => {
  res.render("add-book", { title: "Add New Book" });
});

// Add book POST
router.post("/add", async (req, res) => {
  try {
    const {
      title,
      author,
      totalPages,
      status,
      price,
      format,
      suggestedBy,
      pagesRead,
    } = req.body;

    const newBook = new Book({
      title,
      author,
      totalPages: parseInt(totalPages),
      status,
      price: parseFloat(price) || 0,
      format,
      suggestedBy,
      pagesRead: parseInt(pagesRead) || 0,
      userId: req.user._id,
    });

    await newBook.save();
    req.flash("success_msg", "Book added successfully");
    res.redirect("/books");
  } catch (error) {
    console.error(error);
    req.flash("error_msg", "Error adding book");
    res.redirect("/books/add");
  }
});

// Update progress
router.post("/:id/update-progress", async (req, res) => {
  try {
    const { pagesRead } = req.body;
    const book = await Book.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!book) {
      req.flash("error_msg", "Book not found");
      return res.redirect("/books");
    }

    book.pagesRead = Math.min(parseInt(pagesRead), book.totalPages);
    await book.save();

    req.flash("success_msg", "Progress updated");
    res.redirect("/books");
  } catch (error) {
    console.error(error);
    req.flash("error_msg", "Error updating progress");
    res.redirect("/books");
  }
});

// Delete book
router.delete("/:id", async (req, res) => {
  try {
    await Book.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    req.flash("success_msg", "Book deleted");
    res.redirect("/books");
  } catch (error) {
    console.error(error);
    req.flash("error_msg", "Error deleting book");
    res.redirect("/books");
  }
});

module.exports = router;
