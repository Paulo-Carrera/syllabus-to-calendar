import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  const { text } = await req.json();

  console.log('📥 Received Text:', text);

  if (!text || typeof text !== 'string') {
    console.warn('⚠️ Invalid input');
    return NextResponse.json({ tasks: [] });
  }

  const lines = text
    .split('\n')
    .map(line => line.replace(/[–—]/g, '-').trim()) // Normalize dashes and trim
    .filter(Boolean);

  const tasks = lines
    .map((line: string) => {
      const match = line.match(/^(\d{1,2}\/\d{1,2}\/\d{4})\s*-\s*(.+)$/);
      if (!match) {
        console.warn(`❌ No match for line: "${line}"`);
        return null;
      }

      const [, rawDate, rawTask] = match;
      const parsedDate = new Date(rawDate);

      if (isNaN(parsedDate.getTime())) {
        console.warn(`❌ Invalid date format: "${rawDate}"`);
        return null;
      }

      return {
        date: parsedDate.toLocaleDateString('en-US'),
        task: rawTask.trim(),
      };
    })
    .filter((t): t is { date: string; task: string } => t !== null);

  console.log('✅ Parsed Tasks:', tasks);

  return NextResponse.json({ tasks });
}
