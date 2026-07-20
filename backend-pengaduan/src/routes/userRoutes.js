const express = require("express");
const router = express.Router();

const {
  getUsers,
  getUserById,
  getUserProfile,
  createUser,
  updateUser,
  deleteUser,
  uploadProfilePicture,
} = require("../controllers/userController");

const {
  verifyToken,
  allowRoles,
} = require("../middleware/authMiddleware");

const upload = require("../middleware/uploadMiddleware");

/*
|--------------------------------------------------------------------------
| USER ROUTES (ALL LOGGED IN USERS)
|--------------------------------------------------------------------------
*/

router.use(verifyToken);

router.put(
  "/profile-picture",
  upload.single("image"),
  uploadProfilePicture
);

router.get(
  "/:id/profile",
  getUserProfile
);

/*
|--------------------------------------------------------------------------
| SUPER ADMIN ONLY
|--------------------------------------------------------------------------
*/

router.use(
  allowRoles("super_admin")
);

router.get(
  "/",
  getUsers
);

router.get(
  "/:id",
  getUserById
);

router.post(
  "/",
  createUser
);

router.put(
  "/:id",
  updateUser
);

router.delete(
  "/:id",
  deleteUser
);

module.exports = router;