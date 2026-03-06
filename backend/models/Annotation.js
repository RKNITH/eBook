const mongoose = require("mongoose");

const annotationSchema = new mongoose.Schema(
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

        type: {
            type: String,
            required: [true, "Annotation type is required"],
            enum: {
                values: ["highlight", "note", "bookmark"],
                message: "Type must be highlight, note, or bookmark",
            },
        },

        // For highlights and notes
        selectedText: {
            type: String,
            trim: true,
            maxlength: [5000, "Selected text cannot exceed 5000 characters"],
            default: "",
        },

        note: {
            type: String,
            trim: true,
            maxlength: [2000, "Note cannot exceed 2000 characters"],
            default: "",
        },

        // Position tracking
        page: {
            type: Number,
            required: [true, "Page number is required"],
            min: [1, "Page number must be at least 1"],
        },

        // For PDF: character position range
        position: {
            start: { type: Number, default: 0 },
            end: { type: Number, default: 0 },
        },

        // For EPUB: CFI (Canonical Fragment Identifier)
        cfi: {
            type: String,
            trim: true,
            default: "",
        },

        // Highlight color
        color: {
            type: String,
            enum: {
                values: ["yellow", "green", "blue", "pink", "orange"],
                message: "Color must be yellow, green, blue, pink, or orange",
            },
            default: "yellow",
        },

        // Bookmark label
        label: {
            type: String,
            trim: true,
            maxlength: [100, "Bookmark label cannot exceed 100 characters"],
            default: "",
        },
    },
    {
        timestamps: true,
    }
);

// ─── Indexes ─────────────────────────────────────────────────────────
annotationSchema.index({ user: 1, book: 1 });
annotationSchema.index({ user: 1, book: 1, type: 1 });
annotationSchema.index({ user: 1, book: 1, page: 1 });

module.exports = mongoose.model("Annotation", annotationSchema);