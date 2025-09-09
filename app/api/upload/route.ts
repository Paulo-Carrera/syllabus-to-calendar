import { NextResponse } from 'next/server';
import pdfParse from 'pdf-parse';

export async function POST(req: Request) {
  const data = await req.formData();
  const file = data.get('file') as File;

  if (!file || file.type !== 'application/pdf') {
    console.warn('⚠️ Invalid or missing PDF file');
    return NextResponse.json({ tasks: [] });
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const pdfData = await pdfParse(buffer);

  const lines = pdfData.text
    .split('\n')
    .map(line => line.replace(/[–—]/g, '-').trim())
    .filter(Boolean);

  const tasks: { date: string; task: string }[] = [];
  const currentYear = new Date().getFullYear();
  const monthMap: Record<string, string> = {
    Sept: 'September', Oct: 'October', Nov: 'November', Dec: 'December',
    Jan: 'January', Feb: 'February', Mar: 'March', Apr: 'April',
    May: 'May', Jun: 'June', Jul: 'July'
  };

  for (const line of lines) {
    // MM/DD/YYYY - Task
    const directMatch = line.match(/^(\d{1,2}\/\d{1,2}\/\d{4})\s*-\s*(.+)$/);
    if (directMatch) {
      const [, rawDate, rawTask] = directMatch;
      const parsedDate = new Date(rawDate);
      if (!isNaN(parsedDate.getTime())) {
        tasks.push({ date: parsedDate.toLocaleDateString('en-US'), task: rawTask.trim() });
        continue;
      }
    }

    // Assignment: ... due <weekday>, <month> <day>
    const assignmentMatch = line.match(/Assignment:\s*(.+?)\s+due\s+\w+,\s+([A-Za-z]+)\s+(\d{1,2})/i);
    if (assignmentMatch) {
      const [, taskName, month, day] = assignmentMatch;
      const parsedDate = new Date(`${month} ${day}, ${currentYear}`);
      if (!isNaN(parsedDate.getTime())) {
        tasks.push({ date: parsedDate.toLocaleDateString('en-US'), task: taskName.trim() });
        continue;
      }
    }

    // Assignment: ... shortMonth day
    const shortMonthMatch = line.match(/Assignment:\s*(.+?)\s+(?:on|by|due)?\s*(?:\w+)?\s*(Sept|Oct|Nov|Dec|Jan|Feb|Mar|Apr|May|Jun|Jul)\s+(\d{1,2})/i);
    if (shortMonthMatch) {
      const [, taskName, shortMonth, day] = shortMonthMatch;
      const month = monthMap[shortMonth];
      const parsedDate = new Date(`${month} ${day}, ${currentYear}`);
      if (!isNaN(parsedDate.getTime())) {
        tasks.push({ date: parsedDate.toLocaleDateString('en-US'), task: taskName.trim() });
        continue;
      }
    }

    // Date: <weekday>, <month> <day>
    const dateLineMatch = line.match(/Date:\s*\w+,\s+([A-Za-z]+)\s+(\d{1,2})/i);
    if (dateLineMatch) {
      const [, month, day] = dateLineMatch;
      const parsedDate = new Date(`${month} ${day}, ${currentYear}`);
      if (!isNaN(parsedDate.getTime())) {
        tasks.push({ date: parsedDate.toLocaleDateString('en-US'), task: 'Event' });
        continue;
      }
    }

    // Task on Month Day
    const onDateMatch = line.match(/(.+?)\s+on\s+([A-Za-z]+)\s+(\d{1,2})/i);
    if (onDateMatch) {
      const [, taskName, month, day] = onDateMatch;
      const parsedDate = new Date(`${month} ${day}, ${currentYear}`);
      if (!isNaN(parsedDate.getTime())) {
        tasks.push({ date: parsedDate.toLocaleDateString('en-US'), task: taskName.trim() });
        continue;
      }
    }

    // Task due MM/DD
    const dueDateMatch = line.match(/(.+?)\s+due\s+(\d{1,2}\/\d{1,2})/i);
    if (dueDateMatch) {
      const [, taskName, mmdd] = dueDateMatch;
      const parsedDate = new Date(`${mmdd}/${currentYear}`);
      if (!isNaN(parsedDate.getTime())) {
        tasks.push({ date: parsedDate.toLocaleDateString('en-US'), task: taskName.trim() });
        continue;
      }
    }

    // Week X - Task
    const weekMatch = line.match(/Week\s+(\d{1,2})\s*-\s*(.+)/i);
    if (weekMatch) {
      const [, weekNum, taskName] = weekMatch;
      const baseDate = new Date();
      baseDate.setDate(baseDate.getDate() + (7 * (parseInt(weekNum) - 1)));
      tasks.push({ date: baseDate.toLocaleDateString('en-US'), task: taskName.trim() });
      continue;
    }

    // Month Day - Task
    const monthDayMatch = line.match(/^([A-Za-z]+)\s+(\d{1,2})\s*-\s*(.+)$/);
    if (monthDayMatch) {
      const [, month, day, taskName] = monthDayMatch;
      const parsedDate = new Date(`${month} ${day}, ${currentYear}`);
      if (!isNaN(parsedDate.getTime())) {
        tasks.push({ date: parsedDate.toLocaleDateString('en-US'), task: taskName.trim() });
        continue;
      }
    }

    console.warn(`❌ No match for line: "${line}"`);
  }

  console.log('✅ Parsed Tasks:', tasks);
  return NextResponse.json({ tasks });
}