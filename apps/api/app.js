const express = require('express');
const cors = require('cors');
const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./config/swagger');
const app = express();
app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN?.split(',') || [
      'http://127.0.0.1:3000',
      'http://localhost:3000',
    ],
  }),
);
app.use(express.json({ limit: '100kb' }));
app.get('/', (req, res) => res.json({ ok: true }));
app.use('/api/auth', require('./routes/auth.routes'));
app.use('/api/organizations', require('./routes/organization.routes'));
for (const resource of ['doctor', 'service', 'department', 'specialty', 'schedule']) {
  app.use('/api/organizations', require(`./routes/${resource}.routes`));
}
for (const resource of ['appointment', 'notification', 'patient', 'doctor', 'specialty']) {
  app.use(
    `/api/${resource === 'specialty' ? 'specialties' : `${resource}s`}`,
    require(`./routes/${resource}.routes`),
  );
}
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.use((req, res) => res.status(404).json({ message: 'Endpoint not found' }));
app.use((err, req, res, next) => {
  console.error(err);
  const status =
    err.status ||
    (err.name === 'ValidationError' || err.name === 'CastError' || err.code === 11000 ? 400 : 500);
  res.status(status).json({ message: status === 500 ? 'Server error' : err.message });
});
module.exports = app;
