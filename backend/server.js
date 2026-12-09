import "dotenv/config";
import express from "express";
import cors from "cors";
import { connectDB } from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";

const requiredEnv = ["MONGO_URI", "JWT_SECRET", "CLIENT_URL", "SMTP_HOST", "SMTP_USER", "SMTP_PASS"];
const missing = requiredEnv.filter((key) => !process.env[key]);
if (missing.length) {
  console.error(`Missing environment variables: ${missing.join(", ")}`);
  process.exit(1);
}

const app = express();
app.use(cors({ origin: process.env.CLIENT_URL, methods: ["GET", "POST"], allowedHeaders: ["Content-Type", "Authorization"] }));
app.use(express.json({ limit: "10kb" }));

app.get("/", (_req, res) => res.json({ message: "MERN Auth API is running." }));
app.use("/api/auth", authRoutes);

const PORT = process.env.PORT || 5000;
await connectDB();
app.listen(PORT, () => console.log(`Server running at http://localhost:${PORT}`));
