'use client';

import { use } from 'react';
import { OnlineGame } from '@/components/ludo/OnlineGame';

export default function RoomGamePage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = use(params);
  return <OnlineGame code={code} />;
}
