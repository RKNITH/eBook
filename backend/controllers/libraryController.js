const User = require("../models/User");
const Book = require("../models/Book");
const Progress = require("../models/Progress");

// ─────────────────────────────────────────────────────────────────────
// @desc    Get user's library
// @route   GET /api/library
// @access  Private
// ─────────────────────────────────────────────────────────────────────
const getLibrary = async (req, res, next) => {
    try {
        const user = await User.findById(req.user._id)
            .populate({
                path: "library.book",
                select: "title author coverImage category language stats file.format",
                match: { isApproved: true, isPublished: true },
            })
            .select("library");

        // Filter out null books (unpublished/deleted)
        const library = user.library.filter((item) => item.book !== null);

        // Attach progress to each book
        const bookIds = library.map((item) => item.book._id);
        const progressRecords = await Progress.find({
            user: req.user._id,
            book: { $in: bookIds },
        }).select("book currentPage totalPages percentage isCompleted lastReadAt");

        const progressMap = {};
        progressRecords.forEach((p) => {
            progressMap[p.book.toString()] = p;
        });

        const enrichedLibrary = library.map((item) => ({
            book: item.book,
            addedAt: item.addedAt,
            isFavorite: item.isFavorite,
            progress: progressMap[item.book._id.toString()] || null,
        }));

        res.status(200).json({
            success: true,
            message: "Library retrieved successfully",
            count: enrichedLibrary.length,
            library: enrichedLibrary,
        });
    } catch (error) {
        next(error);
    }
};

// ─────────────────────────────────────────────────────────────────────
// @desc    Add a book to user's library
// @route   POST /api/library/:bookId
// @access  Private
// ─────────────────────────────────────────────────────────────────────
const addToLibrary = async (req, res, next) => {
    try {
        const { bookId } = req.params;

        // Verify book exists and is published
        const book = await Book.findOne({
            _id: bookId,
            isApproved: true,
            isPublished: true,
        });

        if (!book) {
            return res.status(404).json({
                success: false,
                message: "Book not found or not available",
            });
        }

        const user = await User.findById(req.user._id);

        // Check if already in library
        const alreadyAdded = user.library.some(
            (item) => item.book.toString() === bookId
        );

        if (alreadyAdded) {
            return res.status(409).json({
                success: false,
                message: "Book is already in your library",
            });
        }

        user.library.push({ book: bookId });
        await user.save();

        res.status(200).json({
            success: true,
            message: `"${book.title}" added to your library`,
        });
    } catch (error) {
        next(error);
    }
};

// ─────────────────────────────────────────────────────────────────────
// @desc    Remove a book from user's library
// @route   DELETE /api/library/:bookId
// @access  Private
// ─────────────────────────────────────────────────────────────────────
const removeFromLibrary = async (req, res, next) => {
    try {
        const { bookId } = req.params;

        const user = await User.findById(req.user._id);
        const initialLength = user.library.length;

        user.library = user.library.filter(
            (item) => item.book.toString() !== bookId
        );

        if (user.library.length === initialLength) {
            return res.status(404).json({
                success: false,
                message: "Book not found in your library",
            });
        }

        await user.save();

        res.status(200).json({
            success: true,
            message: "Book removed from your library",
        });
    } catch (error) {
        next(error);
    }
};

// ─────────────────────────────────────────────────────────────────────
// @desc    Toggle favorite status of a book
// @route   PATCH /api/library/:bookId/favorite
// @access  Private
// ─────────────────────────────────────────────────────────────────────
const toggleFavorite = async (req, res, next) => {
    try {
        const { bookId } = req.params;

        const user = await User.findById(req.user._id);
        const libraryItem = user.library.find(
            (item) => item.book.toString() === bookId
        );

        if (!libraryItem) {
            return res.status(404).json({
                success: false,
                message: "Book not found in your library. Add it first.",
            });
        }

        libraryItem.isFavorite = !libraryItem.isFavorite;
        await user.save();

        res.status(200).json({
            success: true,
            message: libraryItem.isFavorite
                ? "Book marked as favorite"
                : "Book removed from favorites",
            isFavorite: libraryItem.isFavorite,
        });
    } catch (error) {
        next(error);
    }
};

// ─────────────────────────────────────────────────────────────────────
// @desc    Get favorite books
// @route   GET /api/library/favorites
// @access  Private
// ─────────────────────────────────────────────────────────────────────
const getFavorites = async (req, res, next) => {
    try {
        const user = await User.findById(req.user._id).populate({
            path: "library.book",
            select: "title author coverImage category language",
            match: { isApproved: true, isPublished: true },
        });

        const favorites = user.library
            .filter((item) => item.isFavorite && item.book !== null)
            .map((item) => ({
                book: item.book,
                addedAt: item.addedAt,
            }));

        res.status(200).json({
            success: true,
            message: "Favorites retrieved successfully",
            count: favorites.length,
            favorites,
        });
    } catch (error) {
        next(error);
    }
};

