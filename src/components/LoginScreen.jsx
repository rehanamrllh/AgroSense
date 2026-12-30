import React, { useState } from 'react';
import { LockKeyhole, Leaf } from 'lucide-react';

export default function LoginScreen({ onLogin }) {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (event) => {
    event.preventDefault();
    let savedPassword = 'password';
    try {
      savedPassword = localStorage.getItem('agrosense-password') || 'password';
    } catch {
      // Password default tetap dipakai jika localStorage tidak tersedia.
    }
    if (password !== savedPassword) {
      setError('Password salah.');
      return;
    }
    setError('');
    onLogin();
  };

  return (
    <main className="login-shell">
      <section className="login-card">
        <div className="login-logo" aria-hidden="true">
          <Leaf size={26} />
        </div>
        <div>
          <h1 className="login-title">AgroSense</h1>
          <p className="login-subtitle">Dashboard Smart Plant Watering</p>
        </div>
        <form className="login-form" onSubmit={handleSubmit}>
          <label className="login-label" htmlFor="dashboard-password">
            Password
          </label>
          <div className="login-input-wrap">
            <LockKeyhole size={17} aria-hidden="true" />
            <input
              id="dashboard-password"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Masukkan password"
              autoComplete="current-password"
              autoFocus
            />
          </div>
          {error && <p className="login-error">{error}</p>}
          <button className="login-button" type="submit">
            Masuk Dashboard
          </button>
        </form>
      </section>
    </main>
  );
}
