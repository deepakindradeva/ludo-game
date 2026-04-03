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
    ortho.zoom = size.width / 16.4;
    ortho.updateProjectionMatrix();
  }, [size, camera]);
  return null;
}

/** A single pine tree at (x, z) with given height */
function PineTree({ x, z, height = 3.5 }: { x: number; z: number; height?: number }) {
  return (
    <group position={[x, 0, z]}>
      {/* trunk */}
      <mesh castShadow position={[0, height * 0.15, 0]}>
        <cylinderGeometry args={[0.12, 0.18, height * 0.32, 7]} />
        <meshStandardMaterial color="#5a3010" roughness={0.9} metalness={0.02} />
      </mesh>
      {/* lower canopy */}
      <mesh castShadow position={[0, height * 0.5, 0]}>
        <coneGeometry args={[height * 0.32, height * 0.55, 8]} />
        <meshStandardMaterial color="#1a5c0e" roughness={0.85} metalness={0.02} />
      </mesh>
      {/* middle canopy */}
      <mesh castShadow position={[0, height * 0.7, 0]}>
        <coneGeometry args={[height * 0.24, height * 0.42, 7]} />
        <meshStandardMaterial color="#226614" roughness={0.82} metalness={0.02} />
      </mesh>
      {/* top canopy */}
      <mesh castShadow position={[0, height * 0.87, 0]}>
        <coneGeometry args={[height * 0.15, height * 0.3, 6]} />
        <meshStandardMaterial color="#2d7a1a" roughness={0.8} metalness={0.02} />
      </mesh>
    </group>
  );
}

/** Forest background — grass plane + scattered trees */
function ForestBackground() {
  return (
    <>
      {/* Large grass ground plane */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.2, 0]} receiveShadow>
        <planeGeometry args={[60, 60]} />
        <meshStandardMaterial color="#3d8a28" roughness={0.95} metalness={0} />
      </mesh>

      {/* Corner tree clusters — outside the 15-unit board area */}
      {/* Top-left cluster */}
      <PineTree x={-12} z={-12} height={4.2} />
      <PineTree x={-10} z={-14} height={3.5} />
      <PineTree x={-14} z={-10} height={3.8} />
      <PineTree x={-11} z={-10.5} height={2.8} />

      {/* Top-right cluster */}
      <PineTree x={12} z={-12} height={4.0} />
      <PineTree x={10} z={-14} height={3.6} />
      <PineTree x={14} z={-10} height={3.9} />
      <PineTree x={11} z={-10.5} height={2.6} />

      {/* Bottom-left cluster */}
      <PineTree x={-12} z={12} height={3.8} />
      <PineTree x={-10} z={14} height={4.1} />
      <PineTree x={-14} z={10} height={3.4} />
      <PineTree x={-11} z={11} height={2.9} />

      {/* Bottom-right cluster */}
      <PineTree x={12} z={12} height={4.3} />
      <PineTree x={10} z={14} height={3.7} />
      <PineTree x={14} z={10} height={3.5} />
      <PineTree x={11} z={11} height={2.7} />

      {/* Side mid trees */}
      <PineTree x={-13} z={0} height={3.2} />
      <PineTree x={13} z={0} height={3.4} />
      <PineTree x={0} z={-13} height={3.0} />
      <PineTree x={0} z={13} height={3.3} />
    </>
  );
}

function SceneContent() {
  const { tokens, currentPlayer, gamePhase, movableTokens, moveToken } = useGameStore();

  return (
    <>
      {/* Forest scene fog */}
      <fog attach="fog" args={['#2d5a1b', 18, 40]} />

      {/* Ambient + directional lighting */}
      <ambientLight intensity={1.8} color="#d4f0b0" />
      <directionalLight
        position={[0, 20, 0]}
        intensity={1.3}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-far={40}
        shadow-camera-left={-12}
        shadow-camera-right={12}
        shadow-camera-top={12}
        shadow-camera-bottom={-12}
      />
      {/* Warm sun fill from top-right */}
      <directionalLight position={[6, 12, -4]} intensity={0.55} color="#ffe8b0" />
      {/* Cool sky fill from left */}
      <directionalLight position={[-5, 8, 5]} intensity={0.28} color="#b0d8ff" />

      {/* Forest background */}
      <ForestBackground />

      {/* 2-D board */}
      <BoardFlat />

      {/* Animal tokens */}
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
        camera={{ position: [0, 20, 0.001], up: [0, 0, -1], near: 0.1, far: 100 }}
        shadows
        gl={{ antialias: true, alpha: false }}
        style={{ background: '#3d6e20' }}
      >
        <AdaptiveZoom />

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
