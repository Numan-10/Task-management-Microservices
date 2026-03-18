const bodyParser = require("body-parser");
const express = require("express");
const mongoose = require("mongoose");
const amqp = require("amqplib");
const app = express();

const port = process.env.PORT || 3003;
const mongoUrl = process.env.MONGO_URL || "mongodb://mongo:27017/tasks";
const rabbitmqUrl = process.env.RABBITMQ_URL || "amqp://rabbitmq";
const rabbitmqRetryDelayMs = 5000;

let channel;
let connection;
let isConnectingRabbitMq = false;

app.use(bodyParser.json());
mongoose
  .connect(mongoUrl)
  .then(() => {
    console.log("Connected");
  })
  .catch((err) => {
    console.log(err);
  });

const TaskSchema = mongoose.Schema({
  title: String,
  description: String,
});
const Task = mongoose.model("Task", TaskSchema);

app.get("/", (req, res) => {
  res.send("Hello Tasks!");
});

app.get("/health", (req, res) => {
  return res.status(200).json({
    service: "task-service",
    rabbitmqConnected: Boolean(channel),
  });
});

app.get("/Task", async (req, res) => {
  try {
    const allTasks = await Task.find();
    return res.status(200).json({ Tasks: allTasks });
  } catch (error) {
    console.error(error);
  }
});
app.post("/Task", async (req, res) => {
  try {
    const { title, description } = req.body;
    const newTask = new Task({ title, description });
    await newTask.save();
    const message = { taskid: newTask._id, title };
    if (!channel) {
      return res.status(503).json({ error: "RabbitMQ not connected" });
    }
    channel.sendToQueue("task_created", Buffer.from(JSON.stringify(message)), {
      persistent: true,
    });
    return res.status(201).json(newTask);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Internal Server Error" });
  }
});

async function connectRabbitmqWithRetry() {
  if (channel || isConnectingRabbitMq) {
    return;
  }

  isConnectingRabbitMq = true;

  while (!channel) {
    try {
      connection = await amqp.connect(rabbitmqUrl);
      channel = await connection.createChannel();
      await channel.assertQueue("task_created", { durable: true });
      console.log("Connected to RabbitMQ");

      connection.on("close", () => {
        console.log("RabbitMQ connection closed. Retrying...");
        channel = undefined;
        connection = undefined;
        isConnectingRabbitMq = false;
        setTimeout(connectRabbitmqWithRetry, rabbitmqRetryDelayMs);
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
  console.log(`Example app listening on port ${port}`);
  connectRabbitmqWithRetry();
});
