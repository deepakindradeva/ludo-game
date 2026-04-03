import { NextRequest } from 'next/server';
import { createRoom } from '@/lib/roomStore';

export async function POST(request: NextRequest) {
  const body = await request.json();
  const { playerId, playerName, maxPlayers } = body as {
    playerId: string;
    playerName: string;
    maxPlayers: number;
  };

  if (!playerId || !playerName) {
    return Response.json({ error: 'Missing required fields' }, { status: 400 });
  }

  const room = createRoom(playerId, playerName, maxPlayers ?? 4);
  return Response.json({ room });
}
