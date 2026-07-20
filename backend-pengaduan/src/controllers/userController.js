const bcrypt = require("bcrypt");
const db = require("../config/database");

const getUsers = (req, res) => {
  const query = `
  SELECT
    id,
    name,
    email,
    role,
    profile_picture,
    created_at,
    updated_at
  FROM users
  ORDER BY id DESC
`;

  db.query(query, (err, results) => {
    if (err) {
      return res.status(500).json({
        message: "Gagal mengambil data user",
        error: err.message,
      });
    }

    return res.json({
      message: "Data user berhasil diambil",
      data: results,
    });
  });
};

const getUserById = (req, res) => {
  const { id } = req.params;

  const query = `
  SELECT
    id,
    name,
    email,
    role,
    profile_picture,
    created_at,
    updated_at
  FROM users
  WHERE id = ?
`;

  db.query(query, [id], (err, results) => {
    if (err) {
      return res.status(500).json({
        message: "Gagal mengambil detail user",
        error: err.message,
      });
    }

    if (results.length === 0) {
      return res.status(404).json({
        message: "User tidak ditemukan",
      });
    }

    return res.json({
      message: "Detail user berhasil diambil",
      data: results[0],
    });
  });
};

const createUser = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    const allowedRoles = ["user", "admin", "super_admin"];

    if (!name || !email || !password || !role) {
      return res.status(400).json({
        message: "Name, email, password, dan role wajib diisi",
      });
    }

    if (!allowedRoles.includes(role)) {
      return res.status(400).json({
        message: "Role harus user, admin, atau super_admin",
      });
    }

    const checkEmailQuery = "SELECT * FROM users WHERE email = ?";

    db.query(checkEmailQuery, [email], async (err, results) => {
      if (err) {
        return res.status(500).json({
          message: "Gagal cek email",
          error: err.message,
        });
      }

      if (results.length > 0) {
        return res.status(400).json({
          message: "Email sudah digunakan",
        });
      }

      const hashedPassword = await bcrypt.hash(password, 10);

      const insertQuery = `
        INSERT INTO users (name, email, password, role)
        VALUES (?, ?, ?, ?)
      `;

      db.query(
        insertQuery,
        [name, email, hashedPassword, role],
        (err, result) => {
          if (err) {
            return res.status(500).json({
              message: "Gagal membuat user",
              error: err.message,
            });
          }

          return res.status(201).json({
            message: "User berhasil dibuat",
            data: {
              id: result.insertId,
              name,
              email,
              role,
            },
          });
        },
      );
    });
  } catch (error) {
    return res.status(500).json({
      message: "Terjadi kesalahan server",
      error: error.message,
    });
  }
};

const updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, password, role } = req.body;

    const allowedRoles = ["user", "admin", "super_admin"];

    if (!name || !email || !role) {
      return res.status(400).json({
        message: "Name, email, dan role wajib diisi",
      });
    }

    if (!allowedRoles.includes(role)) {
      return res.status(400).json({
        message: "Role harus user, admin, atau super_admin",
      });
    }

    const checkUserQuery = "SELECT * FROM users WHERE id = ?";

    db.query(checkUserQuery, [id], async (err, results) => {
      if (err) {
        return res.status(500).json({
          message: "Gagal cek user",
          error: err.message,
        });
      }

      if (results.length === 0) {
        return res.status(404).json({
          message: "User tidak ditemukan",
        });
      }

      const currentUser = results[0];

      const finalPassword = password
        ? await bcrypt.hash(password, 10)
        : currentUser.password;

      const updateQuery = `
        UPDATE users
        SET name = ?, email = ?, password = ?, role = ?
        WHERE id = ?
      `;

      db.query(updateQuery, [name, email, finalPassword, role, id], (err) => {
        if (err) {
          return res.status(500).json({
            message: "Gagal update user",
            error: err.message,
          });
        }

        return res.json({
          message: "User berhasil diupdate",
          data: {
            id,
            name,
            email,
            role,
          },
        });
      });
    });
  } catch (error) {
    return res.status(500).json({
      message: "Terjadi kesalahan server",
      error: error.message,
    });
  }
};

const deleteUser = (req, res) => {
  const { id } = req.params;

  if (Number(id) === req.user.id) {
    return res.status(400).json({
      message: "Tidak bisa menghapus akun sendiri",
    });
  }

  const query = "DELETE FROM users WHERE id = ?";

  db.query(query, [id], (err, result) => {
    if (err) {
      return res.status(500).json({
        message: "Gagal hapus user",
        error: err.message,
      });
    }

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: "User tidak ditemukan",
      });
    }

    return res.json({
      message: "User berhasil dihapus",
    });
  });
};

const uploadProfilePicture = (req, res) => {
  const userId = req.user.id;

  if (!req.file) {
    return res.status(400).json({
      message: "Foto profil wajib dipilih",
    });
  }

  const profilePicture = req.file.filename;

  const query = `
    UPDATE users
    SET profile_picture = ?
    WHERE id = ?
  `;

  db.query(query, [profilePicture, userId], (err) => {
    if (err) {
      return res.status(500).json({
        message: "Gagal upload foto profil",
        error: err.message,
      });
    }

    return res.json({
      message: "Foto profil berhasil diperbarui",
      data: {
        profile_picture: profilePicture,
      },
    });
  });
};

const getUserProfile = (req, res) => {
  const { id } = req.params;

  const query = `
    SELECT
      u.id,
      u.name,
      u.email,
      u.profile_picture,
      u.created_at,

      COUNT(r.id) AS total_reports,

      SUM(
        CASE
          WHEN r.status = 'approved'
          THEN 1
          ELSE 0
        END
      ) AS approved_reports,

      SUM(
        CASE
          WHEN r.status = 'pending'
          THEN 1
          ELSE 0
        END
      ) AS pending_reports,

      SUM(
        CASE
          WHEN r.status = 'rejected'
          THEN 1
          ELSE 0
        END
      ) AS rejected_reports,
(
  SELECT COUNT(*)
  FROM report_followers rf
  JOIN reports rr
    ON rr.id = rf.report_id
  WHERE rr.user_id = u.id
) AS total_followers

    FROM users u

    LEFT JOIN reports r
      ON r.user_id = u.id

    WHERE u.id = ?

    GROUP BY u.id
  `;

  db.query(query, [id], (err, results) => {
    if (err) {
      return res.status(500).json({
        message: "Gagal mengambil profile user",
        error: err.message,
      });
    }

    if (results.length === 0) {
      return res.status(404).json({
        message: "User tidak ditemukan",
      });
    }

    return res.json({
      data: results[0],
    });
  });
};

module.exports = {
  getUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
  uploadProfilePicture,
  getUserProfile,
};
