const db = require("../config/database");

/*
|--------------------------------------------------------------------------
| GET ALL REPORTS
|--------------------------------------------------------------------------
*/
const getReports = (req, res) => {
  const currentUserId = req.user.id;

  const query = `
    SELECT 
      reports.id,
      reports.title,
      reports.description,
      reports.image,
      reports.status,
      reports.created_at,
      reports.updated_at,

      users.id AS user_id,
users.name AS user_name,
users.profile_picture,

      categories.id AS category_id,
      categories.name AS category_name

    FROM reports

    JOIN users 
    ON reports.user_id = users.id

    JOIN categories 
    ON reports.category_id = categories.id

    WHERE
      reports.status != 'rejected'
      OR reports.user_id = ?

    ORDER BY reports.id DESC
  `;

  db.query(query, [currentUserId], (err, results) => {
    if (err) {
      return res.status(500).json({
        message: "Gagal mengambil data laporan",
        error: err.message,
      });
    }

    return res.json({
      message: "Data laporan berhasil diambil",
      data: results,
    });
  });
};

/*
|--------------------------------------------------------------------------
| GET REPORT BY ID
|--------------------------------------------------------------------------
*/
const getReportById = (req, res) => {
  const { id } = req.params;

  const currentUserId = req.user.id;

  const query = `
    SELECT 
      reports.id,
      reports.title,
      reports.description,
      reports.image,
      reports.status,
      reports.created_at,
      reports.updated_at,
      reports.latitude,
      reports.longitude,

      users.id AS user_id,
users.name AS user_name,
users.profile_picture,

      categories.id AS category_id,
      categories.name AS category_name

    FROM reports

    JOIN users 
    ON reports.user_id = users.id

    JOIN categories 
    ON reports.category_id = categories.id

    WHERE 
      reports.id = ?
      AND (
        reports.status != 'rejected'
        OR reports.user_id = ?
      )
  `;

  db.query(query, [id, currentUserId], (err, results) => {
    if (err) {
      return res.status(500).json({
        message: "Gagal mengambil detail laporan",
        error: err.message,
      });
    }

    if (results.length === 0) {
      return res.status(404).json({
        message: "Laporan tidak ditemukan",
      });
    }

    return res.json({
      message: "Detail laporan berhasil diambil",
      data: results[0],
    });
  });
};

/*
|--------------------------------------------------------------------------
| CREATE REPORT
|--------------------------------------------------------------------------
*/
const createReport = (req, res) => {
  const { category_id, title, description, latitude, longitude } = req.body;

  const user_id = req.user.id;

  const image = req.file ? req.file.filename : null;

  if (!category_id || !title || !description) {
    return res.status(400).json({
      message: "Category ID, title, dan description wajib diisi",
    });
  }

  const query = `
    INSERT INTO reports
(
  user_id,
  category_id,
  title,
  description,
  image,
  latitude,
  longitude
)

    VALUES (?, ?, ?, ?, ?, ?, ?)
  `;

  db.query(
    query,
    [user_id, category_id, title, description, image, latitude, longitude],
    (err, result) => {
      if (err) {
        return res.status(500).json({
          message: "Gagal membuat laporan",
          error: err.message,
        });
      }

      db.query(
        `
  INSERT INTO report_status_history
  (
    report_id,
    status,
    note
  )
  VALUES (?, ?, ?)
`,
        [result.insertId, "pending", "Laporan dibuat"],
      );

      return res.status(201).json({
        message: "Laporan berhasil dibuat",

        data: {
          id: result.insertId,
          user_id,
          category_id,
          title,
          description,
          image,
          status: "pending",
        },
      });
    },
  );
};

