const express = require("express");
const router = express.Router();

const {
  getCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
} = require("../controllers/categoryController");

const {
  verifyToken,
  allowRoles,
} = require("../middleware/authMiddleware");

router.get("/", verifyToken, getCategories);
router.get("/:id", verifyToken, getCategoryById);

router.post(
  "/",
  verifyToken,
  allowRoles("admin", "super_admin"),
  createCategory
);

router.put(
  "/:id",
  verifyToken,
  allowRoles("admin", "super_admin"),
  updateCategory
);

router.delete(
  "/:id",
  verifyToken,
  allowRoles("super_admin"),
  deleteCategory
);

module.exports = router;