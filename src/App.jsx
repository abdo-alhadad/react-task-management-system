import { useEffect, useMemo, useState } from 'react';
import { COLUMNS, PEOPLE, PRIORITIES, SEED_TASKS } from './data.js';

const STORAGE_KEY = 'taskline.board.v1';

function loadTasks() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return SEED_TASKS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length ? parsed : SEED_TASKS;
  } catch {
    return SEED_TASKS;
  }
}

const personById = (id) => PEOPLE.find((p) => p.id === id) || PEOPLE[0];
const priorityById = (id) => PRIORITIES.find((p) => p.id === id) || PRIORITIES[1];

function initials(name) {
  return name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

function dueLabel(due) {
  if (!due) return null;
  const date = new Date(`${due}T00:00:00`);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const diff = Math.round((date - today) / 86400000);
  if (diff === 0) return { text: 'Today', state: 'soon' };
  if (diff === 1) return { text: 'Tomorrow', state: 'soon' };
  if (diff < 0) return { text: `${Math.abs(diff)}d overdue`, state: 'late' };
  return { text: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }), state: 'ok' };
}

function TaskCard({ task, onDragStart, onDelete }) {
  const person = personById(task.assignee);
  const priority = priorityById(task.priority);
  const due = dueLabel(task.due);

  return (
    <article
      className="task"
      draggable
      onDragStart={(event) => onDragStart(event, task.id)}
      aria-label={task.title}
    >
      <div className="task__top">
        <span className={`chip chip--${task.priority}`}>{priority.label}</span>
        {task.tag ? <span className="task__tag">{task.tag}</span> : null}
        <button type="button" className="task__delete" onClick={() => onDelete(task.id)} aria-label={`Delete ${task.title}`}>
          ×
        </button>
      </div>
      <h3 className="task__title">{task.title}</h3>
      <div className="task__meta">
        <span className="avatar" title={`${person.name} · ${person.role}`}>
          {initials(person.name)}
        </span>
        <span className="task__person">{person.name}</span>
        {due ? <span className={`due due--${due.state}`}>{due.text}</span> : null}
      </div>
    </article>
  );
}