/*
|--------------------------------------------------------------------------
| UPDATE REPORT
|--------------------------------------------------------------------------
*/
const updateReport = (req, res) => {
  const { id } = req.params;

  const { category_id, title, description, latitude, longitude } = req.body;
  const newImage = req.file ? req.file.filename : null;

  if (!category_id || !title || !description) {
    return res.status(400).json({
      message: "Category ID, title, dan description wajib diisi",
    });
  }

  const checkQuery = "SELECT * FROM reports WHERE id = ?";

  db.query(checkQuery, [id], (err, results) => {
    if (err) {
      return res.status(500).json({
        message: "Gagal cek laporan",
        error: err.message,
      });
    }

    if (results.length === 0) {
      return res.status(404).json({
        message: "Laporan tidak ditemukan",
      });
    }

    const report = results[0];

    /*
      |--------------------------------------------------------------------------
      | USER hanya bisa edit laporan sendiri
      |--------------------------------------------------------------------------
      */
    if (req.user.role === "user" && report.user_id !== req.user.id) {
      return res.status(403).json({
        message: "Kamu hanya bisa mengubah laporan milik sendiri",
      });
    }

    /*
      |--------------------------------------------------------------------------
      | USER tidak boleh edit laporan yang sudah disetujui
      |--------------------------------------------------------------------------
      */
    if (req.user.role === "user" && report.status === "approved") {
      return res.status(403).json({
        message: "Laporan yang sudah disetujui tidak bisa diedit",
      });
    }

    const image = newImage || report.image;

    const updateQuery = `
        UPDATE reports
        SET
          category_id = ?,
          title = ?,
          description = ?,
          image = ?,
          status = 'pending',
          rejection_reason = NULL
        WHERE id = ?
      `;

    db.query(
      updateQuery,
      [category_id, title, description, image, id],
      (err) => {
        if (err) {
          return res.status(500).json({
            message: "Gagal update laporan",
            error: err.message,
          });
        }

        /*
          |--------------------------------------------------------------------------
          | SAVE HISTORY
          |--------------------------------------------------------------------------
          */
        db.query(
          `
              INSERT INTO report_status_history
              (
                report_id,
                status,
                note
              )
              VALUES (?, ?, ?)
            `,
          [id, "pending", "Laporan diperbarui dan dikirim ulang"],
        );

        return res.json({
          message: "Laporan berhasil diupdate",

          data: {
            id,
            category_id,
            title,
            description,
            image,
          },
        });
      },
    );
  });
};

/*
|--------------------------------------------------------------------------
| DELETE REPORT
|--------------------------------------------------------------------------
*/
const deleteReport = (req, res) => {
  const { id } = req.params;

  const checkQuery = "SELECT * FROM reports WHERE id = ?";

  db.query(checkQuery, [id], (err, results) => {
    if (err) {
      return res.status(500).json({
        message: "Gagal cek laporan",
        error: err.message,
      });
    }

    if (results.length === 0) {
      return res.status(404).json({
        message: "Laporan tidak ditemukan",
      });
    }

    const report = results[0];

    /*
      |--------------------------------------------------------------------------
      | USER hanya bisa hapus report sendiri
      |--------------------------------------------------------------------------
      */
    if (req.user.role === "user" && report.user_id !== req.user.id) {
      return res.status(403).json({
        message: "Kamu hanya bisa menghapus laporan milik sendiri",
      });
    }

    /*
      |--------------------------------------------------------------------------
      | USER hanya bisa hapus saat pending
      |--------------------------------------------------------------------------
      */
    if (req.user.role === "user" && report.status === "approved") {
      return res.status(403).json({
        message: "Laporan yang sudah disetujui tidak bisa dihapus",
      });
    }

    const deleteQuery = "DELETE FROM reports WHERE id = ?";

    db.query(deleteQuery, [id], (err) => {
      if (err) {
        return res.status(500).json({
          message: "Gagal hapus laporan",
          error: err.message,
        });
      }

      return res.json({
        message: "Laporan berhasil dihapus",
      });
    });
  });
};

