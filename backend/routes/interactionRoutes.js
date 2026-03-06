const express = require("express");
const {
    createHighlight,
    createNote,
    createBookmark,
    getAllAnnotations,
    getPageAnnotations,
    updateAnnotation,
    deleteAnnotation,
    deleteBookmarkByPage,
    getUserAllAnnotations,
} = require("../controllers/interactionController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

// All interaction routes require authentication
router.use(protect);

// ── Global user annotations (across all books) ───────────────────────
router.get("/all", getUserAllAnnotations);

// ── Book-specific annotations ─────────────────────────────────────────
router.get("/:bookId/all", getAllAnnotations);
router.get("/:bookId/page/:page", getPageAnnotations);

// ── Create ────────────────────────────────────────────────────────────
router.post("/:bookId/highlights", createHighlight);
router.post("/:bookId/notes", createNote);
router.post("/:bookId/bookmarks", createBookmark);

// ── Update / Delete individual annotation ─────────────────────────────
router.put("/:annotationId", updateAnnotation);
router.delete("/:annotationId", deleteAnnotation);

// ── Delete bookmark by page ───────────────────────────────────────────
router.delete("/:bookId/bookmarks/page/:page", deleteBookmarkByPage);

module.exports = router;