const Book = require("../models/Book");
const Progress = require("../models/Progress");
const { uploadToImageKit, deleteFromImageKit } = require("../config/imagekit");

// ─────────────────────────────────────────────────────────────────────
// @desc    Upload / create a new book
// @route   POST /api/books
// @access  Private (admin, author)
// ─────────────────────────────────────────────────────────────────────
const createBook = async (req, res, next) => {
    try {
        const {
            title,
            author,
            description,
            language,
            category,
            tags,
            hasLatex,
            isbn,
            publishedYear,
            totalPages,
        } = req.body;

        // Validate required fields
        if (!title || !author || !category) {
            return res.status(400).json({
                success: false,
                message: "Title, author, and category are required",
            });
        }

        if (!req.files?.bookFile || req.files.bookFile.length === 0) {
            return res.status(400).json({
                success: false,
                message: "Book file is required",
            });
        }

        const bookFile = req.files.bookFile[0];
        const allowedFormats = ["application/pdf", "application/epub+zip", "text/plain", "text/html", "text/markdown"];
        if (!allowedFormats.includes(bookFile.mimetype)) {
            return res.status(415).json({
                success: false,
                message: "Unsupported file type. Allowed: PDF, EPUB, TXT, HTML, Markdown",
            });
        }

        // Determine format from mimetype
        const formatMap = {
            "application/pdf": "pdf",
            "application/epub+zip": "epub",
            "text/plain": "txt",
            "text/html": "html",
            "text/markdown": "md",
        };

        // Upload book file to ImageKit
        const uploadedFile = await uploadToImageKit(
            bookFile.buffer,
            `book_${Date.now()}_${bookFile.originalname}`,
            "/ebook-reader/books"
        );

        // Upload cover image if provided
        let coverImage = { url: "", fileId: "" };
        if (req.files?.coverImage && req.files.coverImage.length > 0) {
            const cover = req.files.coverImage[0];
            const uploadedCover = await uploadToImageKit(
                cover.buffer,
                `cover_${Date.now()}`,
                "/ebook-reader/covers"
            );
            coverImage = { url: uploadedCover.url, fileId: uploadedCover.fileId };
        }

        // Parse tags if sent as comma-separated string
        let parsedTags = [];
        if (tags) {
            parsedTags = typeof tags === "string"
                ? tags.split(",").map((t) => t.trim()).filter(Boolean)
                : tags;
        }

        const book = await Book.create({
            title: title.trim(),
            author: author.trim(),
            description: description?.trim() || "",
            language: language || "en",
            category,
            tags: parsedTags,
            hasLatex: hasLatex === "true" || hasLatex === true,
            isbn: isbn?.trim() || "",
            publishedYear: publishedYear ? parseInt(publishedYear) : undefined,
            totalPages: totalPages ? parseInt(totalPages) : 0,
            coverImage,
            file: {
                url: uploadedFile.url,
                fileId: uploadedFile.fileId,
                format: formatMap[bookFile.mimetype],
                sizeInBytes: bookFile.size,
            },
            uploadedBy: req.user._id,
            // Auto-approve if admin, otherwise needs review
            isApproved: req.user.role === "admin",
        });

        res.status(201).json({
            success: true,
            message: req.user.role === "admin"
                ? "Book uploaded and published successfully"
                : "Book uploaded successfully. Pending admin approval.",
            book,
        });
    } catch (error) {
        next(error);
    }
};

