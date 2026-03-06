const User = require("../models/User");
const generateToken = require("../utils/generateToken");
const { uploadToImageKit, deleteFromImageKit } = require("../config/imagekit");

// ─── Helper: Send token response ─────────────────────────────────────
const sendTokenResponse = (user, statusCode, res, message) => {
    const token = generateToken(user._id);
    res.status(statusCode).json({
        success: true,
        message,
        token,
        user: user.toSafeObject(),
    });
};

// ─────────────────────────────────────────────────────────────────────
// @desc    Register new user
// @route   POST /api/auth/register
// @access  Public
// ─────────────────────────────────────────────────────────────────────
const register = async (req, res, next) => {
    try {
        const { name, email, password, preferredLanguage } = req.body;

        // Validate required fields
        if (!name || !email || !password) {
            return res.status(400).json({
                success: false,
                message: "Please provide name, email, and password",
            });
        }

        if (password.length < 6) {
            return res.status(400).json({
                success: false,
                message: "Password must be at least 6 characters long",
            });
        }

        // Check if email already exists
        const existingUser = await User.findOne({ email: email.toLowerCase() });
        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "An account with this email already exists",
            });
        }

        const user = await User.create({
            name: name.trim(),
            email: email.toLowerCase().trim(),
            password,
            preferredLanguage: preferredLanguage || "en",
        });

        sendTokenResponse(user, 201, res, "Account created successfully! Welcome aboard.");
    } catch (error) {
        next(error);
    }
};

// ─────────────────────────────────────────────────────────────────────
// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
// ─────────────────────────────────────────────────────────────────────
const login = async (req, res, next) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Please provide both email and password",
            });
        }

        // Find user and include password for comparison
        const user = await User.findOne({ email: email.toLowerCase() }).select(
            "+password"
        );

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password",
            });
        }

        if (!user.isActive) {
            return res.status(403).json({
                success: false,
                message: "Your account has been deactivated. Please contact support.",
            });
        }

        const isPasswordCorrect = await user.comparePassword(password);
        if (!isPasswordCorrect) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password",
            });
        }

        sendTokenResponse(user, 200, res, "Logged in successfully. Welcome back!");
    } catch (error) {
        next(error);
    }
};

// ─────────────────────────────────────────────────────────────────────
// @desc    Get currently authenticated user
// @route   GET /api/auth/me
// @access  Private
// ─────────────────────────────────────────────────────────────────────
const getMe = async (req, res, next) => {
    try {
        const user = await User.findById(req.user._id).populate(
            "library.book",
            "title author coverImage category language"
        );

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found",
            });
        }

        res.status(200).json({
            success: true,
            message: "User profile retrieved successfully",
            user: user.toSafeObject(),
        });
    } catch (error) {
        next(error);
    }
};

// ─────────────────────────────────────────────────────────────────────
// @desc    Update user profile (name, language, readerSettings)
// @route   PUT /api/auth/update-profile
// @access  Private
// ─────────────────────────────────────────────────────────────────────
const updateProfile = async (req, res, next) => {
    try {
        const { name, preferredLanguage, readerSettings } = req.body;

        // Build update object — only include provided fields
        const updateData = {};
        if (name) {
            if (name.trim().length < 2) {
                return res.status(400).json({
                    success: false,
                    message: "Name must be at least 2 characters",
                });
            }
            updateData.name = name.trim();
        }
        if (preferredLanguage) {
            if (!["en", "hi"].includes(preferredLanguage)) {
                return res.status(400).json({
                    success: false,
                    message: "Language must be en or hi",
                });
            }
            updateData.preferredLanguage = preferredLanguage;
        }
        if (readerSettings) {
            updateData.readerSettings = {
                ...req.user.readerSettings,
                ...readerSettings,
            };
        }

        const updatedUser = await User.findByIdAndUpdate(
            req.user._id,
            { $set: updateData },
            { new: true, runValidators: true }
        );

        res.status(200).json({
            success: true,
            message: "Profile updated successfully",
            user: updatedUser.toSafeObject(),
        });
    } catch (error) {
        next(error);
    }
};

