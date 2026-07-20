const express = require("express");

const router = express.Router();

const { verifyToken } = require("../middleware/authMiddleware");

const {
  followReport,
  unfollowReport,
  checkFollowStatus,
  getFollowerCount,
  getTrendingReports,
} = require("../controllers/reportFollowerController");

router.get("/trending", verifyToken, getTrendingReports);

router.get("/:reportId/status", verifyToken, checkFollowStatus);

router.get("/:reportId/count", verifyToken, getFollowerCount);

router.post("/:reportId", verifyToken, followReport);

router.delete("/:reportId", verifyToken, unfollowReport);

module.exports = router;
