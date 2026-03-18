const bodyParser = require("body-parser");
const express = require("express");
const mongoose = require("mongoose");
const app = express();
const port = 3001;

app.use(bodyParser.json());
mongoose
  .connect("mongodb://mongo:27017/users")
  .then(() => {
    console.log("Connected");
  })
  .catch((err) => {
    console.log(err);
  });

const UserSchema = mongoose.Schema({
  name: String,
  email: String,
});
const User = mongoose.model("User", UserSchema);

app.get("/", (req, res) => {
  res.send("Hello Users!");
});
app.get("/User", async (req, res) => {
  try {
    const allUsers = await User.find();
    return res.status(200).json({ Users: allUsers });
  } catch (error) {
    console.error(error);
  }
});
app.post("/User", async (req, res) => {
  try {
    const { name, email } = req.body;
    const newUser = new User({ name, email });
    newUser.save();
    return res.status(201).json(newUser);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Internal Server Error" });
  }
});

app.listen(port, () => {
  console.log(`Example app listening on port ${port}`);
});
