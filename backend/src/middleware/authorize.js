module.exports = function(roles = []){
  if (typeof roles === 'string') roles = [roles];
  return (req, res, next) => {
    const userRole = req.user && req.user.role;
    if (!userRole) return res.status(401).json({ error: 'unauthorized' });
    if (roles.length && !roles.includes(userRole)) return res.status(403).json({ error: 'forbidden' });
    next();
  };
};
