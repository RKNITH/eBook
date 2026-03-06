const express = require("express");
const multer = require("multer");
const {
    register,
    login,
    getMe,
    updateProfile,
    changePassword,
    updateAvatar,
    updateReaderSettings,
} = require("../controllers/authController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

// Multer: store in memory for direct upload to ImageKit
const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB for avatars
    fileFilter: (req, file, cb) => {
        const allowed = ["image/jpeg", "image/png", "image/webp", "image/gif"];
        if (allowed.includes(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new Error("Only JPEG, PNG, WebP, and GIF images are allowed"), false);
        }
    },
});

// ── Public Routes ────────────────────────────────────────────────────
router.post("/register", register);
router.post("/login", login);

// ── Protected Routes ─────────────────────────────────────────────────
router.get("/me", protect, getMe);
router.put("/update-profile", protect, updateProfile);
router.put("/change-password", protect, changePassword);
router.put("/avatar", protect, upload.single("avatar"), updateAvatar);
router.patch("/reader-settings", protect, updateReaderSettings);

module.exports = router;