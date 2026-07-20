const express = require("express");
const cors = require("cors");
require("dotenv").config();

const authRoutes = require("./routes/authRoutes");
const categoryRoutes = require("./routes/categoryRoutes");
const reportRoutes = require("./routes/reportRoutes");
const commentRoutes = require("./routes/commentRoutes");
const userRoutes = require("./routes/userRoutes");
const notificationRoutes = require("./routes/notificationRoutes");
const supportRoutes = require("./routes/supportRoutes");
const analyticsRoutes = require("./routes/analyticsRoutes");
const reportFollowerRoutes = require("./routes/reportFollowerRoutes");

const app = express();

/*
|--------------------------------------------------------------------------
| Middleware
|--------------------------------------------------------------------------
*/
app.use(
  cors({
    origin: ["http://localhost:3000", "http://localhost:8081"],
    credentials: true,
  }),
);

app.use(express.json());

/*
|--------------------------------------------------------------------------
| Static Folder
|--------------------------------------------------------------------------
*/
app.use("/uploads", express.static("uploads"));

/*
|--------------------------------------------------------------------------
| Default Route
|--------------------------------------------------------------------------
*/
app.get("/", (req, res) => {
  res.json({
    message: "API Sistem Pengaduan Masyarakat berjalan",
  });
});

/*
|--------------------------------------------------------------------------
| Routes
|--------------------------------------------------------------------------
*/
app.use("/api/auth", authRoutes);

app.use("/api/categories", categoryRoutes);

app.use("/api/reports", reportRoutes);

app.use("/api/report-followers", reportFollowerRoutes);

app.use("/api", commentRoutes);

app.use("/api/users", userRoutes);

app.use("/api", notificationRoutes);

app.use("/api", supportRoutes);

app.use("/api/analytics", analyticsRoutes);

/*
|--------------------------------------------------------------------------
| Server
|--------------------------------------------------------------------------
*/
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
