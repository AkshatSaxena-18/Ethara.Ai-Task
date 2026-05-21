import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AuthForm from '../components/AuthForm.jsx';
import { useAuth } from '../context/AuthContext.jsx';

const SignupPage = () => {
  const { signup, loading } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');

  const handleChange = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    try {
      await signup(form);
      navigate('/dashboard');
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Unable to create account');
    }
  };

  return (
    <section className="auth-layout">
      <AuthForm
        title="Create your workspace"
        subtitle="The first account becomes Admin, then you can add members and manage tasks."
        onSubmit={handleSubmit}
        submitLabel="Sign up"
        loading={loading}
        error={error}
        fields={
          <>
            <label>
              Name
              <input name="name" value={form.name} onChange={handleChange} />
            </label>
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
        Already have an account? <Link to="/login">Log in</Link>
      </p>
    </section>
  );
};

export default SignupPage;