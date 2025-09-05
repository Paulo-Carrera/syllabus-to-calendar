'use client';

import React, { useState } from 'react';
import Calendar from 'react-calendar';
import 'react-calendar/dist/Calendar.css';

type Task = { date: string; task: string };

export default function HomePage() {
  const [input, setInput] = useState('');
  const [tasks, setTasks] = useState<Task[]>([]);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);

  const handleParse = async () => {
    const res = await fetch('/api/parse', {
      method: 'POST',
      body: JSON.stringify({ text: input }),
      headers: { 'Content-Type': 'application/json' },
    });
    const data = await res.json();
    setTasks(data.tasks);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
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
  };

  const getTasksForDate = (date: Date) => {
    const formatted = date.toLocaleDateString('en-US');
    return tasks.filter(t => t.date === formatted);
  };

  return (
    <main style={{ padding: '2rem', maxWidth: '700px', margin: 'auto' }}>
      <h1>Syllabus to Calendar</h1>

      <textarea
        rows={10}
        value={input}
        onChange={e => setInput(e.target.value)}
        placeholder="Paste your syllabus here..."
        style={{ width: '100%', marginBottom: '1rem' }}
      />

      <input
        type="file"
        accept=".pdf"
        onChange={handleFileUpload}
        style={{ marginBottom: '1rem' }}
      />

      <button onClick={handleParse} style={{ marginBottom: '2rem' }}>
        Parse Syllabus
      </button>

      <Calendar
        onClickDay={setSelectedDate}
        tileContent={({ date }) => {
          const hasTask = getTasksForDate(date).length > 0;
          return hasTask ? <span style={{ color: 'red' }}>•</span> : null;
        }}
      />

      {selectedDate && (
        <div style={{ marginTop: '2rem' }}>
          <h3>Tasks on {selectedDate.toLocaleDateString()}</h3>
          <ul>
            {getTasksForDate(selectedDate).map((t, i) => (
              <li key={i}>
                <strong>{t.task}</strong>
              </li>
            ))}
          </ul>
        </div>
      )}
    </main>
  );
}