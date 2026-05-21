import { useEffect, useState } from 'react';
import api from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';

const ProjectsPage = () => {
  const { user } = useAuth();
  const [projects, setProjects] = useState([]);
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState({ name: '', description: '' });
  const [editingProjectId, setEditingProjectId] = useState('');
  const [editForm, setEditForm] = useState({ name: '', description: '' });
  const [memberSelections, setMemberSelections] = useState({});
  const [error, setError] = useState('');
  const [editError, setEditError] = useState('');
  const [memberError, setMemberError] = useState('');

  const loadProjects = async () => {
    const response = await api.get('/projects');
    setProjects(response.data);
  };

  const loadUsers = async () => {
    if (user?.role !== 'Admin') {
      setUsers([]);
      return;
    }

    const response = await api.get('/users');
    setUsers(response.data);
  };

  useEffect(() => {
    Promise.all([loadProjects(), loadUsers()]).catch(() => {
      setProjects([]);
      setUsers([]);
    });
  }, [user?.role]);

  const handleChange = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    try {
      await api.post('/projects', form);
      setForm({ name: '', description: '' });
      await loadProjects();
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to create project');
    }
  };

  const startEdit = (project) => {
    setEditingProjectId(project._id);
    setEditForm({
      name: project.name,
      description: project.description || '',
    });
    setEditError('');
  };

  const cancelEdit = () => {
    setEditingProjectId('');
    setEditForm({ name: '', description: '' });
    setEditError('');
  };

  const handleEditChange = (event) => {
    setEditForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  const handleEditSubmit = async (event) => {
    event.preventDefault();
    setEditError('');

    try {
      await api.put(`/projects/${editingProjectId}`, editForm);
      setEditingProjectId('');
      setEditForm({ name: '', description: '' });
      await loadProjects();
    } catch (requestError) {
      setEditError(requestError.response?.data?.message || 'Unable to update project');
    }
  };

  const handleDeleteProject = async (projectId) => {
    if (!window.confirm('Delete this project and all of its tasks?')) {
      return;
    }

    setError('');

    try {
      await api.delete(`/projects/${projectId}`);
      if (editingProjectId === projectId) {
        cancelEdit();
      }
      await loadProjects();
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to delete project');
    }
  };

  const handleMemberSelect = (projectId, value) => {
    setMemberSelections((current) => ({ ...current, [projectId]: value }));
  };

  const handleAddMember = async (projectId) => {
    const userId = memberSelections[projectId];

    if (!userId) {
      setMemberError('Select a user first');
      return;
    }

    setMemberError('');

    try {
      await api.patch(`/projects/${projectId}/members`, { userId });
      setMemberSelections((current) => ({ ...current, [projectId]: '' }));
      await loadProjects();
    } catch (requestError) {
      setMemberError(requestError.response?.data?.message || 'Unable to add member');
    }
  };

  const handleRemoveMember = async (projectId, userId) => {
    setMemberError('');

    try {
      await api.delete(`/projects/${projectId}/members/${userId}`);
      await loadProjects();
    } catch (requestError) {
      setMemberError(requestError.response?.data?.message || 'Unable to remove member');
    }
  };

  return (
    <div className="page-stack">
      <section className="page-header">
        <div>
          <p className="eyebrow">Projects</p>
          <h1>Project list</h1>
        </div>
      </section>

      {user?.role === 'Admin' ? (
        <section className="card list-card">
          <h2>Create project</h2>
          <form className="inline-form" onSubmit={handleSubmit}>
            <label>
              Name
              <input name="name" value={form.name} onChange={handleChange} />
            </label>
            <label>
              Description
              <input name="description" value={form.description} onChange={handleChange} />
            </label>
            <button type="submit" className="primary-button">Save project</button>
          </form>
          {error ? <div className="error-box">{error}</div> : null}
        </section>
      ) : null}

      <section className="card list-card">
        <ul className="data-list">
          {projects.length === 0 ? (
            <li>No projects available.</li>
          ) : (
            projects.map((project) => (
              <li key={project._id} className="project-row">
                <div className="project-content">
                  <div>
                    <strong>{project.name}</strong>
                    {project.description ? <p className="muted-text">{project.description}</p> : null}
                  </div>

                  <div className="member-block">
                    <div className="member-grid">
                      {project.members?.map((member) => (
                        <span key={member._id} className="member-chip">
                          {member.name}
                          {project.owner?._id === member._id ? ' (Owner)' : ''}
                          {user?.role === 'Admin' && project.owner?._id !== member._id ? (
                            <button
                              type="button"
                              className="chip-button"
                              onClick={() => handleRemoveMember(project._id, member._id)}
                            >
                              Remove
                            </button>
                          ) : null}
                        </span>
                      ))}
                    </div>

                    {user?.role === 'Admin' ? (
                      <div className="member-actions">
                        <select
                          value={memberSelections[project._id] || ''}
                          onChange={(event) => handleMemberSelect(project._id, event.target.value)}
                        >
                          <option value="">Add a member</option>
                          {users
                            .filter((availableUser) => !project.members?.some((member) => member._id === availableUser.id))
                            .map((availableUser) => (
                              <option key={availableUser.id} value={availableUser.id}>
                                {availableUser.name} · {availableUser.role}
                              </option>
                            ))}
                        </select>
                        <button
                          type="button"
                          className="secondary-button"
                          onClick={() => handleAddMember(project._id)}
                        >
                          Add member
                        </button>
                      </div>
                    ) : null}
                  </div>
                </div>
                {user?.role === 'Admin' ? (
                  <div className="row-actions project-actions">
                    <button type="button" className="secondary-button" onClick={() => startEdit(project)}>
                      Edit
                    </button>
                    <button type="button" className="secondary-button danger-button" onClick={() => handleDeleteProject(project._id)}>
                      Delete
                    </button>
                  </div>
                ) : null}
              </li>
            ))
          )}
        </ul>
      </section>

      {user?.role === 'Admin' && editingProjectId ? (
        <section className="card list-card">
          <h2>Edit project</h2>
          <form className="inline-form" onSubmit={handleEditSubmit}>
            <label>
              Name
              <input name="name" value={editForm.name} onChange={handleEditChange} />
            </label>
            <label>
              Description
              <input name="description" value={editForm.description} onChange={handleEditChange} />
            </label>
            <div className="row-actions inline-actions">
              <button type="submit" className="primary-button">Update project</button>
              <button type="button" className="secondary-button" onClick={cancelEdit}>
                Cancel
              </button>
            </div>
          </form>
          {editError ? <div className="error-box">{editError}</div> : null}
        </section>
      ) : null}

      {memberError ? <div className="error-box">{memberError}</div> : null}
    </div>
  );
};

export default ProjectsPage;