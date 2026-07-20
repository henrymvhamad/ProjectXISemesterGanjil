const db = require("../config/database");

const bcrypt = require("bcryptjs");

const jwt = require("jsonwebtoken");

/*
|--------------------------------------------------------------------------
| REGISTER
|--------------------------------------------------------------------------
*/
const register = async (
  req,
  res
) => {
  try {
    const {
      name,
      email,
      password,
    } = req.body;

    /*
    |--------------------------------------------------------------------------
    | VALIDATION
    |--------------------------------------------------------------------------
    */
    if (
      !name ||
      !email ||
      !password
    ) {
      return res.status(400).json({
        message:
          "Semua field wajib diisi",
      });
    }

    /*
    |--------------------------------------------------------------------------
    | CHECK EMAIL
    |--------------------------------------------------------------------------
    */
    const checkQuery =
      "SELECT * FROM users WHERE email = ?";

    db.query(
      checkQuery,
      [email],
      async (err, results) => {
        if (err) {
          return res
            .status(500)
            .json({
              message:
                "Server error",
              error:
                err.message,
            });
        }

        if (
          results.length > 0
        ) {
          return res
            .status(400)
            .json({
              message:
                "Email sudah digunakan",
            });
        }

        /*
        |--------------------------------------------------------------------------
        | HASH PASSWORD
        |--------------------------------------------------------------------------
        */
        const hashedPassword =
          await bcrypt.hash(
            password,
            10
          );

        /*
        |--------------------------------------------------------------------------
        | INSERT USER
        |--------------------------------------------------------------------------
        */
        const insertQuery = `
          INSERT INTO users
          (name, email, password, role)
          VALUES (?, ?, ?, ?)
        `;

        db.query(
          insertQuery,
          [
            name,
            email,
            hashedPassword,
            "user",
          ],
          (err, result) => {
            if (err) {
              return res
                .status(500)
                .json({
                  message:
                    "Gagal register",
                  error:
                    err.message,
                });
            }

            return res
              .status(201)
              .json({
                message:
                  "Register berhasil",

                data: {
                  id: result.insertId,
                  name,
                  email,
                  role: "user",
                },
              });
          }
        );
      }
    );
  } catch (error) {
    return res.status(500).json({
      message:
        "Internal server error",
      error: error.message,
    });
  }
};

/*
|--------------------------------------------------------------------------
| LOGIN
|--------------------------------------------------------------------------
*/
const login = (req, res) => {
  const {
    email,
    password,
  } = req.body;

  /*
  |--------------------------------------------------------------------------
  | VALIDATION
  |--------------------------------------------------------------------------
  */
  if (!email || !password) {
    return res.status(400).json({
      message:
        "Email dan password wajib diisi",
    });
  }

  /*
  |--------------------------------------------------------------------------
  | CHECK USER
  |--------------------------------------------------------------------------
  */
  const query =
    "SELECT * FROM users WHERE email = ?";

  db.query(
    query,
    [email],
    async (err, results) => {
      if (err) {
        return res
          .status(500)
          .json({
            message:
              "Server error",
            error:
              err.message,
          });
      }

      if (
        results.length === 0
      ) {
        return res
          .status(404)
          .json({
            message:
              "User tidak ditemukan",
          });
      }

      const user =
        results[0];

      /*
      |--------------------------------------------------------------------------
      | CHECK PASSWORD
      |--------------------------------------------------------------------------
      */
      const isMatch =
        await bcrypt.compare(
          password,
          user.password
        );

      if (!isMatch) {
        return res
          .status(401)
          .json({
            message:
              "Password salah",
          });
      }

      /*
      |--------------------------------------------------------------------------
      | GENERATE TOKEN
      |--------------------------------------------------------------------------
      */
      const token =
        jwt.sign(
          {
            id: user.id,
            role: user.role,
          },
          process.env.JWT_SECRET,
          {
            expiresIn: "7d",
          }
        );

      /*
      |--------------------------------------------------------------------------
      | RESPONSE
      |--------------------------------------------------------------------------
      */
      return res.json({
        message:
          "Login berhasil",

        token,

        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          profile_picture:
            user.profile_picture,
        },
      });
    }
  );
};

module.exports = {
  register,
  login,
};