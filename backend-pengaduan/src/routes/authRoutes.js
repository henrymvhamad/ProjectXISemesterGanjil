const express = require("express");
const router = express.Router();

const {
  register,
  login,
} = require("../controllers/authControllers");

const {
  verifyToken,
  allowRoles,
} = require("../middleware/authMiddleware");

router.post("/register", register);
router.post("/login", login);

// Test route: user yang sudah login
router.get("/profile", verifyToken, (req, res) => {
  res.json({
    message: "Berhasil akses profile",
    user: req.user,
  });
});

// Test route: hanya admin dan super_admin
router.get("/admin-only", verifyToken, allowRoles("admin", "super_admin"), (req, res) => {
  res.json({
    message: "Berhasil akses halaman admin",
    user: req.user,
  });
});

// Test route: hanya super_admin
router.get("/super-admin-only", verifyToken, allowRoles("super_admin"), (req, res) => {
  res.json({
    message: "Berhasil akses halaman super admin",
    user: req.user,
  });
});

module.exports = router;