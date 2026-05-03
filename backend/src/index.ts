import { createApp } from "./createApp";
import dotenv from "dotenv";

dotenv.config();
const PORT = process.env.PORT || 3000;

const startServer = async () => {
  try {
    const app = await createApp();
    app.listen(PORT, () => {
      console.log(`🚀 Server ready at http://localhost:${PORT}`);
    });
  } catch (err) {
    console.log("💥 Failed to start server:", err);
    process.exit(1);
  }
};

startServer();
