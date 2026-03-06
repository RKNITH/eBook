const mongoose = require("mongoose");

const progressSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: [true, "User reference is required"],
        },

        book: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Book",
            required: [true, "Book reference is required"],
        },

        currentPage: {
            type: Number,
            default: 1,
            min: [1, "Page must be at least 1"],
        },

        totalPages: {
            type: Number,
            default: 0,
        },

        percentage: {
            type: Number,
            default: 0,
            min: 0,
            max: 100,
        },

        // For EPUB: CFI of last read position
        lastCfi: {
            type: String,
            default: "",
        },

        // Reading time tracking
        totalReadingTime: {
            type: Number, // in seconds
            default: 0,
        },

        // Reading sessions for analytics
        sessions: [
            {
                startedAt: { type: Date, default: Date.now },
                endedAt: Date,
                duration: Number, // in seconds
                pagesRead: Number,
            },
        ],

        isCompleted: {
            type: Boolean,
            default: false,
        },

        completedAt: {
            type: Date,
        },

        lastReadAt: {
            type: Date,
            default: Date.now,
        },
    },
    {
        timestamps: true,
    }
);

// ─── Pre-save: Calculate percentage ──────────────────────────────────
progressSchema.pre("save", function (next) {
    if (this.totalPages > 0) {
        this.percentage = Math.min(
            100,
            Math.round((this.currentPage / this.totalPages) * 100)
        );
    }
    if (this.percentage >= 100 && !this.isCompleted) {
        this.isCompleted = true;
        this.completedAt = new Date();
    }
    next();
});

// ─── Compound unique index: one progress doc per user per book ────────
progressSchema.index({ user: 1, book: 1 }, { unique: true });
progressSchema.index({ user: 1, lastReadAt: -1 });

module.exports = mongoose.model("Progress", progressSchema);