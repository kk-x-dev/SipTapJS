/**
 * Profile Completion Gate Middleware
 *
 * Must be placed AFTER the `protect` middleware.
 * Blocks access with 403 if the user has not completed their profile.
 *
 * Routes that should bypass this gate should NOT include this
 * middleware in their chain (e.g. login, logout, profile/complete).
 */
const checkProfileComplete = (req, res, next) => {
  // If req.user is not set, protect middleware didn't run
  // (public route) — let it through
  if (!req.user) {
    return next();
  }

  if (req.user.isProfileComplete === false) {
    return res.status(403).json({
      success: false,
      message: "Please complete your profile first",
    });
  }

  next();
};

export default checkProfileComplete;