function Column({ column, tasks, ...handlers }) {
  const [over, setOver] = useState(false);

  return (
    <section
      className={`column ${over ? 'is-over' : ''}`}
      onDragOver={(event) => {
        event.preventDefault();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(event) => {
        setOver(false);
        handlers.onDrop(event, column.id);
      }}
    >
      <header className="column__head">
        <h2>{column.title}</h2>
        <span className="column__count">{tasks.length}</span>
      </header>
      <p className="column__hint">{column.hint}</p>
      <div className="column__body">
        {tasks.map((task) => (
          <TaskCard key={task.id} task={task} onDragStart={handlers.onDragStart} onDelete={handlers.onDelete} />
        ))}
        {tasks.length === 0 ? <p className="column__empty">Drop a task here</p> : null}
      </div>
    </section>
  );
}

function TaskDialog({ onClose, onCreate }) {
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState('medium');
  const [assignee, setAssignee] = useState(PEOPLE[0].id);
  const [column, setColumn] = useState('backlog');
  const [due, setDue] = useState('');

  function submit(event) {
    event.preventDefault();
    if (!title.trim()) return;
    onCreate({ title: title.trim(), priority, assignee, column, due });
    onClose();
  }

  return (
    <div className="dialog-backdrop" onClick={onClose}>
      <form className="dialog" onClick={(event) => event.stopPropagation()} onSubmit={submit}>
        <h2>New task</h2>
        <label className="field">
          <span>Title</span>
          <input value={title} onChange={(event) => setTitle(event.target.value)} placeholder="What needs doing?" autoFocus />
        </label>
        <div className="field-row">
          <label className="field">
            <span>Priority</span>
            <select value={priority} onChange={(event) => setPriority(event.target.value)}>
              {PRIORITIES.map((option) => (
                <option key={option.id} value={option.id}>{option.label}</option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>Owner</span>
            <select value={assignee} onChange={(event) => setAssignee(event.target.value)}>
              {PEOPLE.map((person) => (
                <option key={person.id} value={person.id}>{person.name}</option>
              ))}
            </select>
          </label>
        </div>
        <div className="field-row">
          <label className="field">
            <span>Column</span>
            <select value={column} onChange={(event) => setColumn(event.target.value)}>
              {COLUMNS.map((item) => (
                <option key={item.id} value={item.id}>{item.title}</option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>Due date</span>
            <input type="date" value={due} onChange={(event) => setDue(event.target.value)} />
          </label>
        </div>
        <div className="dialog__actions">
          <button type="button" className="button button--ghost" onClick={onClose}>Cancel</button>
          <button type="submit" className="button button--primary">Add task</button>
        </div>
      </form>
    </div>
  );
}

export default function App() {
  const [tasks, setTasks] = useState(loadTasks);
  const [query, setQuery] = useState('');
  const [owner, setOwner] = useState('all');
  const [priority, setPriority] = useState('all');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [dragging, setDragging] = useState(null);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  }, [tasks]);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return tasks.filter((task) => {
      if (owner !== 'all' && task.assignee !== owner) return false;
      if (priority !== 'all' && task.priority !== priority) return false;
      if (needle && !task.title.toLowerCase().includes(needle)) return false;
      return true;
    });
  }, [tasks, query, owner, priority]);

  const stats = useMemo(() => {
    const done = tasks.filter((task) => task.column === 'done').length;
    const overdue = tasks.filter((task) => {
      const due = dueLabel(task.due);
      return due && due.state === 'late' && task.column !== 'done';
    }).length;
    return { total: tasks.length, done, overdue, open: tasks.length - done };
  }, [tasks]);

  function handleDrop(event, column) {
    event.preventDefault();
    const id = event.dataTransfer.getData('text/plain') || dragging;
    if (!id) return;
    setTasks((current) => current.map((task) => (task.id === id ? { ...task, column } : task)));
    setDragging(null);
  }

  function handleDragStart(event, id) {
    event.dataTransfer.setData('text/plain', id);
    event.dataTransfer.effectAllowed = 'move';
    setDragging(id);
  }

  function createTask(values) {
    setTasks((current) => [
      {
        id: `t${Date.now()}`,
        tag: 'New',
        ...values,
      },
      ...current,
    ]);
  }

  function deleteTask(id) {
    setTasks((current) => current.filter((task) => task.id !== id));
  }

  return (
    <div className="app">
      <header className="topbar">
        <div className="container topbar__inner">
          <div className="brand">
            <span className="brand__mark" aria-hidden="true" />
            <span className="brand__name">Taskline</span>
          </div>
          <nav className="topbar__nav" aria-label="Sections">
            <span className="is-active">Board</span>
            <span>Timeline</span>
            <span>Team</span>
          </nav>
          <button type="button" className="button button--primary" onClick={() => setDialogOpen(true)}>
            New task
          </button>
        </div>
      </header>

      <main className="container">
        <section className="hero">
          <div>
            <span className="eyebrow">Sprint 14 · this week</span>
            <h1>Everything the team is moving, in one board.</h1>
            <p className="hero__text">
              Drag cards between columns, filter by owner or priority, and the board keeps itself in
              your browser between visits.
            </p>
          </div>
          <dl className="stats">
            <div>
              <dt>Open</dt>
              <dd>{stats.open}</dd>
            </div>
            <div>
              <dt>Done</dt>
              <dd>{stats.done}</dd>
            </div>
            <div>
              <dt>Overdue</dt>
              <dd className={stats.overdue ? 'is-late' : ''}>{stats.overdue}</dd>
            </div>
          </dl>
        </section>

        <section className="toolbar" aria-label="Filters">
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search tasks"
            aria-label="Search tasks"
          />
          <select value={owner} onChange={(event) => setOwner(event.target.value)} aria-label="Filter by owner">
            <option value="all">Everyone</option>
            {PEOPLE.map((person) => (
              <option key={person.id} value={person.id}>{person.name}</option>
            ))}
          </select>
          <select value={priority} onChange={(event) => setPriority(event.target.value)} aria-label="Filter by priority">
            <option value="all">All priorities</option>
            {PRIORITIES.map((option) => (
              <option key={option.id} value={option.id}>{option.label}</option>
            ))}
          </select>
          <span className="toolbar__count">{filtered.length} of {tasks.length} tasks</span>
        </section>

        <div className="board">
          {COLUMNS.map((column) => (
            <Column
              key={column.id}
              column={column}
              tasks={filtered.filter((task) => task.column === column.id)}
              onDrop={handleDrop}
              onDragStart={handleDragStart}
              onDelete={deleteTask}
            />
          ))}
        </div>
      </main>

      <footer className="footer">
        <div className="container footer__inner">
          <span>Taskline — a React board with drag and drop, filters and local persistence.</span>
          <a href="https://github.com/abdo-alhadad/react-task-management-system">Source on GitHub</a>
        </div>
      </footer>

      {dialogOpen ? <TaskDialog onClose={() => setDialogOpen(false)} onCreate={createTask} /> : null}
    </div>
  );
}
