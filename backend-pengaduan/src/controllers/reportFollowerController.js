const db = require("../config/database");

const followReport = (req, res) => {
  const userId = req.user.id;

  const { reportId } = req.params;

  const query = `
    INSERT INTO report_followers
    (report_id, user_id)
    VALUES (?, ?)
  `;

  db.query(query, [reportId, userId], (err) => {
    if (err) {
      return res.status(400).json({
        message: "Kamu sudah mengikuti laporan ini",
      });
    }

    return res.json({
      message: "Berhasil mengikuti laporan",
    });
  });
};

const unfollowReport = (req, res) => {
  const userId = req.user.id;

  const { reportId } = req.params;

  db.query(
    `
      DELETE FROM report_followers
      WHERE report_id = ?
      AND user_id = ?
    `,
    [reportId, userId],
    () => {
      return res.json({
        message: "Berhasil berhenti mengikuti laporan",
      });
    },
  );
};

const checkFollowStatus = (req, res) => {
  const userId = req.user.id;

  const { reportId } = req.params;

  const query = `
    SELECT *
    FROM report_followers
    WHERE report_id = ?
    AND user_id = ?
  `;

  db.query(query, [reportId, userId], (err, results) => {
    if (err) {
      return res.status(500).json({
        message: "Server error",
        error: err.message,
      });
    }

    return res.json({
      isFollowing: results.length > 0,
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

  db.query(query, [reportId], (err, results) => {
    if (err) {
      return res.status(500).json({
        message: "Server error",
        error: err.message,
      });
    }

    return res.json({
      count: results[0].total,
    });
  });
};

const getTrendingReports = (req, res) => {
  const query = `
    SELECT
      r.*,
      u.name AS user_name,
      COUNT(rf.id) AS followers

    FROM reports r

    LEFT JOIN users u
      ON u.id = r.user_id

    LEFT JOIN report_followers rf
      ON rf.report_id = r.id

    GROUP BY r.id

    ORDER BY followers DESC

    LIMIT 5
  `;

  db.query(query, (err, results) => {
    if (err) {
      return res.status(500).json({
        message: "Gagal mengambil trending reports",
        error: err.message,
      });
    }

    return res.json({
      data: results,
    });
  });
};

module.exports = {
  followReport,
  unfollowReport,
  checkFollowStatus,
  getFollowerCount,
  getTrendingReports,
};
