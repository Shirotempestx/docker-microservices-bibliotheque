const amqp = require("amqplib");
const Book = require("../models/Book");

const QUEUES = ["book_borrowed", "book_returned"];
let reconnecting = false;

const updateAvailability = async (queue, payload) => {
  const bookId = payload.bookId;
  if (!bookId) {
    throw new Error("bookId is required in event payload");
  }

  const isAvailable = queue === "book_returned";
  const result = await Book.findByIdAndUpdate(
    bookId,
    { isAvailable },
    { new: true }
  );

  if (!result) {
    console.warn(`Book not found for event ${queue}: ${bookId}`);
  }
};

const handleMessage = async (queue, msg, channel) => {
  if (!msg) {
    return;
  }

  try {
    const payload = JSON.parse(msg.content.toString());
    await updateAvailability(queue, payload);
    channel.ack(msg);
  } catch (err) {
    console.error(`Failed to process ${queue} message`, err);
    channel.nack(msg, false, false);
  }
};

const connectWithRetry = async (url, attempt = 1) => {
  try {
    const connection = await amqp.connect(url);
    const channel = await connection.createChannel();

    connection.on("close", () => {
      if (reconnecting) {
        return;
      }
      reconnecting = true;
      console.error("RabbitMQ connection closed. Reconnecting...");
      setTimeout(() => {
        reconnecting = false;
        connectWithRetry(url).catch(() => {});
      }, 5000);
    });

    connection.on("error", (err) => {
      console.error("RabbitMQ connection error", err);
    });

    await channel.prefetch(10);

    for (const queue of QUEUES) {
      await channel.assertQueue(queue, { durable: true });
      await channel.consume(queue, (msg) => handleMessage(queue, msg, channel), {
        noAck: false
      });
    }

    console.log("RabbitMQ consumer started");
    return { connection, channel };
  } catch (err) {
    const delay = Math.min(30000, 2000 * attempt);
    console.error(`RabbitMQ connect failed (attempt ${attempt})`, err);
    setTimeout(() => {
      connectWithRetry(url, attempt + 1).catch(() => {});
    }, delay);
    return null;
  }
};

const startConsumer = async (url) => {
  await connectWithRetry(url);
};

module.exports = {
  startConsumer
};
