import { useEffect, useState } from "react";
import axios from "axios";
import "./index.css";

const API = "http://localhost:5000/api";

function App() {
  const [page, setPage] = useState("login");
  const [loggedUser, setLoggedUser] = useState(null);

  const [users, setUsers] = useState([]);
  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);

  const [login, setLogin] = useState({ email: "", password: "" });

  const [signup, setSignup] = useState({
    name: "",
    email: "",
    password: "",
    role: "Admin",
  });

  const [project, setProject] = useState({
    title: "",
    description: "",
  });

  const [task, setTask] = useState({
    title: "",
    description: "",
    dueDate: "",
    projectId: "",
    userId: "",
  });

  const fetchData = async () => {
    const usersRes = await axios.get(`${API}/users`);
    const projectsRes = await axios.get(`${API}/projects`);
    const tasksRes = await axios.get(`${API}/tasks`);

    setUsers(usersRes.data);
    setProjects(projectsRes.data);
    setTasks(tasksRes.data);
  };

  useEffect(() => {
    if (loggedUser) {
      fetchData();
    }
  }, [loggedUser]);

  const signupUser = async (e) => {
    e.preventDefault();

    try {
      await axios.post(`${API}/auth/signup`, signup);
      alert("Signup successful. Please login.");
      setPage("login");
    } catch (error) {
      alert(error.response?.data?.message || "Signup failed");
    }
  };

  const loginUser = async (e) => {
    e.preventDefault();

    try {
      const res = await axios.post(`${API}/auth/login`, login);

      localStorage.setItem("token", res.data.token);
      setLoggedUser(res.data.user);
      setPage("dashboard");
    } catch (error) {
      alert(error.response?.data?.message || "Login failed");
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    setLoggedUser(null);
    setPage("login");
  };

  const createProject = async (e) => {
    e.preventDefault();

    try {
      await axios.post(`${API}/projects`, project);
      alert("Project created successfully");

      setProject({
        title: "",
        description: "",
      });

      fetchData();
    } catch (error) {
      alert("Project creation failed");
    }
  };

  const deleteProject = async (id) => {
    await axios.delete(`${API}/projects/${id}`);
    alert("Project deleted");
    fetchData();
  };

  const createTask = async (e) => {
    e.preventDefault();

    try {
      await axios.post(`${API}/tasks`, task);
      alert("Task assigned successfully");

      setTask({
        title: "",
        description: "",
        dueDate: "",
        projectId: "",
        userId: "",
      });

      fetchData();
    } catch (error) {
      alert(error.response?.data?.message || "Task creation failed");
    }
  };

  const updateStatus = async (id, status) => {
    await axios.put(`${API}/tasks/${id}`, { status });
    fetchData();
  };

  const deleteTask = async (id) => {
    await axios.delete(`${API}/tasks/${id}`);
    alert("Task deleted");
    fetchData();
  };

  if (page === "login") {
    return (
      <div className="auth-page">
        <form className="auth-card" onSubmit={loginUser}>
          <h1>Welcome Back</h1>
          <p>Login to manage your team tasks</p>

          <input
            placeholder="Email"
            onChange={(e) =>
              setLogin({
                ...login,
                email: e.target.value,
              })
            }
          />

          <input
            type="password"
            placeholder="Password"
            onChange={(e) =>
              setLogin({
                ...login,
                password: e.target.value,
              })
            }
          />

          <button>Login</button>

          <span>
            New here?{" "}
            <b onClick={() => setPage("signup")}>Create account</b>
          </span>
        </form>
      </div>
    );
  }

  if (page === "signup") {
    return (
      <div className="auth-page">
        <form className="auth-card" onSubmit={signupUser}>
          <h1>Create Account</h1>
          <p>Register as Admin or Member</p>

          <input
            placeholder="Name"
            onChange={(e) =>
              setSignup({
                ...signup,
                name: e.target.value,
              })
            }
          />

          <input
            placeholder="Email"
            onChange={(e) =>
              setSignup({
                ...signup,
                email: e.target.value,
              })
            }
          />

          <input
            type="password"
            placeholder="Password"
            onChange={(e) =>
              setSignup({
                ...signup,
                password: e.target.value,
              })
            }
          />

          <select
            onChange={(e) =>
              setSignup({
                ...signup,
                role: e.target.value,
              })
            }
          >
            <option>Admin</option>
            <option>Member</option>
          </select>

          <button>Signup</button>

          <span>
            Already registered?{" "}
            <b onClick={() => setPage("login")}>Login</b>
          </span>
        </form>
      </div>
    );
  }

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <h2>TaskFlow</h2>

        <button onClick={() => setPage("dashboard")}>Dashboard</button>
        <button onClick={() => setPage("users")}>Users</button>
        <button onClick={() => setPage("projects")}>Projects</button>
        <button onClick={() => setPage("tasks")}>Tasks</button>

        <button className="logout" onClick={logout}>
          Logout
        </button>
      </aside>

      <main className="main-content">
        <div className="topbar">
          <div>
            <h1>Team Task Manager</h1>
            <p>
              Welcome, {loggedUser?.name} — {loggedUser?.role}
            </p>
          </div>
        </div>

        {page === "dashboard" && (
          <>
            <div className="stats-grid">
              <div className="stat-card">
                <h3>{users.length}</h3>
                <p>Total Users</p>
              </div>

              <div className="stat-card">
                <h3>{projects.length}</h3>
                <p>Total Projects</p>
              </div>

              <div className="stat-card">
                <h3>{tasks.length}</h3>
                <p>Total Tasks</p>
              </div>

              <div className="stat-card">
                <h3>
                  {tasks.filter((t) => t.status === "Completed").length}
                </h3>
                <p>Completed</p>
              </div>
            </div>

            <div className="section-card">
              <h2>Recent Tasks</h2>

              {tasks.map((task) => (
                <div className="task-row" key={task.id}>
                  <div>
                    <h4>{task.title}</h4>
                    <p>
                      Assigned to: {task.User?.name || "No user"} | Project:{" "}
                      {task.Project?.title || "No project"}
                    </p>
                  </div>

                  <span
                    className={`badge ${task.status
                      .replace(" ", "")
                      .toLowerCase()}`}
                  >
                    {task.status}
                  </span>
                </div>
              ))}
            </div>
          </>
        )}

        {page === "users" && (
          <div className="section-card">
            <h2>Team Members</h2>

            {users.map((u) => (
              <div className="task-row" key={u.id}>
                <div>
                  <h4>{u.name}</h4>
                  <p>{u.email}</p>
                </div>

                <span className="badge completed">{u.role}</span>
              </div>
            ))}
          </div>
        )}

        {page === "projects" && (
          <div className="section-card">
            <h2>Create Project</h2>

            {loggedUser?.role === "Admin" && (
              <form className="form-grid" onSubmit={createProject}>
                <input
                  placeholder="Project title"
                  value={project.title}
                  onChange={(e) =>
                    setProject({
                      ...project,
                      title: e.target.value,
                    })
                  }
                />

                <input
                  placeholder="Project description"
                  value={project.description}
                  onChange={(e) =>
                    setProject({
                      ...project,
                      description: e.target.value,
                    })
                  }
                />

                <button>Create Project</button>
              </form>
            )}

            <h2>Project List</h2>

            <div className="cards-grid">
              {projects.map((p) => (
                <div className="mini-card" key={p.id}>
                  <h3>{p.title}</h3>
                  <p>{p.description}</p>

                  {loggedUser?.role === "Admin" && (
                    <button
                      className="delete-btn"
                      onClick={() => deleteProject(p.id)}
                    >
                      Delete
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {page === "tasks" && (
          <div className="section-card">
            {loggedUser?.role === "Admin" && (
              <>
                <h2>Create and Assign Task</h2>

                <form className="form-grid" onSubmit={createTask}>
                  <input
                    placeholder="Task title"
                    value={task.title}
                    onChange={(e) =>
                      setTask({
                        ...task,
                        title: e.target.value,
                      })
                    }
                  />

                  <input
                    placeholder="Description"
                    value={task.description}
                    onChange={(e) =>
                      setTask({
                        ...task,
                        description: e.target.value,
                      })
                    }
                  />

                  <input
                    type="date"
                    value={task.dueDate}
                    onChange={(e) =>
                      setTask({
                        ...task,
                        dueDate: e.target.value,
                      })
                    }
                  />

                  <select
                    value={task.projectId}
                    onChange={(e) =>
                      setTask({
                        ...task,
                        projectId: e.target.value,
                      })
                    }
                  >
                    <option value="">Select Project</option>

                    {projects.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.title}
                      </option>
                    ))}
                  </select>

                  <select
                    value={task.userId}
                    onChange={(e) =>
                      setTask({
                        ...task,
                        userId: e.target.value,
                      })
                    }
                  >
                    <option value="">Assign To User</option>

                    {users.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.name} - {u.role}
                      </option>
                    ))}
                  </select>

                  <button>Assign Task</button>
                </form>
              </>
            )}

            <h2>Task List</h2>

            {tasks.map((t) => (
              <div className="task-card" key={t.id}>
                <div>
                  <h3>{t.title}</h3>
                  <p>{t.description}</p>
                  <p>
                    Assigned to: {t.User?.name || "No user"} | Project:{" "}
                    {t.Project?.title || "No project"}
                  </p>
                </div>

                <div>
                  <select
                    value={t.status}
                    onChange={(e) => updateStatus(t.id, e.target.value)}
                  >
                    <option>Pending</option>
                    <option>In Progress</option>
                    <option>Completed</option>
                  </select>

                  {loggedUser?.role === "Admin" && (
                    <button
                      className="delete-btn"
                      onClick={() => deleteTask(t.id)}
                    >
                      Delete
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

export default App;