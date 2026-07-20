const express = require("express");
const router = express.Router();

const {
  getCommentsByReport,
  createComment,
  updateComment,
  deleteComment,
} = require("../controllers/commentController");

const {
  verifyToken,
} = require("../middleware/authMiddleware");

router.get("/reports/:reportId/comments", verifyToken, getCommentsByReport);

router.post("/reports/:reportId/comments", verifyToken, createComment);

router.put("/comments/:id", verifyToken, updateComment);

router.delete("/comments/:id", verifyToken, deleteComment);

module.exports = router;