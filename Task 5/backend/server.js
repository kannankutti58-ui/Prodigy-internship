const express = require("express");
const fs = require("fs");
const bcrypt = require("bcrypt");
const multer = require("multer");
const cors = require("cors");
const path = require("path");

const app = express();
app.use(cors());
app.use(express.json());
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "uploads/"),
  filename: (req, file, cb) => cb(null, Date.now() + "-" + file.originalname)
});
const upload = multer({ storage });

if (!fs.existsSync("data")) fs.mkdirSync("data");
if (!fs.existsSync("data/users.json")) fs.writeFileSync("data/users.json", "[]");
if (!fs.existsSync("data/posts.json")) fs.writeFileSync("data/posts.json", "[]");
if (!fs.existsSync("uploads")) fs.mkdirSync("uploads");

app.post("/api/register", async (req, res) => {
  const { username, email, password } = req.body;
  const users = JSON.parse(fs.readFileSync("data/users.json"));
  if (users.find(u => u.email === email)) return res.status(400).json({ message: "Email exists" });
  const hashedPassword = await bcrypt.hash(password, 10);
  const newUser = { id: Date.now(), username, email, password: hashedPassword };
  users.push(newUser);
  fs.writeFileSync("data/users.json", JSON.stringify(users, null, 2));
  res.json({ message: "User registered", user: newUser });
});

app.post("/api/login", async (req, res) => {
  const { email, password } = req.body;
  const users = JSON.parse(fs.readFileSync("data/users.json"));
  const user = users.find(u => u.email === email);
  if (!user) return res.status(400).json({ message: "Invalid email or password" });
  const match = await bcrypt.compare(password, user.password);
  if (!match) return res.status(400).json({ message: "Invalid email or password" });
  res.json({ message: "Login successful", user });
});

app.post("/api/posts", upload.array("media"), (req, res) => {
  const { userId, content, tags } = req.body;
  const posts = JSON.parse(fs.readFileSync("data/posts.json"));
  const newPost = {
    id: Date.now(),
    userId: parseInt(userId),
    content,
    media: req.files ? req.files.map(f => "uploads/" + f.filename) : [],
    tags: tags ? tags.split(",") : [],
    likes: [],
    comments: []
  };
  posts.push(newPost);
  fs.writeFileSync("data/posts.json", JSON.stringify(posts, null, 2));
  res.json(newPost);
});

app.get("/api/posts", (req, res) => {
  const posts = JSON.parse(fs.readFileSync("data/posts.json"));
  res.json(posts.sort((a, b) => b.id - a.id));
});

app.post("/api/updatePost", (req, res) => {
  const { post, allPosts } = req.body;
  fs.writeFileSync("data/posts.json", JSON.stringify(allPosts, null, 2));
  res.json({ message: "Post updated" });
});

app.listen(5000, () => console.log("Server running on http://localhost:5000"));
