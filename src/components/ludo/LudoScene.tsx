'use client';

import { Suspense, useEffect } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { BoardFlat } from './BoardFlat';
import { Token3D } from './Token3D';
import { useGameStore } from '@/store/gameStore';
import { PLAYERS } from '@/lib/ludo-constants';

/** Keeps orthographic zoom in sync with canvas size so the board always fills the square. */
function AdaptiveZoom() {
  const { size, camera } = useThree();
  useEffect(() => {
    const ortho = camera as THREE.OrthographicCamera;
    // Board + frame spans ~16.4 world units; fill the canvas width exactly
    ortho.zoom = size.width / 16.4;
    ortho.updateProjectionMatrix();
  }, [size, camera]);
  return null;
}

function SceneContent() {
  const { tokens, currentPlayer, gamePhase, movableTokens, moveToken } = useGameStore();

  return (
    <>
      {/* Even overhead lighting — keeps board colours vivid from top-down view */}
      <ambientLight intensity={2.0} />
      <directionalLight
        position={[0, 20, 0]}
        intensity={1.4}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-far={40}
        shadow-camera-left={-10}
        shadow-camera-right={10}
        shadow-camera-top={10}
        shadow-camera-bottom={-10}
      />
      {/* Subtle fill light to give depth to 3D tokens */}
      <directionalLight position={[5, 10, 5]} intensity={0.6} color="#ffe8c0" />
      <directionalLight position={[-5, 10, -5]} intensity={0.3} color="#c0d8ff" />

      {/* 2-D board */}
      <BoardFlat />

      {/* 3-D character tokens */}
      {PLAYERS.map(player =>
        tokens[player].map((state, tokenIndex) => (
          <Token3D
            key={`${player}-${tokenIndex}`}
            player={player}
            tokenIndex={tokenIndex}
            state={state}
            isMovable={
              gamePhase === 'moving' &&
              currentPlayer === player &&
              movableTokens.includes(tokenIndex)
            }
            onClick={() => moveToken(tokenIndex)}
          />
        ))
      )}
    </>
  );
}

export function LudoScene() {
  return (
    <div className="w-full h-full">
      <Canvas
        orthographic
        // Position camera directly overhead; up={[0,0,-1]} so board top faces screen top
        camera={{ position: [0, 20, 0.001], up: [0, 0, -1], near: 0.1, far: 100 }}
        shadows
        gl={{ antialias: true, alpha: true }}
        style={{ background: 'transparent' }}
      >
        {/* Dynamically match zoom to canvas size */}
        <AdaptiveZoom />

        {/* Zoom-only controls — no rotation or pan so the board stays flat */}
        <OrbitControls
          enableRotate={false}
          enablePan={false}
          minZoom={15}
          maxZoom={120}
          target={[0, 0, 0]}
        />

        <Suspense fallback={null}>
          <SceneContent />
        </Suspense>
      </Canvas>
    </div>
  );
}
