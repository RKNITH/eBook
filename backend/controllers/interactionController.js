const Annotation = require("../models/Annotation");
const Book = require("../models/Book");

// ─── Helper: Verify book access ──────────────────────────────────────
const verifyBook = async (bookId) => {
    const book = await Book.findOne({
        _id: bookId,
        isApproved: true,
        isPublished: true,
    });
    return book;
};

// ─────────────────────────────────────────────────────────────────────
// @desc    Create a highlight
// @route   POST /api/interactions/:bookId/highlights
// @access  Private
// ─────────────────────────────────────────────────────────────────────
const createHighlight = async (req, res, next) => {
    try {
        const { bookId } = req.params;
        const { selectedText, page, position, cfi, color } = req.body;

        if (!selectedText || !selectedText.trim()) {
            return res.status(400).json({
                success: false,
                message: "selectedText is required for a highlight",
            });
        }

        if (!page) {
            return res.status(400).json({
                success: false,
                message: "page number is required",
            });
        }

        const book = await verifyBook(bookId);
        if (!book) {
            return res.status(404).json({
                success: false,
                message: "Book not found or not available",
            });
        }

        const highlight = await Annotation.create({
            user: req.user._id,
            book: bookId,
            type: "highlight",
            selectedText: selectedText.trim(),
            page,
            position: position || { start: 0, end: 0 },
            cfi: cfi || "",
            color: color || "yellow",
        });

        res.status(201).json({
            success: true,
            message: "Highlight saved successfully",
            highlight,
        });
    } catch (error) {
        next(error);
    }
};

// ─────────────────────────────────────────────────────────────────────
// @desc    Create a note (with optional highlight)
// @route   POST /api/interactions/:bookId/notes
// @access  Private
// ─────────────────────────────────────────────────────────────────────
const createNote = async (req, res, next) => {
    try {
        const { bookId } = req.params;
        const { note, selectedText, page, position, cfi, color } = req.body;

        if (!note || !note.trim()) {
            return res.status(400).json({
                success: false,
                message: "Note content is required",
            });
        }

        if (!page) {
            return res.status(400).json({
                success: false,
                message: "page number is required",
            });
        }

        const book = await verifyBook(bookId);
        if (!book) {
            return res.status(404).json({
                success: false,
                message: "Book not found or not available",
            });
        }

        const noteDoc = await Annotation.create({
            user: req.user._id,
            book: bookId,
            type: "note",
            note: note.trim(),
            selectedText: selectedText?.trim() || "",
            page,
            position: position || { start: 0, end: 0 },
            cfi: cfi || "",
            color: color || "yellow",
        });

        res.status(201).json({
            success: true,
            message: "Note saved successfully",
            note: noteDoc,
        });
    } catch (error) {
        next(error);
    }
};

// ─────────────────────────────────────────────────────────────────────
// @desc    Create a bookmark
// @route   POST /api/interactions/:bookId/bookmarks
// @access  Private
// ─────────────────────────────────────────────────────────────────────
const createBookmark = async (req, res, next) => {
    try {
        const { bookId } = req.params;
        const { page, label, cfi } = req.body;

        if (!page) {
            return res.status(400).json({
                success: false,
                message: "page number is required for bookmark",
            });
        }

        const book = await verifyBook(bookId);
        if (!book) {
            return res.status(404).json({
                success: false,
                message: "Book not found or not available",
            });
        }

        // Prevent duplicate bookmarks on the same page
        const existing = await Annotation.findOne({
            user: req.user._id,
            book: bookId,
            type: "bookmark",
            page,
        });

        if (existing) {
            return res.status(409).json({
                success: false,
                message: "Page is already bookmarked",
            });
        }

        const bookmark = await Annotation.create({
            user: req.user._id,
            book: bookId,
            type: "bookmark",
            page,
            label: label?.trim() || `Page ${page}`,
            cfi: cfi || "",
        });

        res.status(201).json({
            success: true,
            message: "Bookmark added successfully",
            bookmark,
        });
    } catch (error) {
        next(error);
    }
};

// ─────────────────────────────────────────────────────────────────────
// @desc    Get all annotations for a book (highlights + notes + bookmarks)
// @route   GET /api/interactions/:bookId/all
// @access  Private
// ─────────────────────────────────────────────────────────────────────
const getAllAnnotations = async (req, res, next) => {
    try {
        const { bookId } = req.params;
        const { type } = req.query; // Optional filter by type

        const filter = { user: req.user._id, book: bookId };
        if (type && ["highlight", "note", "bookmark"].includes(type)) {
            filter.type = type;
        }

        const annotations = await Annotation.find(filter).sort({ page: 1, createdAt: 1 });

        // Group by type
        const highlights = annotations.filter((a) => a.type === "highlight");
        const notes = annotations.filter((a) => a.type === "note");
        const bookmarks = annotations.filter((a) => a.type === "bookmark");

        res.status(200).json({
            success: true,
            message: "Annotations retrieved successfully",
            total: annotations.length,
            highlights,
            notes,
            bookmarks,
        });
    } catch (error) {
        next(error);
    }
};

