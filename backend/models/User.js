const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const validator = require("validator");

const userSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, "Name is required"],
            trim: true,
            minlength: [2, "Name must be at least 2 characters"],
            maxlength: [50, "Name cannot exceed 50 characters"],
        },

        email: {
            type: String,
            required: [true, "Email is required"],
            unique: true,
            lowercase: true,
            trim: true,
            validate: [validator.isEmail, "Please provide a valid email address"],
        },

        password: {
            type: String,
            required: [true, "Password is required"],
            minlength: [6, "Password must be at least 6 characters"],
            select: false, // Never return password in queries
        },

        avatar: {
            url: { type: String, default: "" },
            fileId: { type: String, default: "" },
        },

        role: {
            type: String,
            enum: {
                values: ["user", "author", "admin"],
                message: "Role must be user, author, or admin",
            },
            default: "user",
        },

        preferredLanguage: {
            type: String,
            enum: {
                values: ["en", "hi"],
                message: "Language must be en (English) or hi (Hindi)",
            },
            default: "en",
        },

        // Reading preferences
        readerSettings: {
            fontSize: { type: Number, default: 16, min: 10, max: 32 },
            fontFamily: {
                type: String,
                enum: ["serif", "sans-serif", "monospace", "dyslexic"],
                default: "serif",
            },
            lineSpacing: { type: Number, default: 1.5 },
            theme: {
                type: String,
                enum: ["light", "dark", "sepia"],
                default: "light",
            },
            readingMode: {
                type: String,
                enum: ["scroll", "page"],
                default: "scroll",
            },
        },

        // Books in personal library (references)
        library: [
            {
                book: { type: mongoose.Schema.Types.ObjectId, ref: "Book" },
                addedAt: { type: Date, default: Date.now },
                isFavorite: { type: Boolean, default: false },
            },
        ],

        isEmailVerified: { type: Boolean, default: false },
        isActive: { type: Boolean, default: true },

        passwordResetToken: String,
        passwordResetExpires: Date,
    },
    {
        timestamps: true,
    }
);

// ─── Pre-save: Hash password ─────────────────────────────────────────
userSchema.pre("save", async function (next) {
    if (!this.isModified("password")) return next();
    this.password = await bcrypt.hash(this.password, 12);
    next();
});

// ─── Instance method: Compare password ───────────────────────────────
userSchema.methods.comparePassword = async function (candidatePassword) {
    return await bcrypt.compare(candidatePassword, this.password);
};

// ─── Instance method: Safe user object (no password) ─────────────────
userSchema.methods.toSafeObject = function () {
    const obj = this.toObject();
    delete obj.password;
    delete obj.passwordResetToken;
    delete obj.passwordResetExpires;
    return obj;
};

// ─── Index for search ────────────────────────────────────────────────
userSchema.index({ email: 1 });

module.exports = mongoose.model("User", userSchema);