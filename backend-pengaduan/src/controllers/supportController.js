const db = require("../config/database");

/*
|--------------------------------------------------------------------------
| SUPPORT REPORT
|--------------------------------------------------------------------------
*/
const supportReport = (req, res) => {
  const { id } = req.params;
  const user_id = req.user.id;

  const checkQuery = `
    SELECT *
    FROM report_supports
    WHERE report_id = ?
    AND user_id = ?
  `;

  db.query(checkQuery, [id, user_id], (err, results) => {
    if (err) {
      return res.status(500).json({
        message: "Gagal cek dukungan",
        error: err.message,
      });
    }

    if (results.length > 0) {
      return res.status(400).json({
        message: "Kamu sudah mendukung laporan ini",
      });
    }

    const insertQuery = `
        INSERT INTO report_supports
        (
          report_id,
          user_id
        )
        VALUES (?, ?)
      `;

    db.query(insertQuery, [id, user_id], (err) => {
      if (err) {
        return res.status(500).json({
          message: "Gagal mendukung laporan",
          error: err.message,
        });
      }

      return res.json({
        message: "Berhasil mendukung laporan",
      });
    });
  });
};

/*
|--------------------------------------------------------------------------
| UNSUPPORT REPORT
|--------------------------------------------------------------------------
*/
const unsupportReport = (req, res) => {
  const { id } = req.params;
  const user_id = req.user.id;

  const query = `
    DELETE FROM report_supports
    WHERE report_id = ?
    AND user_id = ?
  `;

  db.query(query, [id, user_id], (err) => {
    if (err) {
      return res.status(500).json({
        message: "Gagal membatalkan dukungan",
        error: err.message,
      });
    }

    return res.json({
      message: "Dukungan dibatalkan",
    });
  });
};

/*
|--------------------------------------------------------------------------
| GET SUPPORT COUNT
|--------------------------------------------------------------------------
*/
const getSupportCount = (req, res) => {
  const { id } = req.params;

  const query = `
  SELECT
    COUNT(*) AS total,

    SUM(
      CASE
        WHEN user_id = ?
        THEN 1
        ELSE 0
      END
    ) AS is_supported

  FROM report_supports

  WHERE report_id = ?
`;

  db.query(query, [req.user.id, id], (err, results) => {
    if (err) {
      return res.status(500).json({
        message: "Gagal mengambil dukungan",
        error: err.message,
      });
    }

    return res.json({
      total: results[0].total,

      is_supported: results[0].is_supported > 0,
    });
  });
};

const getFollowerCount = (req, res) => {
  const { reportId } = req.params;

  const query = `
    SELECT COUNT(*) AS total
    FROM report_followers
    WHERE report_id = ?
  `;

  db.query(
    query,
    [reportId],
    (err, results) => {
      if (err) {
        return res.status(500).json({
          message: "Server error",
          error: err.message,
        });
      }

      return res.json({
        count: results[0].total,
      });
    }
  );
};

module.exports = {
  supportReport,
  unsupportReport,
  getSupportCount,
  getFollowerCount,
};
