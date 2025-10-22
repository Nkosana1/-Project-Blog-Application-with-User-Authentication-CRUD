// Check if user is authenticated
exports.isAuthenticated = (req, res, next) => {
  if (req.session.user) {
    return next();
  }
  req.flash('error', 'Please log in to access this page');
  res.redirect('/auth/login');
};

// Check if user is admin
exports.isAdmin = (req, res, next) => {
  if (req.session.user && req.session.user.role === 'admin') {
    return next();
  }
  req.flash('error', 'Admin access required');
  res.redirect('/');
};

// Store original URL for redirect after login
exports.storeReturnTo = (req, res, next) => {
  if (!req.session.user && req.originalUrl !== '/auth/login') {
    req.session.returnTo = req.originalUrl;
  }
  next();
};