module.exports = function requireRole(role) {
  return function(req, res, next) {
    const userRole = req.headers["x-user-role"];
    if (!userRole || userRole !== role) {
      return res.status(403).json({ message: "Access denied" });
    }
    next();
  };
}