const express = require('express');
const { getUsers, getAllBooks, deleteUser, getBookHistory } = require('../controllers/adminController');
const { protect } = require('../middleware/authMiddleware');
const { roleCheck } = require('../middleware/roleMiddleware');
const router = express.Router();

router.use(protect);
router.use(roleCheck('admin'));

router.get('/admin/users', getUsers);
router.get('/admin/books', getAllBooks);
router.delete('/admin/users/:id', deleteUser);
router.get('/admin/history', getBookHistory);

module.exports = router;