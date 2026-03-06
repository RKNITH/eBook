const mongoose = require("mongoose");

const bookSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: [true, "Book title is required"],
            trim: true,
            maxlength: [200, "Title cannot exceed 200 characters"],
        },

        author: {
            type: String,
            required: [true, "Author name is required"],
            trim: true,
            maxlength: [100, "Author name cannot exceed 100 characters"],
        },

        description: {
            type: String,
            trim: true,
            maxlength: [2000, "Description cannot exceed 2000 characters"],
            default: "",
        },

        coverImage: {
            url: { type: String, default: "" },
            fileId: { type: String, default: "" },
        },

        file: {
            url: { type: String, required: [true, "Book file URL is required"] },
            fileId: { type: String, required: [true, "Book file ID is required"] },
            format: {
                type: String,
                required: [true, "File format is required"],
                enum: {
                    values: ["pdf", "epub", "txt", "html", "md"],
                    message: "Format must be pdf, epub, txt, html, or md",
                },
            },
            sizeInBytes: { type: Number, default: 0 },
        },

        language: {
            type: String,
            enum: {
                values: ["en", "hi", "both"],
                message: "Language must be en, hi, or both",
            },
            default: "en",
        },

        category: {
            type: String,
            required: [true, "Category is required"],
            enum: {
                values: [
                    "Mathematics",
                    "Physics",
                    "Chemistry",
                    "Literature",
                    "Philosophy",
                    "Programming",
                    "History",
                    "Competitive Exams",
                    "Biology",
                    "Economics",
                    "Other",
                ],
                message: "Invalid category",
            },
        },

        tags: [
            {
                type: String,
                trim: true,
                maxlength: 30,
            },
        ],

        hasLatex: {
            type: Boolean,
            default: false,
        },

        totalPages: {
            type: Number,
            default: 0,
            min: 0,
        },

        isbn: {
            type: String,
            trim: true,
            default: "",
        },

        publishedYear: {
            type: Number,
            min: 1000,
            max: new Date().getFullYear(),
        },

        uploadedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: [true, "Uploader reference is required"],
        },

        isPublished: {
            type: Boolean,
            default: true,
        },

        isApproved: {
            type: Boolean,
            default: false, // Admin must approve before public visibility
        },

        // Analytics
        stats: {
            totalReads: { type: Number, default: 0 },
            totalDownloads: { type: Number, default: 0 },
            averageReadingTime: { type: Number, default: 0 }, // in minutes
            totalFavorites: { type: Number, default: 0 },
        },

        // Table of contents (optional, for EPUBs / structured books)
        tableOfContents: [
            {
                title: String,
                page: Number,
                level: { type: Number, default: 1 }, // 1=chapter, 2=section, 3=subsection
            },
        ],
    },
    {
        timestamps: true,
    }
);

// ─── Text Index for full-text search ────────────────────────────────
bookSchema.index({
    title: "text",
    author: "text",
    description: "text",
    tags: "text",
});

// ─── Regular indexes ─────────────────────────────────────────────────
bookSchema.index({ category: 1 });
bookSchema.index({ language: 1 });
bookSchema.index({ isApproved: 1, isPublished: 1 });
bookSchema.index({ uploadedBy: 1 });
bookSchema.index({ "stats.totalReads": -1 });

module.exports = mongoose.model("Book", bookSchema);