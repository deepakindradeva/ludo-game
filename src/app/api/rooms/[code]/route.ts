import { NextRequest } from 'next/server';
import { getRoom } from '@/lib/roomStore';

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ code: string }> }
) {
  const { code } = await params;
  const room = getRoom(code);
  if (!room) return Response.json({ error: 'Room not found' }, { status: 404 });
  return Response.json({ room });
}
