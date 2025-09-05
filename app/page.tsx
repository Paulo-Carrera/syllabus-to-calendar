'use client';

import React, { useState } from 'react';

export default function HomePage() {
  const [input, setInput] = useState('');
  const [tasks, setTasks] = useState<{ date: string; task: string }[]>([]);

  const handleParse = async () => {
    const res = await fetch('/api/parse', {
      method: 'POST',
      body: JSON.stringify({ text: input }),
      headers: { 'Content-Type': 'application/json' },
    });
    const data = await res.json();
    setTasks(data.tasks);
  };

  const handleFileUpload = async (e:React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);

    const res = await fetch('/api/upload', {
      method: 'POST',
      body: formData,
    });
    const data = await res.json();
    setTasks(data.tasks);
  }

  return (
    <main style={{ padding: '2rem', maxWidth: '600px', margin: 'auto' }}>
      <h1>Syllabus to Calendar</h1>
      <textarea
        rows={10}
        value={input}
        onChange={e => setInput(e.target.value)}
        placeholder="Paste your syllabus here..."
        style={{ width: '100%', marginBottom: '1rem' }}
      />
      <input 
        type='file'
        accept='.pdf'
        onChange={handleFileUpload}
        style={{marginBottom:'1rem'}}
      />
      <button onClick={handleParse}>Parse Syllabus</button>

      <ul style={{ marginTop: '2rem' }}>
        {tasks.map((t, i) => (
          <li key={i}>
            <strong>{t.date}</strong>: {t.task}
          </li>
        ))}
      </ul>
    </main>
  );
}