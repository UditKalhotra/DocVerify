// Check if user is logged in
exports.isLoggedIn = (req, res, next) => {
  if (req.session && req.session.user) return next();
  return res.status(401).json({ message: 'Not logged in' });
};

// Check if logged in user is a regular user
exports.isUser = (req, res, next) => {
  if (req.session && req.session.user && req.session.user.role === 'user') return next();
  return res.status(403).json({ message: 'Access denied. Users only.' });
};

// Check if logged in user is an approver
exports.isApprover = (req, res, next) => {
  if (req.session && req.session.user && req.session.user.role === 'approver') return next();
  return res.status(403).json({ message: 'Access denied. Approvers only.' });
};