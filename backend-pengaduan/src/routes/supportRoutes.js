const express = require("express");
const router = express.Router();

const {
  supportReport,
  unsupportReport,
  getSupportCount,
} = require("../controllers/supportController");

const {
  verifyToken,
} = require("../middleware/authMiddleware");

router.post(
  "/reports/:id/support",
  verifyToken,
  supportReport
);

router.delete(
  "/reports/:id/support",
  verifyToken,
  unsupportReport
);

router.get(
  "/reports/:id/supports",
  verifyToken,
  getSupportCount
);

module.exports = router;