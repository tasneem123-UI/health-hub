require("dotenv").config();
const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");
const swaggerUi = require("swagger-ui-express");
const swaggerSpec = require("./config/swagger");

const app = express();
app.use(cors());
app.use(express.json());
connectDB();

app.get("/", (req, res) => res.json({ ok: true }));

// Routes
app.use("/api/auth", require("./routes/auth.routes"));
app.use("/api/organizations", require("./routes/organization.routes"));
app.use("/api/organizations", require("./routes/doctor.routes"));
app.use("/api/organizations", require("./routes/service.routes"));
app.use("/api/organizations", require("./routes/department.routes"));     // جديد
app.use("/api/organizations", require("./routes/specialty.routes"));      // جديد
app.use("/api/organizations", require("./routes/schedule.routes"));
app.use("/api/appointments", require("./routes/appointment.routes"));
app.use("/api/notifications", require("./routes/notification.routes"));
app.use("/api/patients", require("./routes/patient.routes"));
app.use("/api/doctors", require("./routes/doctor.routes"));
app.use("/api/specialties", require("./routes/specialty.routes"));
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));
// Error handler
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ message: "Server error" });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server on ${PORT}`);
  console.log(`Swagger UI: http://localhost:${PORT}/api-docs`);
});