// ─────────────────────────────────────────────────────────────────────
// @desc    Change password
// @route   PUT /api/auth/change-password
// @access  Private
// ─────────────────────────────────────────────────────────────────────
const changePassword = async (req, res, next) => {
    try {
        const { currentPassword, newPassword } = req.body;

        if (!currentPassword || !newPassword) {
            return res.status(400).json({
                success: false,
                message: "Please provide current password and new password",
            });
        }

        if (newPassword.length < 6) {
            return res.status(400).json({
                success: false,
                message: "New password must be at least 6 characters long",
            });
        }

        if (currentPassword === newPassword) {
            return res.status(400).json({
                success: false,
                message: "New password must be different from current password",
            });
        }

        const user = await User.findById(req.user._id).select("+password");
        const isMatch = await user.comparePassword(currentPassword);

        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: "Current password is incorrect",
            });
        }

        user.password = newPassword;
        await user.save();

        sendTokenResponse(user, 200, res, "Password changed successfully. Please log in with your new password.");
    } catch (error) {
        next(error);
    }
};

// ─────────────────────────────────────────────────────────────────────
// @desc    Upload / update avatar
// @route   PUT /api/auth/avatar
// @access  Private
// ─────────────────────────────────────────────────────────────────────
const updateAvatar = async (req, res, next) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: "Please upload an image file",
            });
        }

        const user = await User.findById(req.user._id);

        // Delete old avatar if exists
        if (user.avatar?.fileId) {
            try {
                await deleteFromImageKit(user.avatar.fileId);
            } catch (err) {
                console.warn("Could not delete old avatar:", err.message);
            }
        }

        // Upload new avatar
        const uploaded = await uploadToImageKit(
            req.file.buffer,
            `avatar_${user._id}`,
            "/ebook-reader/avatars"
        );

        user.avatar = { url: uploaded.url, fileId: uploaded.fileId };
        await user.save();

        res.status(200).json({
            success: true,
            message: "Avatar updated successfully",
            avatar: user.avatar,
        });
    } catch (error) {
        next(error);
    }
};

// ─────────────────────────────────────────────────────────────────────
// @desc    Update reader settings (theme, font, etc.)
// @route   PATCH /api/auth/reader-settings
// @access  Private
// ─────────────────────────────────────────────────────────────────────
const updateReaderSettings = async (req, res, next) => {
    try {
        const { fontSize, fontFamily, lineSpacing, theme, readingMode } = req.body;

        const allowedThemes = ["light", "dark", "sepia"];
        const allowedFonts = ["serif", "sans-serif", "monospace", "dyslexic"];
        const allowedModes = ["scroll", "page"];

        if (theme && !allowedThemes.includes(theme)) {
            return res.status(400).json({
                success: false,
                message: `Theme must be one of: ${allowedThemes.join(", ")}`,
            });
        }

        if (fontFamily && !allowedFonts.includes(fontFamily)) {
            return res.status(400).json({
                success: false,
                message: `Font family must be one of: ${allowedFonts.join(", ")}`,
            });
        }

        if (readingMode && !allowedModes.includes(readingMode)) {
            return res.status(400).json({
                success: false,
                message: `Reading mode must be one of: ${allowedModes.join(", ")}`,
            });
        }

        const settings = {};
        if (fontSize !== undefined) settings["readerSettings.fontSize"] = fontSize;
        if (fontFamily) settings["readerSettings.fontFamily"] = fontFamily;
        if (lineSpacing !== undefined) settings["readerSettings.lineSpacing"] = lineSpacing;
        if (theme) settings["readerSettings.theme"] = theme;
        if (readingMode) settings["readerSettings.readingMode"] = readingMode;

        const updatedUser = await User.findByIdAndUpdate(
            req.user._id,
            { $set: settings },
            { new: true, runValidators: true }
        );

        res.status(200).json({
            success: true,
            message: "Reader settings updated successfully",
            readerSettings: updatedUser.readerSettings,
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    register,
    login,
    getMe,
    updateProfile,
    changePassword,
    updateAvatar,
    updateReaderSettings,
};