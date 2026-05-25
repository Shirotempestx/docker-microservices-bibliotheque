const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const bookRoutes = require("./routes/bookRoutes");
const { startConsumer } = require("./rabbitmq/consumer");

const app = express();
const port = process.env.PORT || 3002;
const mongoUri = process.env.MONGO_URI;
const jwtSecret = process.env.JWT_SECRET;
const rabbitmqUrl = process.env.RABBITMQ_URL;

if (!mongoUri) {
  console.error("MONGO_URI is required");
  process.exit(1);
}

if (!jwtSecret) {
  console.error("JWT_SECRET is required");
  process.exit(1);
}

if (!rabbitmqUrl) {
  console.error("RABBITMQ_URL is required");
  process.exit(1);
}

app.use(cors({ origin: "*" }));
app.use(express.json({ limit: "10kb" }));

app.get("/health", (req, res) => {
  res.status(200).json({ status: "ok" });
});

app.use("/api/books", bookRoutes);

app.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});

app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.statusCode || 500).json({ message: err.message || "Server error" });
});

mongoose
  .connect(mongoUri)
  .then(() => {
    app.listen(port, () => {
      console.log(`Book service listening on port ${port}`);
    });

    startConsumer(rabbitmqUrl).catch((err) => {
      console.error("Failed to start RabbitMQ consumer", err);
    });
  })
  .catch((err) => {
    console.error("MongoDB connection failed", err);
    process.exit(1);
  });