// ─────────────────────────────────────────────────────────────────────
// @desc    Get all approved books (with filtering, search, pagination)
// @route   GET /api/books
// @access  Public
// ─────────────────────────────────────────────────────────────────────
const getAllBooks = async (req, res, next) => {
    try {
        const {
            page = 1,
            limit = 12,
            search,
            category,
            language,
            hasLatex,
            sortBy = "createdAt",
            order = "desc",
        } = req.query;

        const pageNum = Math.max(1, parseInt(page));
        const limitNum = Math.min(50, Math.max(1, parseInt(limit)));
        const skip = (pageNum - 1) * limitNum;

        // Base filter: only show approved & published books
        const filter = { isApproved: true, isPublished: true };

        // Full-text search
        if (search && search.trim()) {
            filter.$text = { $search: search.trim() };
        }

        if (category) filter.category = category;
        if (language) filter.language = language;
        if (hasLatex !== undefined) filter.hasLatex = hasLatex === "true";

        // Build sort
        const allowedSortFields = ["createdAt", "title", "author", "stats.totalReads", "publishedYear"];
        const sortField = allowedSortFields.includes(sortBy) ? sortBy : "createdAt";
        const sortOrder = order === "asc" ? 1 : -1;

        const sortObj = search
            ? { score: { $meta: "textScore" }, [sortField]: sortOrder }
            : { [sortField]: sortOrder };

        const [books, total] = await Promise.all([
            Book.find(filter)
                .sort(sortObj)
                .skip(skip)
                .limit(limitNum)
                .select("-file.fileId -tableOfContents")
                .populate("uploadedBy", "name"),
            Book.countDocuments(filter),
        ]);

        res.status(200).json({
            success: true,
            message: "Books retrieved successfully",
            total,
            page: pageNum,
            totalPages: Math.ceil(total / limitNum),
            count: books.length,
            books,
        });
    } catch (error) {
        next(error);
    }
};

// ─────────────────────────────────────────────────────────────────────
// @desc    Get single book by ID
// @route   GET /api/books/:id
// @access  Public
// ─────────────────────────────────────────────────────────────────────
const getBookById = async (req, res, next) => {
    try {
        const book = await Book.findOne({
            _id: req.params.id,
            isApproved: true,
            isPublished: true,
        }).populate("uploadedBy", "name avatar");

        if (!book) {
            return res.status(404).json({
                success: false,
                message: "Book not found or not yet published",
            });
        }

        // Increment read count
        await Book.findByIdAndUpdate(req.params.id, {
            $inc: { "stats.totalReads": 1 },
        });

        res.status(200).json({
            success: true,
            message: "Book retrieved successfully",
            book,
        });
    } catch (error) {
        next(error);
    }
};

// ─────────────────────────────────────────────────────────────────────
// @desc    Update book details
// @route   PUT /api/books/:id
// @access  Private (admin or book owner)
// ─────────────────────────────────────────────────────────────────────
const updateBook = async (req, res, next) => {
    try {
        const book = await Book.findById(req.params.id);

        if (!book) {
            return res.status(404).json({
                success: false,
                message: "Book not found",
            });
        }

        // Only admin or the uploader can update
        if (
            req.user.role !== "admin" &&
            book.uploadedBy.toString() !== req.user._id.toString()
        ) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to update this book",
            });
        }

        const allowedUpdates = [
            "title", "author", "description", "language",
            "category", "tags", "hasLatex", "isbn",
            "publishedYear", "totalPages", "isPublished",
        ];

        const updates = {};
        allowedUpdates.forEach((field) => {
            if (req.body[field] !== undefined) updates[field] = req.body[field];
        });

        // Handle cover image update
        if (req.file) {
            if (book.coverImage?.fileId) {
                try { await deleteFromImageKit(book.coverImage.fileId); } catch { }
            }
            const uploaded = await uploadToImageKit(
                req.file.buffer,
                `cover_${Date.now()}`,
                "/ebook-reader/covers"
            );
            updates.coverImage = { url: uploaded.url, fileId: uploaded.fileId };
        }

        const updatedBook = await Book.findByIdAndUpdate(
            req.params.id,
            { $set: updates },
            { new: true, runValidators: true }
        );

        res.status(200).json({
            success: true,
            message: "Book updated successfully",
            book: updatedBook,
        });
    } catch (error) {
        next(error);
    }
};

