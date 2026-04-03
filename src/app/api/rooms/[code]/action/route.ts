import { NextRequest } from 'next/server';
import { rollDice, moveToken, startGame, resetRoom } from '@/lib/roomStore';

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ code: string }> }
) {
  const { code } = await params;
  const body = await request.json();
  const { playerId, action, tokenIndex } = body as {
    playerId: string;
    action: 'roll' | 'move' | 'start' | 'reset';
    tokenIndex?: number;
  };

  if (!playerId || !action) {
    return Response.json({ error: 'Missing required fields' }, { status: 400 });
  }

  let result;
  if (action === 'roll') result = rollDice(code, playerId);
  else if (action === 'move') result = moveToken(code, playerId, tokenIndex ?? 0);
  else if (action === 'start') result = startGame(code, playerId);
  else if (action === 'reset') result = resetRoom(code);
  else return Response.json({ error: 'Unknown action' }, { status: 400 });

  if ('error' in result) return Response.json(result, { status: 400 });
  return Response.json({ room: result });
}
