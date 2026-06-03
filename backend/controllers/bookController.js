const Book = require('../models/Book');
const BookHistory = require('../models/BookHistory');

// Add Book
const addBook = async (req, res) => {
    try {
        const { title, author, category, publishedYear } = req.body;

        const book = await Book.create({
            title,
            author,
            category,
            publishedYear,
            createdBy: req.user._id
        });

        await BookHistory.create({
            bookId: book._id,
            action: 'CREATE',
            userId: req.user._id
        });

        res.status(201).json({ message: 'Book added successfully', book });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Get All Books (User sees only their books, Admin sees all)
const getBooks = async (req, res) => {
    try {
        let books;

        if (req.user.role === 'admin') {
            books = await Book.find().populate('createdBy', 'name email');
        } else {
            books = await Book.find({ createdBy: req.user._id });
        }

        res.json(books);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Update Book
const updateBook = async (req, res) => {
    try {
        const bookId = req.params.id;
        const { title, author, category, publishedYear } = req.body;

        const book = await Book.findById(bookId);

        if (!book) {
            return res.status(404).json({ message: 'Book not found' });
        }

        // Check if user is admin or book owner
        if (req.user.role !== 'admin' && book.createdBy.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Not authorized to update this book' });
        }

        // Use explicit undefined check so fields with value 0 or '' are handled correctly
        book.title = title !== undefined ? title : book.title;
        book.author = author !== undefined ? author : book.author;
        book.category = category !== undefined ? category : book.category;
        book.publishedYear = publishedYear !== undefined ? publishedYear : book.publishedYear;

        await book.save();

        await BookHistory.create({
            bookId: book._id,
            action: 'UPDATE',
            userId: req.user._id
        });

        res.json({ message: 'Book updated successfully', book });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Delete Book
const deleteBook = async (req, res) => {
    try {
        const bookId = req.params.id;

        const book = await Book.findById(bookId);

        if (!book) {
            return res.status(404).json({ message: 'Book not found' });
        }

        // Check if user is admin or book owner
        if (req.user.role !== 'admin' && book.createdBy.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Not authorized to delete this book' });
        }

        await book.deleteOne();

        await BookHistory.create({
            bookId: bookId,
            action: 'DELETE',
            userId: req.user._id
        });

        res.json({ message: 'Book deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { addBook, getBooks, updateBook, deleteBook };
