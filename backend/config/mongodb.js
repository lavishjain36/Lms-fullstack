import mongoose from "mongoose";

const connectDB = async () => {
  mongoose.connection.on("connected", () => {
    console.log("Database Connected");
  });

  mongoose.connection.on("error", (err) => {
    console.error("DB error:", err.message);
  });

  mongoose.connection.on("disconnected", () => {
    console.log("Database Disconnected");
  });

  try {
    await mongoose.connect(process.env.MONGODB_URI, { dbName: "LMS" });
  } catch (err) {
    console.error("DB connection failed:", err.message);
    process.exit(1);
  }
};

export default connectDB;