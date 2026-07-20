const db = require("../config/database");

/*
|--------------------------------------------------------------------------
| GET USER NOTIFICATIONS
|--------------------------------------------------------------------------
*/
const getNotifications = (req, res) => {
  const userId = req.user.id;

  const query = `
    SELECT *
    FROM notifications
    WHERE user_id = ?
    ORDER BY created_at DESC
  `;

  db.query(query, [userId], (err, results) => {
    if (err) {
      return res.status(500).json({
        message: "Gagal mengambil notifikasi",
        error: err.message,
      });
    }

    return res.json({
      message: "Notifikasi berhasil diambil",
      total: results.length,
      data: results,
    });
  });
};

/*
|--------------------------------------------------------------------------
| MARK AS READ
|--------------------------------------------------------------------------
*/
const markAsRead = (req, res) => {
  const { id } = req.params;
  const userId = req.user.id;

  const query = `
    UPDATE notifications
    SET is_read = TRUE
    WHERE id = ?
    AND user_id = ?
  `;

  db.query(query, [id, userId], (err, result) => {
    if (err) {
      return res.status(500).json({
        message: "Gagal update notifikasi",
        error: err.message,
      });
    }

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: "Notifikasi tidak ditemukan",
      });
    }

    return res.json({
      message: "Notifikasi ditandai sudah dibaca",
    });
  });
};

/*
|--------------------------------------------------------------------------
| MARK ALL AS READ
|--------------------------------------------------------------------------
*/
const markAllAsRead = (req, res) => {
  const userId = req.user.id;

  const query = `
    UPDATE notifications
    SET is_read = TRUE
    WHERE user_id = ?
  `;

  db.query(query, [userId], (err) => {
    if (err) {
      return res.status(500).json({
        message: "Gagal update semua notifikasi",
        error: err.message,
      });
    }

    return res.json({
      message: "Semua notifikasi ditandai sudah dibaca",
    });
  });
};

/*
|--------------------------------------------------------------------------
| DELETE NOTIFICATION
|--------------------------------------------------------------------------
*/
const deleteNotification = (req, res) => {
  const { id } = req.params;
  const userId = req.user.id;

  const query = `
    DELETE FROM notifications
    WHERE id = ?
    AND user_id = ?
  `;

  db.query(query, [id, userId], (err, result) => {
    if (err) {
      return res.status(500).json({
        message: "Gagal menghapus notifikasi",
        error: err.message,
      });
    }

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: "Notifikasi tidak ditemukan",
      });
    }

    return res.json({
      message: "Notifikasi berhasil dihapus",
    });
  });
};

module.exports = {
  getNotifications,
  markAsRead,
  markAllAsRead,
  deleteNotification,
};