const express = require("express");
const {
    getLibrary,
    addToLibrary,
    removeFromLibrary,
    toggleFavorite,
    getFavorites,
    getRecentlyRead,
    updateProgress,
    getProgress,
    getReadingStats,
} = require("../controllers/libraryController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

// All library routes require authentication
router.use(protect);

// ── Library CRUD ─────────────────────────────────────────────────────
router.get("/", getLibrary);
router.post("/:bookId", addToLibrary);
router.delete("/:bookId", removeFromLibrary);
router.patch("/:bookId/favorite", toggleFavorite);

// ── Special Views ─────────────────────────────────────────────────────
router.get("/favorites", getFavorites);
router.get("/recent", getRecentlyRead);
router.get("/stats", getReadingStats);

// ── Reading Progress ──────────────────────────────────────────────────
router.get("/:bookId/progress", getProgress);
router.put("/:bookId/progress", updateProgress);

module.exports = router;