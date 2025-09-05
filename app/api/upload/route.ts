import { NextResponse } from 'next/server';
import pdfParse from 'pdf-parse';

export async function POST(req: Request) {
  const data = await req.formData();
  const file = data.get('file') as File;

  const buffer = Buffer.from(await file.arrayBuffer());
  const pdfData = await pdfParse(buffer);

  const lines = pdfData.text.split('\n');
  const tasks = lines
    .map((line: string) => {
      const match = line.match(/(\d{1,2}\/\d{1,2}\/\d{4})\s*[-–]\s*(.+)/);
      if (!match) return null;
      return { date: match[1], task: match[2] };
    })
    .filter((t: { date: string; task: string } | null): t is { date: string; task: string } => t !== null);

  return NextResponse.json({ tasks });
}