/*
|--------------------------------------------------------------------------
| UPDATE REPORT STATUS
|--------------------------------------------------------------------------
*/
const updateReportStatus = (req, res) => {
  const { id } = req.params;

  const { status, rejection_reason } = req.body;

  const getReportQuery = `
  SELECT
    reports.*,
    users.name AS user_name
  FROM reports
  JOIN users
    ON reports.user_id = users.id
  WHERE reports.id = ?
`;

  const allowedStatus = [
    "pending",
    "approved",
    "in_progress",
    "completed",
    "rejected",
  ];

  if (!allowedStatus.includes(status)) {
    return res.status(400).json({
      message:
        "Status harus pending, approved, in_progress, completed, atau rejected",
    });
  }

  const query = `
  UPDATE reports
  SET
    status = ?,
    rejection_reason = ?
  WHERE id = ?
`;

  db.query(getReportQuery, [id], (err, reportResults) => {
    if (err) {
      return res.status(500).json({
        message: "Gagal mengambil laporan",
        error: err.message,
      });
    }

    if (reportResults.length === 0) {
      return res.status(404).json({
        message: "Laporan tidak ditemukan",
      });
    }

    const report = reportResults[0];

    db.query(
      query,
      [status, status === "rejected" ? rejection_reason : null, id],
      (err, result) => {
        if (err) {
          return res.status(500).json({
            message: "Gagal update status laporan",
            error: err.message,
          });
        }

        db.query(
          `
  INSERT INTO report_status_history
  (
    report_id,
    status,
    note
  )
  VALUES (?, ?, ?)
`,
          [
            id,
            status,

            status === "rejected"
              ? rejection_reason
              : "Status diubah oleh admin",
          ],
        );

        /*
        |--------------------------------------------------------------------------
        | CREATE NOTIFICATION
        |--------------------------------------------------------------------------
        */
        let title = "";
        let message = "";
        let followerMessage = "";

        if (status === "approved") {
          title = "Laporan Disetujui";

          message = "Laporan Anda telah disetujui dan sedang ditindaklanjuti";

          followerMessage = "Laporan yang Anda ikuti telah disetujui";
        }

        if (status === "rejected") {
          title = "Laporan Ditolak";

          message = rejection_reason || "Laporan Anda ditolak oleh admin";

          followerMessage = "Laporan yang Anda ikuti telah ditolak";
        }

        if (status === "in_progress") {
          title = "Laporan Diproses";

          message = "Laporan Anda sedang diproses oleh petugas";

          followerMessage = "Laporan yang Anda ikuti sedang diproses";
        }

        if (status === "completed") {
          title = "Laporan Selesai";

          message = "Laporan Anda telah selesai ditangani";

          followerMessage = "Laporan yang Anda ikuti telah selesai ditangani";
        }

        if (
          ["approved", "rejected", "in_progress", "completed"].includes(status)
        ) {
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
            [report.user_id, title, message],
          );
          /*
|--------------------------------------------------------------------------
| NOTIFY FOLLOWERS
|--------------------------------------------------------------------------
*/
          db.query(
            `
    SELECT user_id
    FROM report_followers
    WHERE report_id = ?
    AND user_id != ?
  `,
            [id, report.user_id],
            (err, followers) => {
              if (err) {
                console.error("Gagal mengambil followers:", err);

                return;
              }

              followers.forEach((follower) => {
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
                    follower.user_id,

                    title,

                    followerMessage
                    ,
                  ],
                );
              });
            },
          );
        }

        return res.json({
          message: "Status laporan berhasil diupdate",

          data: {
            id,
            status,
            rejection_reason: status === "rejected" ? rejection_reason : null,
          },
        });
      },
    );
  });
};

/*
|--------------------------------------------------------------------------
| GET REPORT HISTORY
|--------------------------------------------------------------------------
*/
const getReportHistory = (req, res) => {
  const { id } = req.params;

  const query = `
    SELECT
      status,
      note,
      created_at
    FROM report_status_history
    WHERE report_id = ?
    ORDER BY created_at ASC
  `;

  db.query(query, [id], (err, results) => {
    if (err) {
      return res.status(500).json({
        message: "Gagal mengambil riwayat laporan",
        error: err.message,
      });
    }

    return res.json({
      message: "Riwayat laporan berhasil diambil",
      data: results,
    });
  });
};

/*
|--------------------------------------------------------------------------
| REPORTS BY CATEGORY
|--------------------------------------------------------------------------
*/
const getCategoryStatistics = (req, res) => {
  const query = `
    SELECT
      c.name,
      COUNT(r.id) AS total

    FROM categories c

    LEFT JOIN reports r
      ON r.category_id = c.id

    GROUP BY c.id

    ORDER BY total DESC
  `;

  db.query(query, (err, results) => {
    if (err) {
      return res.status(500).json({
        message: "Gagal mengambil statistik kategori",
        error: err.message,
      });
    }

    return res.json({
      data: results,
    });
  });
};

module.exports = {
  getReports,
  getReportById,
  getReportHistory,
  createReport,
  updateReport,
  deleteReport,
  updateReportStatus,
};
