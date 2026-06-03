const User = require('../models/User');
const Book = require('../models/Book');
const BookHistory = require('../models/BookHistory');

// Get All Users
const getUsers = async (req, res) => {
    try {
        const users = await User.find().select('-password -otp -otpExpiry');
        res.json(users);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Get All Books (Admin)
const getAllBooks = async (req, res) => {
    try {
        const books = await Book.find().populate('createdBy', 'name email');
        res.json(books);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Delete User
const deleteUser = async (req, res) => {
    try {
        const userId = req.params.id;
        
        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }
        
        // Delete all books created by this user
        await Book.deleteMany({ createdBy: userId });
        
        // Delete user
        await user.deleteOne();
        
        res.json({ message: 'User deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Get Book History
const getBookHistory = async (req, res) => {
    try {
        const history = await BookHistory.find()
            .populate('bookId', 'title')
            .populate('userId', 'name email')
            .sort({ createdAt: -1 });
        
        res.json(history);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { getUsers, getAllBooks, deleteUser, getBookHistory };