const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { Sequelize, DataTypes } = require("sequelize");

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

const sequelize = new Sequelize({
  dialect: "sqlite",
  storage: "./database.sqlite",
});

const User = sequelize.define("User", {
  name: { type: DataTypes.STRING, allowNull: false },
  email: { type: DataTypes.STRING, unique: true, allowNull: false },
  password: { type: DataTypes.STRING, allowNull: false },
  role: { type: DataTypes.STRING, defaultValue: "Member" },
});

const Project = sequelize.define("Project", {
  title: DataTypes.STRING,
  description: DataTypes.STRING,
});

const Task = sequelize.define("Task", {
  title: DataTypes.STRING,
  description: DataTypes.STRING,
  status: {
    type: DataTypes.STRING,
    defaultValue: "Pending",
  },
  dueDate: DataTypes.DATE,
});

Project.hasMany(Task);
Task.belongsTo(Project);

User.hasMany(Task);
Task.belongsTo(User);

sequelize.sync();

app.get("/", (req, res) => {
  res.send("Backend Running");
});

app.post("/api/auth/signup", async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    if (!name || !email || !password || !role) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const existingUser = await User.findOne({ where: { email } });

    if (existingUser) {
      return res.status(400).json({ message: "User already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      role,
    });

    res.json({ message: "Signup successful", user });
  } catch (error) {
    res.status(500).json({
      message: "Signup failed",
      error: error.message,
    });
  }
});

app.post("/api/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ where: { email } });

    if (!user) {
      return res.status(400).json({ message: "User not found" });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(400).json({ message: "Invalid password" });
    }

    const token = jwt.sign(
      { id: user.id, role: user.role },
      process.env.JWT_SECRET
    );

    res.json({ token, user });
  } catch (error) {
    res.status(500).json({ message: "Login failed" });
  }
});

app.get("/api/users", async (req, res) => {
  const users = await User.findAll({
    attributes: ["id", "name", "email", "role"],
  });

  res.json(users);
});

app.get("/api/projects", async (req, res) => {
  const projects = await Project.findAll();
  res.json(projects);
});

app.post("/api/projects", async (req, res) => {
  const { title, description } = req.body;

  const project = await Project.create({
    title,
    description,
  });

  res.json(project);
});

app.delete("/api/projects/:id", async (req, res) => {
  try {
    await Task.destroy({
      where: {
        ProjectId: req.params.id,
      },
    });

    await Project.destroy({
      where: {
        id: req.params.id,
      },
    });

    res.json({ message: "Project deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Project delete failed" });
  }
});

app.get("/api/tasks", async (req, res) => {
  const tasks = await Task.findAll({
    include: [Project, User],
  });

  res.json(tasks);
});

app.post("/api/tasks", async (req, res) => {
  try {
    const { title, description, dueDate, projectId, userId } = req.body;

    if (!title || !description || !dueDate || !projectId || !userId) {
      return res.status(400).json({
        message: "All task fields are required",
      });
    }

    const task = await Task.create({
      title,
      description,
      dueDate,
      ProjectId: projectId,
      UserId: userId,
    });

    res.json(task);
  } catch (error) {
    res.status(500).json({
      message: "Task creation failed",
      error: error.message,
    });
  }
});

app.put("/api/tasks/:id", async (req, res) => {
  const { status } = req.body;

  const task = await Task.findByPk(req.params.id);

  if (!task) {
    return res.status(404).json({ message: "Task not found" });
  }

  task.status = status;
  await task.save();

  res.json(task);
});

app.delete("/api/tasks/:id", async (req, res) => {
  try {
    await Task.destroy({
      where: {
        id: req.params.id,
      },
    });

    res.json({ message: "Task deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Task delete failed" });
  }
});

app.get("/api/dashboard", async (req, res) => {
  const totalUsers = await User.count();
  const totalProjects = await Project.count();
  const totalTasks = await Task.count();

  const completedTasks = await Task.count({
    where: { status: "Completed" },
  });

  const pendingTasks = await Task.count({
    where: { status: "Pending" },
  });

  res.json({
    totalUsers,
    totalProjects,
    totalTasks,
    completedTasks,
    pendingTasks,
  });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});