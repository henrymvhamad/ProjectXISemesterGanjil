const express = require("express");

const router = express.Router();

const {
  getNotifications,
  markAsRead,
  markAllAsRead,
  deleteNotification,
} = require("../controllers/notificationController");

const {
  verifyToken,
} = require("../middleware/authMiddleware");

/*
|--------------------------------------------------------------------------
| GET ALL NOTIFICATIONS
|--------------------------------------------------------------------------
*/
router.get(
  "/notifications",
  verifyToken,
  getNotifications
);

/*
|--------------------------------------------------------------------------
| MARK ONE AS READ
|--------------------------------------------------------------------------
*/
router.put(
  "/notifications/:id/read",
  verifyToken,
  markAsRead
);

/*
|--------------------------------------------------------------------------
| MARK ALL AS READ
|--------------------------------------------------------------------------
*/
router.put(
  "/notifications/read-all",
  verifyToken,
  markAllAsRead
);

/*
|--------------------------------------------------------------------------
| DELETE NOTIFICATION
|--------------------------------------------------------------------------
*/
router.delete(
  "/notifications/:id",
  verifyToken,
  deleteNotification
);

module.exports = router;