// ─────────────────────────────────────────────────────────────────────
// @desc    Delete a book
// @route   DELETE /api/books/:id
// @access  Private (admin only)
// ─────────────────────────────────────────────────────────────────────
const deleteBook = async (req, res, next) => {
    try {
        const book = await Book.findById(req.params.id);

        if (!book) {
            return res.status(404).json({
                success: false,
                message: "Book not found",
            });
        }

        // Delete files from ImageKit
        const deleteJobs = [];
        if (book.file?.fileId) deleteJobs.push(deleteFromImageKit(book.file.fileId));
        if (book.coverImage?.fileId) deleteJobs.push(deleteFromImageKit(book.coverImage.fileId));

        await Promise.allSettled(deleteJobs); // Don't fail if cleanup fails

        await book.deleteOne();

        // Also clean up progress records for this book
        await Progress.deleteMany({ book: req.params.id });

        res.status(200).json({
            success: true,
            message: "Book deleted successfully",
        });
    } catch (error) {
        next(error);
    }
};

// ─────────────────────────────────────────────────────────────────────
// @desc    Approve a book (admin)
// @route   PATCH /api/books/:id/approve
// @access  Private (admin)
// ─────────────────────────────────────────────────────────────────────
const approveBook = async (req, res, next) => {
    try {
        const book = await Book.findByIdAndUpdate(
            req.params.id,
            { $set: { isApproved: true } },
            { new: true }
        );

        if (!book) {
            return res.status(404).json({
                success: false,
                message: "Book not found",
            });
        }

        res.status(200).json({
            success: true,
            message: "Book approved and is now publicly visible",
            book,
        });
    } catch (error) {
        next(error);
    }
};

// ─────────────────────────────────────────────────────────────────────
// @desc    Get books pending admin approval
// @route   GET /api/books/pending
// @access  Private (admin)
// ─────────────────────────────────────────────────────────────────────
const getPendingBooks = async (req, res, next) => {
    try {
        const books = await Book.find({ isApproved: false })
            .populate("uploadedBy", "name email")
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            message: "Pending books retrieved successfully",
            count: books.length,
            books,
        });
    } catch (error) {
        next(error);
    }
};

// ─────────────────────────────────────────────────────────────────────
// @desc    Get popular / trending books
// @route   GET /api/books/popular
// @access  Public
// ─────────────────────────────────────────────────────────────────────
const getPopularBooks = async (req, res, next) => {
    try {
        const { limit = 10 } = req.query;
        const books = await Book.find({ isApproved: true, isPublished: true })
            .sort({ "stats.totalReads": -1 })
            .limit(Math.min(50, parseInt(limit)))
            .select("title author coverImage category language stats");

        res.status(200).json({
            success: true,
            message: "Popular books retrieved successfully",
            count: books.length,
            books,
        });
    } catch (error) {
        next(error);
    }
};

// ─────────────────────────────────────────────────────────────────────
// @desc    Get books by category
// @route   GET /api/books/category/:category
// @access  Public
// ─────────────────────────────────────────────────────────────────────
const getBooksByCategory = async (req, res, next) => {
    try {
        const { category } = req.params;
        const { page = 1, limit = 12 } = req.query;

        const pageNum = Math.max(1, parseInt(page));
        const limitNum = Math.min(50, parseInt(limit));
        const skip = (pageNum - 1) * limitNum;

        const [books, total] = await Promise.all([
            Book.find({ category, isApproved: true, isPublished: true })
                .sort({ "stats.totalReads": -1 })
                .skip(skip)
                .limit(limitNum)
                .select("-file.fileId"),
            Book.countDocuments({ category, isApproved: true, isPublished: true }),
        ]);

        res.status(200).json({
            success: true,
            message: `Books in category '${category}' retrieved successfully`,
            total,
            page: pageNum,
            totalPages: Math.ceil(total / limitNum),
            books,
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    createBook,
    getAllBooks,
    getBookById,
    updateBook,
    deleteBook,
    approveBook,
    getPendingBooks,
    getPopularBooks,
    getBooksByCategory,
};