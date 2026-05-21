import { useEffect, useState } from 'react';
import api from '../services/api.js';

const DashboardPage = () => {
  const [summary, setSummary] = useState(null);
  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);

  useEffect(() => {
    const loadData = async () => {
      const [summaryResponse, projectsResponse, tasksResponse] = await Promise.all([
        api.get('/dashboard/summary'),
        api.get('/projects'),
        api.get('/tasks'),
      ]);

      setSummary(summaryResponse.data);
      setProjects(projectsResponse.data);
      setTasks(tasksResponse.data);
    };

    loadData().catch(() => {
      setSummary({ totalTasks: 0, todoCount: 0, inProgressCount: 0, doneCount: 0, overdueCount: 0 });
      setProjects([]);
      setTasks([]);
    });
  }, []);

  return (
    <div className="page-stack">
      <section className="page-header">
        <div>
          <p className="eyebrow">Dashboard</p>
          <h1>Overview</h1>
        </div>
      </section>

      <section className="stats-grid">
        <article className="stat-card"><span>Total tasks</span><strong>{summary?.totalTasks ?? 0}</strong></article>
        <article className="stat-card"><span>Todo</span><strong>{summary?.todoCount ?? 0}</strong></article>
        <article className="stat-card"><span>In progress</span><strong>{summary?.inProgressCount ?? 0}</strong></article>
        <article className="stat-card"><span>Done</span><strong>{summary?.doneCount ?? 0}</strong></article>
        <article className="stat-card"><span>Overdue</span><strong>{summary?.overdueCount ?? 0}</strong></article>
      </section>

      <section className="two-column">
        <article className="card list-card">
          <h2>Projects</h2>
          <ul className="data-list">
            {projects.length === 0 ? <li>No projects yet.</li> : projects.map((project) => <li key={project._id}>{project.name}</li>)}
          </ul>
        </article>

        <article className="card list-card">
          <h2>Recent tasks</h2>
          <ul className="data-list">
            {tasks.length === 0 ? <li>No tasks yet.</li> : tasks.slice(0, 5).map((task) => <li key={task._id}>{task.title} · {task.status}</li>)}
          </ul>
        </article>
      </section>
    </div>
  );
};

export default DashboardPage;