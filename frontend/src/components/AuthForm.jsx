const AuthForm = ({ title, subtitle, onSubmit, fields, submitLabel, error, loading }) => (
  <form className="card form-card" onSubmit={onSubmit}>
    <div className="form-header">
      <p className="eyebrow">Team Task Manager</p>
      <h1>{title}</h1>
      <p>{subtitle}</p>
    </div>

    <div className="form-fields">
      {fields}
    </div>

    {error ? <div className="error-box">{error}</div> : null}

    <button className="primary-button" type="submit" disabled={loading}>
      {loading ? 'Please wait...' : submitLabel}
    </button>
  </form>
);

export default AuthForm;