const express = require("express");
const router = express.Router();

const {
  getReports,
  getReportById,
  getReportHistory,
  createReport,
  updateReport,
  deleteReport,
  updateReportStatus,
} = require("../controllers/reportController");

const { verifyToken, allowRoles } = require("../middleware/authMiddleware");

const upload = require("../middleware/uploadMiddleware");

router.get("/", verifyToken, getReports);

router.get("/:id/history", verifyToken, getReportHistory);

router.get("/:id", verifyToken, getReportById);

router.post("/", verifyToken, upload.single("image"), createReport);

router.put("/:id", verifyToken, upload.single("image"), updateReport);

router.delete("/:id", verifyToken, deleteReport);

router.patch(
  "/:id/status",
  verifyToken,
  allowRoles("admin", "super_admin"),
  updateReportStatus,
);

module.exports = router;
