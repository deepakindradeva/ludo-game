import { NextRequest } from 'next/server';
import { joinRoom } from '@/lib/roomStore';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ code: string }> }
) {
  const { code } = await params;
  const body = await request.json();
  const { playerId, playerName } = body as { playerId: string; playerName: string };

  if (!playerId || !playerName) {
    return Response.json({ error: 'Missing required fields' }, { status: 400 });
  }

  const result = joinRoom(code, playerId, playerName);
  if ('error' in result) return Response.json(result, { status: 400 });
  return Response.json(result);
}
