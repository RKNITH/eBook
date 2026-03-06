const express = require("express");
const multer = require("multer");
const {
    createBook,
    getAllBooks,
    getBookById,
    updateBook,
    deleteBook,
    approveBook,
    getPendingBooks,
    getPopularBooks,
    getBooksByCategory,
} = require("../controllers/bookController");
const { protect, restrictTo } = require("../middleware/authMiddleware");

const router = express.Router();

// Multer: memory storage, accept book file + cover image
const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 50 * 1024 * 1024 }, // 50MB max
    fileFilter: (req, file, cb) => {
        const allowedBook = [
            "application/pdf",
            "application/epub+zip",
            "text/plain",
            "text/html",
            "text/markdown",
        ];
        const allowedImage = ["image/jpeg", "image/png", "image/webp"];

        if (file.fieldname === "bookFile" && allowedBook.includes(file.mimetype)) {
            cb(null, true);
        } else if (file.fieldname === "coverImage" && allowedImage.includes(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new Error(`Unsupported file type for field: ${file.fieldname}`), false);
        }
    },
});

const bookUpload = upload.fields([
    { name: "bookFile", maxCount: 1 },
    { name: "coverImage", maxCount: 1 },
]);

// ── Public Routes ────────────────────────────────────────────────────
router.get("/", getAllBooks);
router.get("/popular", getPopularBooks);
router.get("/category/:category", getBooksByCategory);
router.get("/:id", getBookById);

// ── Protected — Admin / Author ───────────────────────────────────────
router.post(
    "/",
    protect,
    restrictTo("admin", "author"),
    bookUpload,
    createBook
);

router.put(
    "/:id",
    protect,
    restrictTo("admin", "author"),
    upload.single("coverImage"),
    updateBook
);

router.delete("/:id", protect, restrictTo("admin"), deleteBook);

// ── Admin Only ───────────────────────────────────────────────────────
router.get("/admin/pending", protect, restrictTo("admin"), getPendingBooks);
router.patch("/:id/approve", protect, restrictTo("admin"), approveBook);

module.exports = router;