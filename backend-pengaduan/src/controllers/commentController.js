const db = require("../config/database");

/*
|--------------------------------------------------------------------------
| GET COMMENTS BY REPORT
|--------------------------------------------------------------------------
*/
const getCommentsByReport = (req, res) => {
  const { reportId } = req.params;

  const query = `
    SELECT 
      comments.id,
      comments.report_id,
      comments.user_id,
      comments.comment,
      comments.parent_id,
      comments.created_at,
      comments.updated_at,
      users.name AS user_name
    FROM comments
    JOIN users 
      ON comments.user_id = users.id
    WHERE comments.report_id = ?
    ORDER BY comments.id DESC
  `;

  db.query(query, [reportId], (err, results) => {
    if (err) {
      return res.status(500).json({
        message: "Gagal mengambil komentar",
        error: err.message,
      });
    }

    return res.json({
      message: "Komentar berhasil diambil",

      data: results,
    });
  });
};

/*
|--------------------------------------------------------------------------
| CREATE COMMENT / REPLY
|--------------------------------------------------------------------------
*/
const createComment = (req, res) => {
  const { reportId } = req.params;

  const { comment, parent_id } = req.body;

  const user_id = req.user.id;

  /*
  |--------------------------------------------------------------------------
  | VALIDATION
  |--------------------------------------------------------------------------
  */
  if (!comment) {
    return res.status(400).json({
      message: "Komentar wajib diisi",
    });
  }

  /*
  |--------------------------------------------------------------------------
  | CHECK REPORT
  |--------------------------------------------------------------------------
  */
  const checkReportQuery = "SELECT * FROM reports WHERE id = ?";

  db.query(checkReportQuery, [reportId], (err, reportResults) => {
    if (err) {
      return res.status(500).json({
        message: "Gagal cek laporan",
        error: err.message,
      });
    }

    if (reportResults.length === 0) {
      return res.status(404).json({
        message: "Laporan tidak ditemukan",
      });
    }

    const report = reportResults[0];

    /*
      |--------------------------------------------------------------------------
      | INSERT COMMENT / REPLY
      |--------------------------------------------------------------------------
      */
    const insertQuery = `
        INSERT INTO comments 
        (
          report_id,
          user_id,
          comment,
          parent_id
        )
        VALUES (?, ?, ?, ?)
      `;

    db.query(
      insertQuery,
      [reportId, user_id, comment, parent_id || null],
      (err, result) => {
        if (err) {
          return res.status(500).json({
            message: "Gagal membuat komentar",
            error: err.message,
          });
        }

        /*
    |--------------------------------------------------------------------------
    | CREATE NOTIFICATION
    |--------------------------------------------------------------------------
    */

        if (parent_id) {
          const parentCommentQuery = `
    SELECT user_id
    FROM comments
    WHERE id = ?
  `;

          db.query(parentCommentQuery, [parent_id], (err, parentResults) => {
            if (!err && parentResults.length > 0) {
              const parentComment = parentResults[0];

              if (parentComment.user_id !== user_id) {
                db.query(
                  `
            INSERT INTO notifications
            (
              user_id,
              title,
              message
            )
            VALUES (?, ?, ?)
          `,
                  [
                    parentComment.user_id,
                    "Balasan Komentar",
                    "Seseorang membalas komentar Anda",
                  ],
                );
              }
            }
          });
        } else {
          if (report.user_id !== user_id) {
            db.query(
              `
      INSERT INTO notifications
      (
        user_id,
        title,
        message
      )
      VALUES (?, ?, ?)
    `,
              [
                report.user_id,
                "Komentar Baru",
                "Ada komentar baru pada laporan Anda",
              ],
            );
          }
        }

        return res.status(201).json({
          message: parent_id
            ? "Balasan berhasil dibuat"
            : "Komentar berhasil dibuat",

          data: {
            id: result.insertId,

            report_id: reportId,

            user_id,

            comment,

            parent_id: parent_id || null,
          },
        });
      },
    );
  });
};

/*
|--------------------------------------------------------------------------
| UPDATE COMMENT
|--------------------------------------------------------------------------
*/
const updateComment = (req, res) => {
  const { id } = req.params;

  const { comment } = req.body;

  if (!comment) {
    return res.status(400).json({
      message: "Komentar wajib diisi",
    });
  }

  const checkQuery = "SELECT * FROM comments WHERE id = ?";

  db.query(checkQuery, [id], (err, results) => {
    if (err) {
      return res.status(500).json({
        message: "Gagal cek komentar",
        error: err.message,
      });
    }

    if (results.length === 0) {
      return res.status(404).json({
        message: "Komentar tidak ditemukan",
      });
    }

    const selectedComment = results[0];

    if (req.user.role === "user" && selectedComment.user_id !== req.user.id) {
      return res.status(403).json({
        message: "Kamu hanya bisa mengubah komentar milik sendiri",
      });
    }

    const updateQuery = "UPDATE comments SET comment = ? WHERE id = ?";

    db.query(updateQuery, [comment, id], (err) => {
      if (err) {
        return res.status(500).json({
          message: "Gagal update komentar",
          error: err.message,
        });
      }

      return res.json({
        message: "Komentar berhasil diupdate",

        data: {
          id,
          comment,
        },
      });
    });
  });
};

/*
|--------------------------------------------------------------------------
| DELETE COMMENT
|--------------------------------------------------------------------------
*/
const deleteComment = (req, res) => {
  const { id } = req.params;

  const checkQuery = "SELECT * FROM comments WHERE id = ?";

  db.query(checkQuery, [id], (err, results) => {
    if (err) {
      return res.status(500).json({
        message: "Gagal cek komentar",
        error: err.message,
      });
    }

    if (results.length === 0) {
      return res.status(404).json({
        message: "Komentar tidak ditemukan",
      });
    }

    const selectedComment = results[0];

    if (req.user.role === "user" && selectedComment.user_id !== req.user.id) {
      return res.status(403).json({
        message: "Kamu hanya bisa menghapus komentar milik sendiri",
      });
    }

    /*
      |--------------------------------------------------------------------------
      | DELETE REPLIES FIRST
      |--------------------------------------------------------------------------
      */
    const deleteRepliesQuery = "DELETE FROM comments WHERE parent_id = ?";

    db.query(deleteRepliesQuery, [id], (err) => {
      if (err) {
        return res.status(500).json({
          message: "Gagal hapus balasan",
          error: err.message,
        });
      }

      /*
          |--------------------------------------------------------------------------
          | DELETE COMMENT
          |--------------------------------------------------------------------------
          */
      const deleteQuery = "DELETE FROM comments WHERE id = ?";

      db.query(deleteQuery, [id], (err) => {
        if (err) {
          return res.status(500).json({
            message: "Gagal hapus komentar",
            error: err.message,
          });
        }

        return res.json({
          message: "Komentar berhasil dihapus",
        });
      });
    });
  });
};

module.exports = {
  getCommentsByReport,
  createComment,
  updateComment,
  deleteComment,
};
