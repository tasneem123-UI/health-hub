require('dotenv').config();
const connectDB = require('./config/db');
const app = require('./app');
async function start() {
  if (!process.env.JWT_SECRET || !process.env.MONGO_URI) {
    throw new Error('Set MONGO_URI and JWT_SECRET in apps/api/.env before starting the API');
  }
  await connectDB();
  const port = process.env.PORT || 5000;
  app.listen(port, () => {
    console.log(`API: http://localhost:${port}`);
    console.log(`Swagger: http://localhost:${port}/api-docs`);
  });
}
start().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
