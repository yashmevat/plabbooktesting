'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function SignupPage() {
  const [form, setForm] = useState({
    first_name: '',
    last_name: '',
    email: '',
    contact_number: '',
    password: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const res = await fetch('/api/auth/signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });

    const data = await res.json();
    setLoading(false);

    if (data.success) {
      localStorage.setItem('user_3001', JSON.stringify(data.token));
      router.push('/test-book');
    } else {
      setError(data.error);
    }
  };

  return (
    <div style={styles.container}>
      <form onSubmit={handleSubmit} style={styles.form}>
        <h2 style={styles.title}>Create Account</h2>

        {error && <div style={styles.error}>{error}</div>}

        <input
          placeholder="First Name"
          value={form.first_name}
          onChange={e => setForm({ ...form, first_name: e.target.value })}
          required
          style={styles.input}
        />
        <input
          placeholder="Last Name"
          value={form.last_name}
          onChange={e => setForm({ ...form, last_name: e.target.value })}
          required
          style={styles.input}
        />
        <input
          type="email"
          placeholder="Email"
          value={form.email}
          onChange={e => setForm({ ...form, email: e.target.value })}
          required
          style={styles.input}
        />
        <input
          type="tel"
          placeholder="Contact Number"
          value={form.contact_number}
          onChange={e => setForm({ ...form, contact_number: e.target.value })}
          required
          style={styles.input}
        />
        <input
          type="password"
          placeholder="Password"
          value={form.password}
          onChange={e => setForm({ ...form, password: e.target.value })}
          required
          style={styles.input}
        />

        <button type="submit" disabled={loading} style={styles.button}>
          {loading ? 'Creating...' : 'Sign Up'}
        </button>

        <p style={{ textAlign: 'center', marginTop: '1rem' }}>
          Already have account?{' '}
          <Link href="/login" style={{ color: '#7c3aed' }}>Login</Link>
        </p>
      </form>
    </div>
  );
}

const styles = {
  container: {
    display: 'flex', minHeight: '100vh',
    alignItems: 'center', justifyContent: 'center',
    background: 'linear-gradient(135deg, #1e1b4b, #4c1d95)',
  },
  form: {
    background: 'white', padding: '2rem',
    borderRadius: '12px', width: '100%', maxWidth: '400px',
    boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
    display: 'flex', flexDirection: 'column', gap: '1rem',
  },
  title: { textAlign: 'center', marginBottom: '0.5rem' },
  error: {
    background: '#fee2e2', color: '#dc2626',
    padding: '0.75rem', borderRadius: '8px',
  },
  input: {
    padding: '0.75rem', border: '1px solid #d1d5db',
    borderRadius: '8px', fontSize: '1rem', width: '100%',
  },
  button: {
    padding: '0.75rem', background: '#7c3aed',
    color: 'white', border: 'none', borderRadius: '8px',
    fontSize: '1rem', cursor: 'pointer',
  },
};
