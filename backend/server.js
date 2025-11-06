
import dotenv from "dotenv";
dotenv.config();


import express from "express";
import morgan from "morgan";
import cors from "cors";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url"; 


import auth0Routes from "./routes/auth0Routes.js";
import weatherRoutes from "./routes/weatherRoutes.js";


const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();


app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
    credentials: true,
  })
);

app.use(morgan("dev"));
app.use(express.json());

const dataFilePath = path.join(__dirname, "data.json");
if (!fs.existsSync(dataFilePath)) {
  fs.writeFileSync(dataFilePath, JSON.stringify([], null, 2));
}

app.use("/api/v1", weatherRoutes);
app.use("/api/v1/user/auth0", auth0Routes);


app.use((req, res) => {
  res.status(404).json({ message: "Path not found" });
});


app.use((err, req, res, next) => {
  console.error("err", err);
  res.status(500).json({ message: "Internal Server Error" });
});

const PORT = process.env.PORT || 9000;
app.listen(PORT, () => {
  console.log(`server running on http://localhost:${PORT}`);
});

