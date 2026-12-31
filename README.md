# Health Hub Backend

## Setup
1. `npm install`
2. Copy `.env.example` to `.env` and fill values
3. `npm run dev`

## Environment Variables
- `PORT=5000`
- `MONGO_URI=mongodb://127.0.0.1:27017/health_hub`
- `JWT_SECRET=change_this_secret`
- `JWT_EXPIRES=7d`

## API Documentation
http://localhost:5000/api-docs

## Tech Stack
- Node.js + Express
- MongoDB + Mongoose
- JWT Auth
- Swagger