// ─────────────────────────────────────────────────────────────────────
// @desc    Get annotations for a specific page
// @route   GET /api/interactions/:bookId/page/:page
// @access  Private
// ─────────────────────────────────────────────────────────────────────
const getPageAnnotations = async (req, res, next) => {
    try {
        const { bookId, page } = req.params;
        const pageNum = parseInt(page);

        if (isNaN(pageNum) || pageNum < 1) {
            return res.status(400).json({
                success: false,
                message: "Invalid page number",
            });
        }

        const annotations = await Annotation.find({
            user: req.user._id,
            book: bookId,
            page: pageNum,
        }).sort({ createdAt: 1 });

        res.status(200).json({
            success: true,
            message: `Annotations for page ${pageNum} retrieved`,
            count: annotations.length,
            annotations,
        });
    } catch (error) {
        next(error);
    }
};

// ─────────────────────────────────────────────────────────────────────
// @desc    Update a note or highlight
// @route   PUT /api/interactions/:annotationId
// @access  Private
// ─────────────────────────────────────────────────────────────────────
const updateAnnotation = async (req, res, next) => {
    try {
        const { annotationId } = req.params;
        const { note, color, label } = req.body;

        const annotation = await Annotation.findOne({
            _id: annotationId,
            user: req.user._id,
        });

        if (!annotation) {
            return res.status(404).json({
                success: false,
                message: "Annotation not found or you don't have permission",
            });
        }

        const updates = {};
        if (note !== undefined) updates.note = note.trim();
        if (color !== undefined) updates.color = color;
        if (label !== undefined) updates.label = label.trim();

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                success: false,
                message: "No valid fields provided to update",
            });
        }

        const updated = await Annotation.findByIdAndUpdate(
            annotationId,
            { $set: updates },
            { new: true, runValidators: true }
        );

        res.status(200).json({
            success: true,
            message: "Annotation updated successfully",
            annotation: updated,
        });
    } catch (error) {
        next(error);
    }
};

// ─────────────────────────────────────────────────────────────────────
// @desc    Delete an annotation (highlight / note / bookmark)
// @route   DELETE /api/interactions/:annotationId
// @access  Private
// ─────────────────────────────────────────────────────────────────────
const deleteAnnotation = async (req, res, next) => {
    try {
        const { annotationId } = req.params;

        const annotation = await Annotation.findOneAndDelete({
            _id: annotationId,
            user: req.user._id,
        });

        if (!annotation) {
            return res.status(404).json({
                success: false,
                message: "Annotation not found or you don't have permission to delete it",
            });
        }

        res.status(200).json({
            success: true,
            message: `${annotation.type.charAt(0).toUpperCase() + annotation.type.slice(1)} deleted successfully`,
        });
    } catch (error) {
        next(error);
    }
};

// ─────────────────────────────────────────────────────────────────────
// @desc    Delete bookmark by page number
// @route   DELETE /api/interactions/:bookId/bookmarks/page/:page
// @access  Private
// ─────────────────────────────────────────────────────────────────────
const deleteBookmarkByPage = async (req, res, next) => {
    try {
        const { bookId, page } = req.params;

        const deleted = await Annotation.findOneAndDelete({
            user: req.user._id,
            book: bookId,
            type: "bookmark",
            page: parseInt(page),
        });

        if (!deleted) {
            return res.status(404).json({
                success: false,
                message: "Bookmark not found on this page",
            });
        }

        res.status(200).json({
            success: true,
            message: "Bookmark removed successfully",
        });
    } catch (error) {
        next(error);
    }
};

// ─────────────────────────────────────────────────────────────────────
// @desc    Get all annotations across all books for the user
// @route   GET /api/interactions/all
// @access  Private
// ─────────────────────────────────────────────────────────────────────
const getUserAllAnnotations = async (req, res, next) => {
    try {
        const { type, page = 1, limit = 20 } = req.query;

        const filter = { user: req.user._id };
        if (type && ["highlight", "note", "bookmark"].includes(type)) {
            filter.type = type;
        }

        const pageNum = Math.max(1, parseInt(page));
        const limitNum = Math.min(50, parseInt(limit));
        const skip = (pageNum - 1) * limitNum;

        const [annotations, total] = await Promise.all([
            Annotation.find(filter)
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limitNum)
                .populate("book", "title author coverImage"),
            Annotation.countDocuments(filter),
        ]);

        res.status(200).json({
            success: true,
            message: "All annotations retrieved successfully",
            total,
            page: pageNum,
            totalPages: Math.ceil(total / limitNum),
            count: annotations.length,
            annotations,
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    createHighlight,
    createNote,
    createBookmark,
    getAllAnnotations,
    getPageAnnotations,
    updateAnnotation,
    deleteAnnotation,
    deleteBookmarkByPage,
    getUserAllAnnotations,
};