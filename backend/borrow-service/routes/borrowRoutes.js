const express = require("express");
const { borrowBook, returnBook, getLoans } = require("../controllers/borrowController");
const { authenticate } = require("../middleware/auth");

const router = express.Router();

router.get("/", authenticate, getLoans);
router.post("/", authenticate, borrowBook);
router.post("/:id/return", authenticate, returnBook);

module.exports = router;
