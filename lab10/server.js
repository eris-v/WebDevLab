require("dotenv").config();
const mongoose = require("mongoose");
const app = require("./app");

const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || process.env.MONGO_URL;

const databaseConnect = async () => {
  if (!MONGO_URI) {
    console.warn(
      "Warning: MONGO_URI is not set. Running without a database connection (/api/health is still available)."
    );
    return;
  }

  try {
    await mongoose.connect(MONGO_URI);
    console.log("Successful Connection to MongoDB");
  } catch (error) {
    console.error("Failed to connect to MongoDB:", error.message);
  }
};

// Bind to 0.0.0.0 so Docker containers and Railway can route traffic to the app
app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server is running on http://0.0.0.0:${PORT}`);
  console.log("Press Ctrl+C to stop the server");
});

databaseConnect();
