import express from "express";
import cors from "cors";
import contentRoutes from "./routes/content";

const app = express();
app.use(cors());
app.use(express.json());

// Routes
app.use("/api", contentRoutes);

const PORT = process.env.PORT || 5001;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));