// ─────────────────────────────────────────────────────────────────────
// @desc    Get recently read books
// @route   GET /api/library/recent
// @access  Private
// ─────────────────────────────────────────────────────────────────────
const getRecentlyRead = async (req, res, next) => {
    try {
        const { limit = 10 } = req.query;

        const recentProgress = await Progress.find({ user: req.user._id })
            .sort({ lastReadAt: -1 })
            .limit(Math.min(20, parseInt(limit)))
            .populate({
                path: "book",
                select: "title author coverImage category language",
                match: { isApproved: true, isPublished: true },
            });

        const recentBooks = recentProgress
            .filter((p) => p.book !== null)
            .map((p) => ({
                book: p.book,
                currentPage: p.currentPage,
                percentage: p.percentage,
                lastReadAt: p.lastReadAt,
                isCompleted: p.isCompleted,
            }));

        res.status(200).json({
            success: true,
            message: "Recently read books retrieved successfully",
            count: recentBooks.length,
            recentBooks,
        });
    } catch (error) {
        next(error);
    }
};

// ─────────────────────────────────────────────────────────────────────
// @desc    Update reading progress
// @route   PUT /api/library/:bookId/progress
// @access  Private
// ─────────────────────────────────────────────────────────────────────
const updateProgress = async (req, res, next) => {
    try {
        const { bookId } = req.params;
        const { currentPage, totalPages, lastCfi, sessionDuration } = req.body;

        if (currentPage === undefined) {
            return res.status(400).json({
                success: false,
                message: "currentPage is required",
            });
        }

        if (currentPage < 1) {
            return res.status(400).json({
                success: false,
                message: "currentPage must be at least 1",
            });
        }

        // Verify book exists
        const book = await Book.findById(bookId).select("totalPages");
        if (!book) {
            return res.status(404).json({
                success: false,
                message: "Book not found",
            });
        }

        const resolvedTotalPages = totalPages || book.totalPages;

        // Build session entry if duration provided
        const sessionEntry = sessionDuration
            ? {
                startedAt: new Date(Date.now() - sessionDuration * 1000),
                endedAt: new Date(),
                duration: sessionDuration,
                pagesRead: Math.max(0, currentPage - 1),
            }
            : null;

        const updateData = {
            currentPage,
            totalPages: resolvedTotalPages,
            lastReadAt: new Date(),
        };

        if (lastCfi) updateData.lastCfi = lastCfi;

        const progress = await Progress.findOneAndUpdate(
            { user: req.user._id, book: bookId },
            {
                $set: updateData,
                $inc: {
                    totalReadingTime: sessionDuration || 0,
                },
                ...(sessionEntry && { $push: { sessions: sessionEntry } }),
            },
            { new: true, upsert: true, runValidators: true }
        );

        res.status(200).json({
            success: true,
            message: "Reading progress saved",
            progress: {
                currentPage: progress.currentPage,
                totalPages: progress.totalPages,
                percentage: progress.percentage,
                isCompleted: progress.isCompleted,
                totalReadingTime: progress.totalReadingTime,
                lastReadAt: progress.lastReadAt,
            },
        });
    } catch (error) {
        next(error);
    }
};

// ─────────────────────────────────────────────────────────────────────
// @desc    Get reading progress for a specific book
// @route   GET /api/library/:bookId/progress
// @access  Private
// ─────────────────────────────────────────────────────────────────────
const getProgress = async (req, res, next) => {
    try {
        const { bookId } = req.params;

        const progress = await Progress.findOne({
            user: req.user._id,
            book: bookId,
        }).select("-sessions");

        if (!progress) {
            return res.status(200).json({
                success: true,
                message: "No reading progress found for this book",
                progress: null,
            });
        }

        res.status(200).json({
            success: true,
            message: "Reading progress retrieved successfully",
            progress,
        });
    } catch (error) {
        next(error);
    }
};

// ─────────────────────────────────────────────────────────────────────
// @desc    Get reading statistics for the user
// @route   GET /api/library/stats
// @access  Private
// ─────────────────────────────────────────────────────────────────────
const getReadingStats = async (req, res, next) => {
    try {
        const stats = await Progress.aggregate([
            { $match: { user: req.user._id } },
            {
                $group: {
                    _id: null,
                    totalBooks: { $sum: 1 },
                    completedBooks: { $sum: { $cond: ["$isCompleted", 1, 0] } },
                    totalReadingTime: { $sum: "$totalReadingTime" }, // seconds
                    avgPercentage: { $avg: "$percentage" },
                },
            },
        ]);

        const result = stats[0] || {
            totalBooks: 0,
            completedBooks: 0,
            totalReadingTime: 0,
            avgPercentage: 0,
        };

        res.status(200).json({
            success: true,
            message: "Reading statistics retrieved successfully",
            stats: {
                totalBooks: result.totalBooks,
                completedBooks: result.completedBooks,
                inProgressBooks: result.totalBooks - result.completedBooks,
                totalReadingTimeSeconds: result.totalReadingTime,
                totalReadingTimeHours: +(result.totalReadingTime / 3600).toFixed(1),
                averageCompletionPercentage: +result.avgPercentage.toFixed(1),
            },
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getLibrary,
    addToLibrary,
    removeFromLibrary,
    toggleFavorite,
    getFavorites,
    getRecentlyRead,
    updateProgress,
    getProgress,
    getReadingStats,
};