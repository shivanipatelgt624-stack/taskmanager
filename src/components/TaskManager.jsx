import React, { useEffect, useMemo, useState } from 'react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import './TaskManager.css'; // <-- Import the new CSS file

const STORAGE_KEY = 'task_manager_v1';
const sampleTasks = [
  { id: 1, title: 'Welcome — add your first task', notes: 'Tap edit to modify this task', due: null, priority: 'Medium', completed: false, createdAt: Date.now() },
];
const COLORS = ['#60a5fa', '#fca5a5'];

export default function TaskManager() {
  const [tasks, setTasks] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : sampleTasks;
    } catch (e) {
      console.error(e);
      return sampleTasks;
    }
  });

  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all');
  const [editing, setEditing] = useState(null);
  const [title, setTitle] = useState('');
  const [notes, setNotes] = useState('');
  const [priority, setPriority] = useState('Medium');

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  }, [tasks]);

  const completedCount = useMemo(() => tasks.filter(t => t.completed).length, [tasks]);
  const totalCount = tasks.length;
  const progress = totalCount === 0 ? 0 : Math.round((completedCount / totalCount) * 100);

  const filteredTasks = useMemo(() => {
    const q = query.trim().toLowerCase();
    return tasks.filter(t => {
      if (filter === 'active' && t.completed) return false;
      if (filter === 'completed' && !t.completed) return false;
      if (!q) return true;
      return t.title.toLowerCase().includes(q) || (t.notes || '').toLowerCase().includes(q);
    }).sort((a, b) => a.completed - b.completed);
  }, [tasks, filter, query]);

  function handleOpenNew() {
    setEditing(null);
    setTitle('');
    setNotes('');
    setPriority('Medium');
  }

  function handleOpenEdit(task) {
    setEditing(task.id);
    setTitle(task.title);
    setNotes(task.notes || '');
    setPriority(task.priority || 'Medium');
  }

  function handleSaveTask(e) {
    e.preventDefault();
    if (!title.trim()) return alert('Task title cannot be empty');

    if (editing) {
      setTasks(prev => prev.map(t => t.id === editing ? { ...t, title: title.trim(), notes, priority } : t));
    } else {
      const newTask = { id: Date.now(), title: title.trim(), notes, priority, completed: false, createdAt: Date.now() };
      setTasks(prev => [newTask, ...prev]);
    }
    handleOpenNew();
  }

  function handleToggleComplete(id) {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  }

  function handleRemoveTask(id) {
    if (!confirm('Are you sure you want to delete this task?')) return;
    setTasks(prev => prev.filter(t => t.id !== id));
  }

  function handleClearCompleted() {
    if (!confirm('Are you sure you want to remove all completed tasks?')) return;
    setTasks(prev => prev.filter(t => !t.completed));
  }
  
  const pieChartData = useMemo(() => [
    { name: 'Completed', value: completedCount },
    { name: 'Remaining', value: totalCount - completedCount },
  ], [completedCount, totalCount]);

  return (
    <div className="task-manager">
      <header className="task-manager-header">
        <h1>Task Manager</h1>
        <p>A simple client-side task management application.</p>
      </header>

      <main className="task-manager-main">
        <section className="left-column">
          <form onSubmit={handleSaveTask} className="task-form">
            <h2>{editing ? 'Edit Task' : 'Add a New Task'}</h2>
            <div className="form-grid">
              <div className="full-span">
                <label>Title</label>
                <input value={title} onChange={e => setTitle(e.target.value)} placeholder="What needs to be done?" />
              </div>
              <div className="two-span">
                <label>Notes</label>
                <input value={notes} onChange={e => setNotes(e.target.value)} placeholder="Optional notes..." />
              </div>
              <div>
                <label>Priority</label>
                <select value={priority} onChange={e => setPriority(e.target.value)}>
                  <option>High</option>
                  <option>Medium</option>
                  <option>Low</option>
                </select>
              </div>
            </div>
            <div className="form-actions">
              <button type="submit" className="btn btn-primary">{editing ? 'Save Changes' : 'Add Task'}</button>
              {editing && <button type="button" onClick={handleOpenNew} className="btn btn-secondary">Cancel</button>}
            </div>
          </form>

          <div className="task-controls">
            <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search tasks..." />
            <div className="btn-group">
                <select value={filter} onChange={e => setFilter(e.target.value)} className="btn">
                    <option value="all">All Tasks</option>
                    <option value="active">Active</option>
                    <option value="completed">Completed</option>
                </select>
                <button onClick={handleClearCompleted} className="btn btn-danger">Clear Completed</button>
            </div>
          </div>

          <div className="task-list">
            {filteredTasks.length === 0 ? (
              <p>No tasks found.</p>
            ) : (
              filteredTasks.map(task => (
                <article key={task.id} className={`task-card ${task.completed ? 'task-card--completed' : ''}`}>
                  <div className="task-card__main">
                    <input type="checkbox" checked={task.completed} onChange={() => handleToggleComplete(task.id)} />
                    <div>
                      <h3 className={`task-card__title ${task.completed ? 'task-card__title--completed' : ''}`}>{task.title}</h3>
                      {task.notes && <p className="task-card__notes">{task.notes}</p>}
                    </div>
                  </div>
                  <div className="task-card__actions">
                    <div className="btn-group">
                        <button onClick={() => handleOpenEdit(task)} className="btn">Edit</button>
                        <button onClick={() => handleRemoveTask(task.id)} className="btn">Delete</button>
                    </div>
                    <span className={`task-card__priority priority--${task.priority}`}>{task.priority}</span>
                  </div>
                </article>
              ))
            )}
          </div>
        </section>

        <aside className="right-column">
          <div className="progress-overview">
            <h2>Progress Overview</h2>
            <div className="progress-bar">
              <div className="progress-bar__inner" style={{ width: `${progress}%` }}></div>
            </div>
            <p className="progress-overview__text">{completedCount} of {totalCount} completed ({progress}%)</p>
            <div style={{ height: '12rem' }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={pieChartData} dataKey="value" innerRadius={40} outerRadius={60} paddingAngle={5}>
                    <Cell key="cell-0" fill={COLORS[1]} />
                    <Cell key="cell-1" fill={COLORS[0]} />
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </aside>
      </main>
    </div>
  );
}