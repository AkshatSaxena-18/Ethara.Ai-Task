import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AuthForm from '../components/AuthForm.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const LoginPage = () => {
  const { login, loading } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');

  const handleChange = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    try {
      await login(form);
      navigate('/dashboard');
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to log in');
    }
  };

  return (
    <section className="auth-layout">
      <AuthForm
        title="Welcome back"
        subtitle="Sign in to manage projects, tasks, and progress in one place."
        onSubmit={handleSubmit}
        submitLabel="Login"
        loading={loading}
        error={error}
        fields={
          <>
            <label>
              Email
              <input name="email" type="email" value={form.email} onChange={handleChange} />
            </label>
            <label>
              Password
              <input name="password" type="password" value={form.password} onChange={handleChange} />
            </label>
          </>
        }
      />
      <p className="auth-link">
        New here? <Link to="/signup">Create an account</Link>
      </p>
    </section>
  );
};

export default LoginPage;