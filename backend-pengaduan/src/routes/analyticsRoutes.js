const express = require("express");
const router = express.Router();

const {
  getDashboardAnalytics,
  getCategoryStatistics,
} = require("../controllers/analyticsController");

const {
  verifyToken,
  allowRoles,
} = require("../middleware/authMiddleware");

router.get(
  "/dashboard",
  verifyToken,
  allowRoles("admin", "super_admin"),
  getDashboardAnalytics
);

router.get(
  "/categories",
  verifyToken,
  allowRoles("admin", "super_admin"),
  getCategoryStatistics
);

module.exports = router;