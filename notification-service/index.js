const express = require("express");
const amqplib = require("amqplib");

const app = express();
const port = process.env.PORT || 3002;
const rabbitmqUrl = process.env.RABBITMQ_URL || "amqp://rabbitmq";
const rabbitmqRetryDelayMs = 5000;

let channel;
let connection;
let isConnectingRabbitMq = false;

app.get("/", (req, res) => {
  res.send("Hello Notifications!");
});

app.get("/health", (req, res) => {
  return res.status(200).json({
    service: "notification-service",
    rabbitmqConnected: Boolean(channel),
  });
});

async function startConsumer() {
  if (channel || isConnectingRabbitMq) {
    return;
  }

  isConnectingRabbitMq = true;

  while (!channel) {
    try {
      connection = await amqplib.connect(rabbitmqUrl);
      channel = await connection.createChannel();
      await channel.assertQueue("task_created", { durable: true });
      console.log("Notification service is listening to task_created messages");

      channel.consume("task_created", (msg) => {
        if (!msg) {
          return;
        }

        try {
          const taskData = JSON.parse(msg.content.toString());
          console.log("Notification: New Task", taskData.title);
          console.log("Notification payload", taskData);
          channel.ack(msg);
        } catch (error) {
          console.log("Failed to process task_created message", error.message);
          channel.nack(msg, false, false);
        }
      });

      connection.on("close", () => {
        console.log("RabbitMQ connection closed. Retrying...");
        channel = undefined;
        connection = undefined;
        isConnectingRabbitMq = false;
        setTimeout(startConsumer, rabbitmqRetryDelayMs);
      });

      connection.on("error", (error) => {
        console.log("RabbitMQ connection Error", error.message);
      });

      isConnectingRabbitMq = false;
      return;
    } catch (error) {
      console.log("RabbitMQ connection Error", error.message);
      await new Promise((res) => setTimeout(res, rabbitmqRetryDelayMs));
    }
  }

  isConnectingRabbitMq = false;
}

app.listen(port, () => {
  console.log(`Notification service listening on port ${port}`);
  startConsumer();
});
