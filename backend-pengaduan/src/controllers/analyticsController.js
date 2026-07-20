const db = require("../config/database");

const getDashboardAnalytics = (req, res) => {
};

/*
|--------------------------------------------------------------------------
| CATEGORY STATISTICS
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
  getDashboardAnalytics,
  getCategoryStatistics,
};