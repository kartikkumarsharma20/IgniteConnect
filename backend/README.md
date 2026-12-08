# IgniteHub Backend

Node.js + Express.js + MongoDB + Socket.IO backend for **IgniteHub** (Academy Community & Project Collaboration Platform).

## Quick Start

1. Install dependencies:
   ```bash
   npm install
   ```
2. Configure `.env` (copy from `.env.example` and set `MONGO_URI` and `JWT_SECRET`).
3. (Optional) Seed sample users/data:
   ```bash
   npm run seed
   ```
4. Run development server:
   ```bash
   npm run dev
   ```
5. Open Swagger API Documentation:
   `http://localhost:5000/api/docs`

## Architecture

`Route -> Middleware (Auth / Role / Validation / Upload) -> Controller -> Service -> Mongoose Model -> MongoDB`
