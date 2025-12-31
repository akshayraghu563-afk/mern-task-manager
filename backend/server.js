require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const User = require('./models/User');
const Task = require('./models/Task');

const app = express();
app.use(express.json());
app.use(cors());

// Connect to MongoDB (Replace with your connection string if using Atlas)
mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/taskmanager')
.then(() => console.log("MongoDB Connected"))
.catch(err => console.log(err));

const JWT_SECRET = "supersecretkey123"; // In production, put this in .env

// --- MIDDLEWARE: Authenticate Token ---
const authenticateToken = (req, res, next) => {
  const token = req.headers['authorization'];
  if (!token) return res.sendStatus(401);
  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) return res.sendStatus(403);
    req.user = user;
    next();
  });
};

// --- ROUTES ---

// 1. AUTH: Register & Login 
app.post('/api/register', async (req, res) => {
  const { username, password } = req.body;
  const hashedPassword = await bcrypt.hash(password, 10);
  try {
    const user = await User.create({ username, password: hashedPassword });
    res.json(user);
  } catch (err) { res.status(400).json(err); }
});

app.post('/api/login', async (req, res) => {
  const { username, password } = req.body;
  const user = await User.findOne({ username });
  if (!user || !await bcrypt.compare(password, user.password)) {
    return res.status(400).send("Invalid credentials");
  }
  const token = jwt.sign({ id: user._id, username: user.username }, JWT_SECRET);
  res.json({ token, userId: user._id, username: user.username });
});

// Get all users (for assignment dropdown)
app.get('/api/users', authenticateToken, async (req, res) => {
  const users = await User.find({}, 'username _id');
  res.json(users);
});

// 2. TASKS: Create [cite: 10]
app.post('/api/tasks', authenticateToken, async (req, res) => {
  try {
    // Default assignment to self if not provided
    const taskData = { ...req.body, assignedTo: req.body.assignedTo || req.user.id };
    const task = await Task.create(taskData);
    res.json(task);
  } catch (err) { res.status(400).json(err); }
});

// 3. TASKS: List with Pagination & Filter [cite: 12, 19]
app.get('/api/tasks', authenticateToken, async (req, res) => {
  const { page = 1, limit = 5 } = req.query;
  try {
    // Only show tasks assigned to the logged-in user [cite: 19]
    const tasks = await Task.find({ assignedTo: req.user.id })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .exec();
    
    const count = await Task.countDocuments({ assignedTo: req.user.id });
    res.json({
      tasks,
      totalPages: Math.ceil(count / limit),
      currentPage: page
    });
  } catch (err) { res.status(500).json(err); }
});

// 4. TASKS: Update (Edit details, Status, Priority) [cite: 14, 16, 20]
app.put('/api/tasks/:id', authenticateToken, async (req, res) => {
  try {
    const updatedTask = await Task.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(updatedTask);
  } catch (err) { res.status(400).json(err); }
});

// 5. TASKS: Delete [cite: 15]
app.delete('/api/tasks/:id', authenticateToken, async (req, res) => {
  await Task.findByIdAndDelete(req.params.id);
  res.json({ message: "Task deleted" });
});

app.listen(5000, () => console.log("Server running on port 5000"));