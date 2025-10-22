const Comment = require('../models/Comment');
const Post = require('../models/Post');

exports.createComment = async (req, res) => {
  try {
    const { content, parentComment } = req.body;
    const postId = req.params.postId;
    
    const comment = new Comment({
      content,
      author: req.session.user.id,
      post: postId,
      parentComment: parentComment || null
    });
    
    await comment.save();
    
    // Populate author info for immediate display
    await comment.populate('author', 'username avatar');
    
    req.flash('success', 'Comment added successfully!');
    res.redirect(`/posts/${postId}#comment-${comment._id}`);
    
  } catch (error) {
    req.flash('error', 'Error adding comment');
    res.redirect(`/posts/${req.params.postId}`);
  }
};

exports.updateComment = async (req, res) => {
  try {
    const { content } = req.body;
    
    const comment = await Comment.findByIdAndUpdate(
      req.params.commentId,
      { 
        content,
        isEdited: true 
      },
      { new: true, runValidators: true }
    );
    
    if (!comment) {
      req.flash('error', 'Comment not found');
      return res.redirect('back');
    }
    
    // Check if user is the author
    if (comment.author.toString() !== req.session.user.id) {
      req.flash('error', 'You can only edit your own comments');
      return res.redirect('back');
    }
    
    req.flash('success', 'Comment updated successfully!');
    res.redirect(`/posts/${comment.post}#comment-${comment._id}`);
    
  } catch (error) {
    req.flash('error', 'Error updating comment');
    res.redirect('back');
  }
};

exports.deleteComment = async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.commentId);
    
    if (!comment) {
      req.flash('error', 'Comment not found');
      return res.redirect('back');
    }
    
    // Check if user is author or admin
    if (comment.author.toString() !== req.session.user.id && req.session.user.role !== 'admin') {
      req.flash('error', 'You can only delete your own comments');
      return res.redirect('back');
    }
    
    await Comment.findByIdAndDelete(req.params.commentId);
    
    // Also delete nested comments if this is a parent comment
    await Comment.deleteMany({ parentComment: req.params.commentId });
    
    req.flash('success', 'Comment deleted successfully!');
    res.redirect(`/posts/${comment.post}`);
    
  } catch (error) {
    req.flash('error', 'Error deleting comment');
    res.redirect('back');
  }
};