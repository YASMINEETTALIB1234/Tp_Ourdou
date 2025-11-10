const express = require("express");
const router = express.Router();
const passport = require("passport");
const User = require("../models/User");

// Middleware to check if authenticated
function ensureAuthenticated(req, res, next) {
  if (req.isAuthenticated()) {
    return next();
  }
  req.flash("error_msg", "Please log in to view this page");
  res.redirect("/login");
}

// Middleware to check if not authenticated
function ensureNotAuthenticated(req, res, next) {
  if (!req.isAuthenticated()) {
    return next();
  }
  res.redirect("/books");
}

// Home page - redirect to login or books
router.get("/", (req, res) => {
  if (req.isAuthenticated()) {
    res.redirect("/books");
  } else {
    res.redirect("/login");
  }
});

// Login page
router.get("/login", ensureNotAuthenticated, (req, res) => {
  res.render("login", { title: "Login" });
});

// Login POST
router.post(
  "/login",
  ensureNotAuthenticated,
  passport.authenticate("local", {
    successRedirect: "/books",
    failureRedirect: "/login",
    failureFlash: true,
  })
);

// Register page
router.get("/register", ensureNotAuthenticated, (req, res) => {
  res.render("register", { title: "Register" });
});

// Register POST
router.post("/register", ensureNotAuthenticated, async (req, res) => {
  const { name, email, password, confirmPassword } = req.body;
  const errors = [];

  // Validation
  if (!name || !email || !password || !confirmPassword) {
    errors.push({ msg: "Please fill in all fields" });
  }

  if (password !== confirmPassword) {
    errors.push({ msg: "Passwords do not match" });
  }

  if (password.length < 8) {
    errors.push({ msg: "Password must be at least 8 characters" });
  }

  if (errors.length > 0) {
    return res.render("register", {
      title: "Register",
      errors,
      name,
      email,
    });
  }

  try {
    // Check if user exists
    const existingUser = await User.findOne({ email: email.toLowerCase() });

    if (existingUser) {
      errors.push({ msg: "Email already registered" });
      return res.render("register", {
        title: "Register",
        errors,
        name,
        email,
      });
    }

    // Create new user
    const newUser = new User({
      name,
      email: email.toLowerCase(),
      password,
    });

    await newUser.save();

    req.flash("success_msg", "Registration successful! Please log in");
    res.redirect("/login");
  } catch (error) {
    console.error(error);
    errors.push({ msg: "An error occurred during registration" });
    res.render("register", {
      title: "Register",
      errors,
      name,
      email,
    });
  }
});

// Logout
router.get("/logout", (req, res) => {
  req.logout((err) => {
    if (err) {
      return next(err);
    }
    req.flash("success_msg", "You have been logged out");
    res.redirect("/login");
  });
});

module.exports = router;
module.exports.ensureAuthenticated = ensureAuthenticated;
