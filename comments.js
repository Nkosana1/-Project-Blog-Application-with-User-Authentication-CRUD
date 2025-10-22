const express = require('express');
const router = express.Router();
const commentController = require('../controllers/commentController');
const { isAuthenticated } = require('../middleware/authMiddleware');

// All comment routes require authentication
router.post('/posts/:postId/comments', isAuthenticated, commentController.createComment);
router.put('/comments/:commentId', isAuthenticated, commentController.updateComment);
router.delete('/comments/:commentId', isAuthenticated, commentController.deleteComment);

module.exports = router;