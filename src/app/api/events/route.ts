import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

const dataFilePath = path.join(process.cwd(), 'src/data/events.json');

function readEvents() {
  const data = fs.readFileSync(dataFilePath, 'utf-8');
  return JSON.parse(data);
}

function writeEvents(data: any) {
  fs.writeFileSync(dataFilePath, JSON.stringify(data, null, 2));
}

export async function GET() {
  try {
    const data = readEvents();
    return NextResponse.json(data.events);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to read events' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const newEvent = await request.json();
    const data = readEvents();
    
    const id = Date.now().toString();
    const event = {
      ...newEvent,
      id,
      attendees: 0,
      createdAt: new Date().toISOString()
    };
    
    data.events.push(event);
    writeEvents(data);
    
    return NextResponse.json(event, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create event' }, { status: 500 });
  }
}
