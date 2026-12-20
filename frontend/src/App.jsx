import React,{ useEffect, useMemo, useState } from "react";
import { api } from "./api";
import { Check, Circle, ClipboardList, CalendarDays, Plus, Search, LogOut, Pencil, Trash2, X, ListTodo, CheckCircle2, AlertCircle } from "lucide-react";

const emptyForm = { title: "", description: "", dueDate: "" };

function App() {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);
  const [authMode, setAuthMode] = useState("login");
  const [authForm, setAuthForm] = useState({ name: "", email: "", password: "" });
  const [tasks, setTasks] = useState([]);
  const [loadingTasks, setLoadingTasks] = useState(false);
  const [saving, setSaving] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [notice, setNotice] = useState(null);
  const [authBusy, setAuthBusy] = useState(false);

  const notify = (message, type = "success") => {
    setNotice({ message, type });
    window.setTimeout(() => setNotice(null), 3500);
  };

  useEffect(() => {
    api("/auth/me")
      .then(data => { setUser(data.user); })
      .catch(() => { setUser(null); })
      .finally(() => setChecking(false));
  }, []);

  useEffect(() => {
    if (!user) return;
    setLoadingTasks(true);
    api("/tasks")
      .then(data => setTasks(data.tasks || []))
      .catch(error => notify(error.message, "error"))
      .finally(() => setLoadingTasks(false));
  }, [user]);

  const counts = useMemo(() => ({
    all: tasks.length,
    active: tasks.filter(t => !t.isCompleted).length,
    completed: tasks.filter(t => t.isCompleted).length
  }), [tasks]);

  const visibleTasks = useMemo(() => tasks.filter(task => {
    const matchesFilter = filter === "all" || (filter === "active" && !task.isCompleted) || (filter === "completed" && task.isCompleted);
    const matchesSearch = `${task.title} ${task.description}`.toLowerCase().includes(search.toLowerCase());
    return matchesFilter && matchesSearch;
  }), [tasks, filter, search]);

  const submitAuth = async event => {
    event.preventDefault();
    setAuthBusy(true);
    try {
      const endpoint = authMode === "login" ? "/auth/login" : "/auth/signup";
      const data = await api(endpoint, { method: "POST", body: authForm });
      setUser(data.user);
      setAuthForm({ name: "", email: "", password: "" });
      notify(authMode === "login" ? "Welcome back!" : "Account created successfully.");
    } catch (error) { notify(error.message, "error"); }
    finally { setAuthBusy(false); }
  };

  const logout = async () => {
    try { await api("/auth/logout", { method: "POST" }); }
    catch (error) { notify(error.message, "error"); }
    setUser(null);
    setTasks([]);
  };

  const openAdd = () => {
    setEditingId(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEdit = task => {
    setEditingId(task._id);
    setForm({
      title: task.title,
      description: task.description || "",
      dueDate: task.dueDate ? new Date(task.dueDate).toISOString().slice(0, 10) : ""
    });
    setModalOpen(true);
  };

  const saveTask = async event => {
    event.preventDefault();
    setSaving(true);
    try {
      const body = { ...form, dueDate: form.dueDate || null };
      if (editingId) {
        const data = await api(`/tasks/${editingId}`, { method: "PUT", body });
        setTasks(current => current.map(task => task._id === editingId ? data.task : task));
        notify("Task updated.");
      } else {
        const data = await api("/tasks", { method: "POST", body });
        setTasks(current => [data.task, ...current]);
        notify("Task added.");
      }
      setModalOpen(false);
      setForm(emptyForm);
    } catch (error) { notify(error.message, "error"); }
    finally { setSaving(false); }
  };

  const toggleComplete = async task => {
    try {
      const data = await api(`/tasks/${task._id}/complete`, {
        method: "PATCH", body: { isCompleted: !task.isCompleted }
      });
      setTasks(current => current.map(item => item._id === task._id ? data.task : item));
    } catch (error) { notify(error.message, "error"); }
  };

  const deleteTask = async task => {
    if (!window.confirm(`Delete "${task.title}"?`)) return;
    try {
      await api(`/tasks/${task._id}`, { method: "DELETE" });
      setTasks(current => current.filter(item => item._id !== task._id));
      notify("Task deleted.");
    } catch (error) { notify(error.message, "error"); }
  };

  if (checking) return <div className="center-screen"><div className="spinner" /><p>Checking your session...</p></div>;

  if (!user) return (
    <main className="auth-page">
      <section className="auth-card">
        <div className="brand"><span className="brand-mark"><ListTodo size={23} /></span><span>taskly</span></div>
        <div className="auth-heading">
          <p className="eyebrow">YOUR PERSONAL WORKSPACE</p>
          <h1>{authMode === "login" ? "Welcome back." : "Create your account."}</h1>
          <p>{authMode === "login" ? "Log in to pick up where you left off." : "A clearer day starts with a simple plan."}</p>
        </div>
        <form className="auth-form" onSubmit={submitAuth}>
          {authMode === "signup" && <label>Your name<input required maxLength="60" value={authForm.name} onChange={e => setAuthForm({ ...authForm, name: e.target.value })} placeholder="Your name" /></label>}
          <label>Email address<input required type="email" value={authForm.email} onChange={e => setAuthForm({ ...authForm, email: e.target.value })} placeholder="you@example.com" /></label>
          <label>Password<input required minLength="8" type="password" value={authForm.password} onChange={e => setAuthForm({ ...authForm, password: e.target.value })} placeholder="At least 8 characters" /></label>
          <button className="primary full" disabled={authBusy}>{authBusy ? "Please wait..." : authMode === "login" ? "Log in" : "Create account"}</button>
        </form>
        <p className="switch-auth">{authMode === "login" ? "New to Taskly?" : "Already have an account?"} <button onClick={() => setAuthMode(authMode === "login" ? "signup" : "login")}>{authMode === "login" ? "Create an account" : "Log in"}</button></p>
        <p className="auth-foot">Your tasks stay connected to your account.</p>
      </section>
      {notice && <div className={`toast ${notice.type}`}><AlertCircle size={17} />{notice.message}</div>}
    </main>
  );

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand"><span className="brand-mark"><ListTodo size={23} /></span><span>taskly</span></div>
        <div className="side-label">WORKSPACE</div>
        <button className={`nav-item ${filter === "all" ? "selected" : ""}`} onClick={() => setFilter("all")}><ClipboardList size={18} /> All tasks <span>{counts.all}</span></button>
        <button className={`nav-item ${filter === "active" ? "selected" : ""}`} onClick={() => setFilter("active")}><Circle size={18} /> In progress <span>{counts.active}</span></button>
        <button className={`nav-item ${filter === "completed" ? "selected" : ""}`} onClick={() => setFilter("completed")}><CheckCircle2 size={18} /> Completed <span>{counts.completed}</span></button>
        <div className="sidebar-bottom">
          <div className="profile"><div className="avatar">{user.name?.charAt(0).toUpperCase()}</div><div className="profile-copy"><strong>{user.name}</strong><small>{user.email}</small></div></div>
          <button className="logout" onClick={logout}><LogOut size={17} /> Log out</button>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar"><div><span className="muted">WORKSPACE /</span> MY TASKS</div><div className="today"><CalendarDays size={16} /> {new Date().toLocaleDateString(undefined, { weekday: "short", month: "long", day: "numeric" })}</div></header>
        <section className="page-heading">
          <div><p className="eyebrow">LET'S MAKE TODAY COUNT</p><h1>Good to see you, {user.name.split(" ")[0]}.</h1><p className="subtitle">Keep your priorities clear and your momentum going.</p></div>
          <button className="primary add-button" onClick={openAdd}><Plus size={18} /> Add a task</button>
        </section>

        <section className="stats">
          <div className="stat-card"><span className="stat-icon purple"><ClipboardList size={19} /></span><div><small>Total tasks</small><strong>{counts.all}</strong></div></div>
          <div className="stat-card"><span className="stat-icon amber"><Circle size={19} /></span><div><small>In progress</small><strong>{counts.active}</strong></div></div>
          <div className="stat-card"><span className="stat-icon green"><CheckCircle2 size={19} /></span><div><small>Completed</small><strong>{counts.completed}</strong></div></div>
        </section>

        <section className="tasks-section">
          <div className="section-top"><div><h2>Your tasks</h2><p>One step at a time.</p></div><div className="search-box"><Search size={17} /><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search tasks..." /></div></div>
          <div className="filter-tabs">
            {["all", "active", "completed"].map(key => <button key={key} className={filter === key ? "active" : ""} onClick={() => setFilter(key)}>{key === "all" ? "All tasks" : key === "active" ? "In progress" : "Completed"} <span>{counts[key]}</span></button>)}
          </div>

          {loadingTasks ? <div className="task-grid">{[1,2,3].map(n => <div className="skeleton" key={n}><i /><i /><i /></div>)}</div> :
            visibleTasks.length ? <div className="task-grid">{visibleTasks.map(task => (
              <article className={`task-card ${task.isCompleted ? "done" : ""}`} key={task._id}>
                <div className="task-card-top"><button className={`check-button ${task.isCompleted ? "checked" : ""}`} aria-label={task.isCompleted ? "Mark as in progress" : "Mark as completed"} onClick={() => toggleComplete(task)}>{task.isCompleted && <Check size={16} />}</button><span className={`status ${task.isCompleted ? "status-done" : "status-open"}`}>{task.isCompleted ? "Completed" : "In progress"}</span><div className="task-actions"><button aria-label="Edit task" onClick={() => openEdit(task)}><Pencil size={16} /></button><button aria-label="Delete task" onClick={() => deleteTask(task)}><Trash2 size={16} /></button></div></div>
                <h3>{task.title}</h3><p className="task-description">{task.description || "No description added."}</p>
                <div className="task-date"><CalendarDays size={15} /> {task.dueDate ? `Due ${new Date(task.dueDate).toLocaleDateString()}` : "No due date"}</div>
              </article>
            ))}</div> : <div className="empty-state"><span><ClipboardList size={25} /></span><h3>{search ? "No matching tasks" : "Nothing on your list yet"}</h3><p>{search ? "Try a different search." : "Add your first task and make a start."}</p>{!search && <button className="primary" onClick={openAdd}><Plus size={17} /> Add your first task</button>}</div>}
        </section>
      </main>

      {modalOpen && <div className="modal-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) setModalOpen(false); }}><section className="modal"><div className="modal-header"><div><p className="eyebrow">{editingId ? "UPDATE DETAILS" : "NEW ITEM"}</p><h2>{editingId ? "Edit task" : "Add a task"}</h2></div><button className="icon-button" onClick={() => setModalOpen(false)} aria-label="Close"><X size={20} /></button></div><form onSubmit={saveTask} className="task-form"><label>Task title<input autoFocus required maxLength="100" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="What needs to get done?" /></label><label>Description<textarea maxLength="1000" rows="4" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="Add a few details..." /></label><label>Due date<input type="date" value={form.dueDate} onChange={e => setForm({ ...form, dueDate: e.target.value })} /></label><div className="modal-actions"><button type="button" className="secondary" onClick={() => setModalOpen(false)}>Cancel</button><button className="primary" disabled={saving}>{saving ? "Saving..." : editingId ? "Save changes" : "Create task"}</button></div></form></section></div>}
      {notice && <div className={`toast ${notice.type}`}><AlertCircle size={17} />{notice.message}</div>}
    </div>
  );
}

export default App;
