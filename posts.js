const express = require('express');
const router = express.Router();
const postController = require('../controllers/postController');
const { isAuthenticated } = require('../middleware/authMiddleware');
const { validatePost, checkValidationErrors } = require('../middleware/validationMiddleware');

// Public routes
router.get('/', postController.getAllPosts);
router.get('/:id', postController.getPost);

// Protected routes
router.get('/new', isAuthenticated, (req, res) => {
  res.render('posts/new', { title: 'Create New Post' });
});

router.post('/', isAuthenticated, validatePost, checkValidationErrors, postController.createPost);

router.get('/:id/edit', isAuthenticated, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (post.author.toString() !== req.session.user.id) {
      req.flash('error', 'You can only edit your own posts');
      return res.redirect('back');
    }
    res.render('posts/edit', { post, title: 'Edit Post' });
  } catch (error) {
    req.flash('error', 'Error loading post');
    res.redirect('/posts');
  }
});

router.put('/:id', isAuthenticated, validatePost, checkValidationErrors, postController.updatePost);
router.delete('/:id', isAuthenticated, postController.deletePost);

module.exports = router;