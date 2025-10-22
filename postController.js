const Post = require('../models/Post');
const Comment = require('../models/Comment');

exports.getAllPosts = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = 10;
    const skip = (page - 1) * limit;
    
    const posts = await Post.find({ status: 'published' })
      .populate('author', 'username avatar')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .exec();
    
    const totalPosts = await Post.countDocuments({ status: 'published' });
    const totalPages = Math.ceil(totalPosts / limit);
    
    res.render('posts/index', {
      posts,
      currentPage: page,
      totalPages,
      title: 'All Posts'
    });
    
  } catch (error) {
    req.flash('error', 'Error loading posts');
    res.redirect('/');
  }
};

exports.getPost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id)
      .populate('author', 'username avatar bio')
      .populate({
        path: 'comments',
        populate: { path: 'author', select: 'username avatar' }
      })
      .exec();
    
    if (!post) {
      req.flash('error', 'Post not found');
      return res.redirect('/posts');
    }
    
    // Increment view count
    post.viewCount += 1;
    await post.save();
    
    res.render('posts/show', { post });
    
  } catch (error) {
    req.flash('error', 'Error loading post');
    res.redirect('/posts');
  }
};

exports.createPost = async (req, res) => {
  try {
    const { title, content, tags } = req.body;
    
    const post = new Post({
      title,
      content,
      tags: tags ? tags.split(',').map(tag => tag.trim()) : [],
      author: req.session.user.id
    });
    
    await post.save();
    
    req.flash('success', 'Post created successfully!');
    res.redirect(`/posts/${post._id}`);
    
  } catch (error) {
    req.flash('error', 'Error creating post');
    res.redirect('/posts/new');
  }
};

exports.updatePost = async (req, res) => {
  try {
    const { title, content, tags } = req.body;
    
    const post = await Post.findByIdAndUpdate(
      req.params.id,
      {
        title,
        content,
        tags: tags ? tags.split(',').map(tag => tag.trim()) : [],
        isEdited: true
      },
      { new: true, runValidators: true }
    );
    
    if (!post) {
      req.flash('error', 'Post not found');
      return res.redirect('/posts');
    }
    
    req.flash('success', 'Post updated successfully!');
    res.redirect(`/posts/${post._id}`);
    
  } catch (error) {
    req.flash('error', 'Error updating post');
    res.redirect(`/posts/${req.params.id}/edit`);
  }
};

exports.deletePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    
    // Check if user is author or admin
    if (post.author.toString() !== req.session.user.id && req.session.user.role !== 'admin') {
      req.flash('error', 'You can only delete your own posts');
      return res.redirect('back');
    }
    
    await Post.findByIdAndDelete(req.params.id);
    
    // Also delete associated comments
    await Comment.deleteMany({ post: req.params.id });
    
    req.flash('success', 'Post deleted successfully!');
    res.redirect('/posts');
    
  } catch (error) {
    req.flash('error', 'Error deleting post');
    res.redirect('back');
  }
};