'use client';
import { useState } from 'react';

export default function TestBookPage() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

 const handleSendToken = async () => {
  try {
    setLoading(true);
    setError('');

    const stored = JSON.parse(localStorage.getItem('user_3001') || 'null');
    const token = stored?.token || stored?.accessToken || stored;

    if (!token || typeof token !== 'string') {
      setError('Token not found. Please login first.');
      setLoading(false);
      return;
    }

    const response = await fetch(
      'https://smartnotes.plabcoach.com/api/auth/sso',
      {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          Accept: 'application/json' 
        },
        body: JSON.stringify({ token }),
        credentials: 'include',
      }
    );

    const data = await response.json();

    if (data.status && data.redirectUrl) {
      window.location.href = data.redirectUrl;
    } else {
      setError(data.message || 'Failed to process SSO token');
      setLoading(false);
    }
  } catch (err) {
    setError('An error occurred: ' + err.message);
    setLoading(false);
  }
};


  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 dark:bg-black">
      <div className="flex flex-col items-center gap-4 p-8">
        <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">
          Test Book Access
        </h1>

        {error && (
          <p className="text-red-600 dark:text-red-400">{error}</p>
        )}

        <button
          onClick={handleSendToken}
          disabled={loading}
          className="rounded-full bg-blue-600 px-6 py-3 text-white font-medium hover:bg-blue-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
        >
          {loading ? 'Sending Token...' : 'Send Token & Access Book'}
        </button>
      </div>
    </div>
  );
}
