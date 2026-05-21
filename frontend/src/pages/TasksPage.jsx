import { useEffect, useState } from 'react';
import api from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';

const TasksPage = () => {
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState({
    projectId: '',
    title: '',
    description: '',
    assigneeId: '',
    status: 'Todo',
    dueDate: '',
  });
  const [error, setError] = useState('');
  const [editError, setEditError] = useState('');
  const [editingTaskId, setEditingTaskId] = useState('');

  const canEditTask = (task) => {
    if (user?.role === 'Admin') {
      return true;
    }

    return (
      task.createdBy?._id === user?.id ||
      task.createdBy?.id === user?.id ||
      task.assignee?._id === user?.id ||
      task.assignee?.id === user?.id
    );
  };

  const canDeleteTask = user?.role === 'Admin';

  const loadData = async () => {
    const [taskResponse, projectResponse] = await Promise.all([api.get('/tasks'), api.get('/projects')]);
    setTasks(taskResponse.data);
    setProjects(projectResponse.data);

    if (user?.role === 'Admin') {
      const userResponse = await api.get('/users');
      setUsers(userResponse.data);
    }
  };

  useEffect(() => {
    loadData().catch(() => {
      setTasks([]);
      setProjects([]);
      setUsers([]);
    });
  }, []);

  const handleChange = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    try {
      await api.post('/tasks', {
        ...form,
        assigneeId: form.assigneeId || null,
        dueDate: form.dueDate || null,
      });
      setForm({ projectId: '', title: '', description: '', assigneeId: '', status: 'Todo', dueDate: '' });
      await loadData();
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to create task');
    }
  };

  const startEdit = (task) => {
    setEditingTaskId(task._id);
    setEditError('');
    setForm({
      projectId: task.project?._id || '',
      title: task.title || '',
      description: task.description || '',
      assigneeId: task.assignee?._id || '',
      status: task.status || 'Todo',
      dueDate: task.dueDate ? task.dueDate.slice(0, 10) : '',
    });
  };

  const cancelEdit = () => {
    setEditingTaskId('');
    setEditError('');
    setForm({
      projectId: '',
      title: '',
      description: '',
      assigneeId: '',
      status: 'Todo',
      dueDate: '',
    });
  };

  const handleEditSubmit = async (event) => {
    event.preventDefault();
    setEditError('');

    const payload =
      user?.role === 'Admin'
        ? {
            title: form.title,
            description: form.description,
            assigneeId: form.assigneeId || null,
            status: form.status,
            dueDate: form.dueDate || null,
          }
        : {
            status: form.status,
          };

    try {
      await api.patch(`/tasks/${editingTaskId}`, payload);
      cancelEdit();
      await loadData();
    } catch (requestError) {
      setEditError(requestError.response?.data?.message || 'Unable to update task');
    }
  };

  const handleDeleteTask = async (taskId) => {
    if (!window.confirm('Delete this task?')) {
      return;
    }

    setError('');

    try {
      await api.delete(`/tasks/${taskId}`);
      await loadData();
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to delete task');
    }
  };

  return (
    <div className="page-stack">
      <section className="page-header">
        <div>
          <p className="eyebrow">Tasks</p>
          <h1>Task board</h1>
        </div>
      </section>

      {user?.role === 'Admin' ? (
        <section className="card list-card">
          <h2>Create task</h2>
          <form className="inline-form" onSubmit={handleSubmit}>
            <label>
              Project
              <select name="projectId" value={form.projectId} onChange={handleChange}>
                <option value="">Select a project</option>
                {projects.map((project) => (
                  <option key={project._id} value={project._id}>
                    {project.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Title
              <input name="title" value={form.title} onChange={handleChange} />
            </label>
            <label>
              Description
              <input name="description" value={form.description} onChange={handleChange} />
            </label>
            <label>
              Assignee
              <select name="assigneeId" value={form.assigneeId} onChange={handleChange}>
                <option value="">Unassigned</option>
                {users.map((member) => (
                  <option key={member.id} value={member.id}>
                    {member.name} · {member.role}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Status
              <select name="status" value={form.status} onChange={handleChange}>
                <option value="Todo">Todo</option>
                <option value="In Progress">In Progress</option>
                <option value="Done">Done</option>
              </select>
            </label>
            <label>
              Due date
              <input name="dueDate" type="date" value={form.dueDate} onChange={handleChange} />
            </label>
            <button type="submit" className="primary-button">Save task</button>
          </form>
          {error ? <div className="error-box">{error}</div> : null}
        </section>
      ) : null}

      <section className="card list-card">
        <ul className="data-list">
          {tasks.length === 0 ? (
            <li>No tasks available.</li>
          ) : (
            tasks.map((task) => (
              <li key={task._id} className="task-row">
                <div className="task-content">
                  <div>
                    <strong>{task.title}</strong>
                    <p className="muted-text">
                      {task.project?.name} · {task.status}
                    </p>
                  </div>
                  <div className="member-grid compact-grid">
                    <span className="member-chip">Assignee: {task.assignee?.name || 'Unassigned'}</span>
                    <span className="member-chip">Due: {task.dueDate ? task.dueDate.slice(0, 10) : 'No date'}</span>
                  </div>
                </div>

                <div className="row-actions project-actions">
                  {canEditTask(task) ? (
                    <button type="button" className="secondary-button" onClick={() => startEdit(task)}>
                      Edit
                    </button>
                  ) : null}
                  {canDeleteTask ? (
                    <button type="button" className="secondary-button danger-button" onClick={() => handleDeleteTask(task._id)}>
                      Delete
                    </button>
                  ) : null}
                </div>
              </li>
            ))
          )}
        </ul>
      </section>

      {editingTaskId ? (
        <section className="card list-card">
          <h2>Edit task</h2>
          <form className="inline-form" onSubmit={handleEditSubmit}>
            {user?.role === 'Admin' ? (
              <>
                <label>
                  Title
                  <input name="title" value={form.title} onChange={handleChange} />
                </label>
                <label>
                  Description
                  <input name="description" value={form.description} onChange={handleChange} />
                </label>
                <label>
                  Assignee
                  <select name="assigneeId" value={form.assigneeId} onChange={handleChange}>
                    <option value="">Unassigned</option>
                    {users.map((member) => (
                      <option key={member.id} value={member.id}>
                        {member.name} · {member.role}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Status
                  <select name="status" value={form.status} onChange={handleChange}>
                    <option value="Todo">Todo</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Done">Done</option>
                  </select>
                </label>
                <label>
                  Due date
                  <input name="dueDate" type="date" value={form.dueDate} onChange={handleChange} />
                </label>
              </>
            ) : (
              <label>
                Status
                <select name="status" value={form.status} onChange={handleChange}>
                  <option value="Todo">Todo</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Done">Done</option>
                </select>
              </label>
            )}
            <div className="row-actions inline-actions">
              <button type="submit" className="primary-button">Update task</button>
              <button type="button" className="secondary-button" onClick={cancelEdit}>
                Cancel
              </button>
            </div>
          </form>
          {editError ? <div className="error-box">{editError}</div> : null}
        </section>
      ) : null}

      {error ? <div className="error-box">{error}</div> : null}
    </div>
  );
};

export default TasksPage;