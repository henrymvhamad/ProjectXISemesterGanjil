const db = require("../config/database");

const getCategories = (req, res) => {
  const query = "SELECT * FROM categories ORDER BY id DESC";

  db.query(query, (err, results) => {
    if (err) {
      return res.status(500).json({
        message: "Gagal mengambil data kategori",
        error: err.message,
      });
    }

    res.json({
      message: "Data kategori berhasil diambil",
      data: results,
    });
  });
};

const getCategoryById = (req, res) => {
  const { id } = req.params;

  const query = "SELECT * FROM categories WHERE id = ?";

  db.query(query, [id], (err, results) => {
    if (err) {
      return res.status(500).json({
        message: "Gagal mengambil detail kategori",
        error: err.message,
      });
    }

    if (results.length === 0) {
      return res.status(404).json({
        message: "Kategori tidak ditemukan",
      });
    }

    res.json({
      message: "Detail kategori berhasil diambil",
      data: results[0],
    });
  });
};

const createCategory = (req, res) => {
  const { name, description } = req.body;

  if (!name) {
    return res.status(400).json({
      message: "Nama kategori wajib diisi",
    });
  }

  const query = "INSERT INTO categories (name, description) VALUES (?, ?)";

  db.query(query, [name, description || null], (err, result) => {
    if (err) {
      return res.status(500).json({
        message: "Gagal membuat kategori",
        error: err.message,
      });
    }

    res.status(201).json({
      message: "Kategori berhasil dibuat",
      data: {
        id: result.insertId,
        name,
        description: description || null,
      },
    });
  });
};

const updateCategory = (req, res) => {
  const { id } = req.params;
  const { name, description } = req.body;

  if (!name) {
    return res.status(400).json({
      message: "Nama kategori wajib diisi",
    });
  }

  const query = "UPDATE categories SET name = ?, description = ? WHERE id = ?";

  db.query(query, [name, description || null, id], (err, result) => {
    if (err) {
      return res.status(500).json({
        message: "Gagal update kategori",
        error: err.message,
      });
    }

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: "Kategori tidak ditemukan",
      });
    }

    res.json({
      message: "Kategori berhasil diupdate",
      data: {
        id,
        name,
        description: description || null,
      },
    });
  });
};

const deleteCategory = (req, res) => {
  const { id } = req.params;

  const query = "DELETE FROM categories WHERE id = ?";

  db.query(query, [id], (err, result) => {
    if (err) {
      return res.status(500).json({
        message: "Gagal hapus kategori",
        error: err.message,
      });
    }

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: "Kategori tidak ditemukan",
      });
    }

    res.json({
      message: "Kategori berhasil dihapus",
    });
  });
};

module.exports = {
  getCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
};