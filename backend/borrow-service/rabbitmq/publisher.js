const amqp = require("amqplib");

let connection = null;
let channel = null;
let rabbitUrl = null;
let connectPromise = null;

const connect = async () => {
  if (channel) {
    return channel;
  }

  if (!rabbitUrl) {
    throw new Error("RabbitMQ URL is not configured");
  }

  if (connectPromise) {
    return connectPromise;
  }

  connectPromise = amqp
    .connect(rabbitUrl)
    .then(async (conn) => {
      connection = conn;
      channel = await connection.createChannel();

      connection.on("close", () => {
        connection = null;
        channel = null;
        connectPromise = null;
        setTimeout(() => {
          connect().catch(() => {});
        }, 5000);
      });

      connection.on("error", (err) => {
        console.error("RabbitMQ connection error", err);
      });

      return channel;
    })
    .catch((err) => {
      connectPromise = null;
      throw err;
    });

  return connectPromise;
};

const initPublisher = async (url) => {
  rabbitUrl = url;
  await connect();
  console.log("RabbitMQ publisher ready");
};

const publishEvent = async (queue, payload) => {
  const channelInstance = await connect();
  await channelInstance.assertQueue(queue, { durable: true });
  const buffer = Buffer.from(JSON.stringify(payload));
  channelInstance.sendToQueue(queue, buffer, { persistent: true });
};

module.exports = {
  initPublisher,
  publishEvent
};
