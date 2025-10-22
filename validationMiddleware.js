const { body, validationResult } = require('express-validator');

// Validation rules for user registration
exports.validateRegister = [
  body('username')
    .isLength({ min: 3 }).withMessage('Username must be at least 3 characters')
    .isAlphanumeric().withMessage('Username must contain only letters and numbers'),
  
  body('email')
    .isEmail().withMessage('Please enter a valid email'),
  
  body('password')
    .isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  
  body('confirmPassword')
    .custom((value, { req }) => {
      if (value !== req.body.password) {
        throw new Error('Passwords do not match');
      }
      return true;
    })
];

// Validation rules for post creation
exports.validatePost = [
  body('title')
    .isLength({ min: 5 }).withMessage('Title must be at least 5 characters')
    .isLength({ max: 200 }).withMessage('Title cannot exceed 200 characters'),
  
  body('content')
    .isLength({ min: 10 }).withMessage('Content must be at least 10 characters')
];

// Check for validation errors
exports.checkValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const errorMessages = errors.array().map(error => error.msg);
    req.flash('error', errorMessages);
    return res.redirect('back');
  }
  next();
};