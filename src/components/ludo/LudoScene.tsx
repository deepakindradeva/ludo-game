'use client';

import { Suspense, useEffect, useRef } from 'react';
import { Canvas, useThree, useFrame } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { BoardFlat } from './BoardFlat';
import { Token3D } from './Token3D';
import { useGameStore } from '@/store/gameStore';
import { PLAYERS } from '@/lib/ludo-constants';

const DEFAULT_CAMERA_POS = new THREE.Vector3(0, 24, 0.1);
const DEFAULT_TARGET = new THREE.Vector3(0, 0, 0);

function PineTree({ x, z, height = 3.5 }: { x: number; z: number; height?: number }) {
  return (
    <group position={[x, 0, z]}>
      <mesh castShadow position={[0, height * 0.15, 0]}>
        <cylinderGeometry args={[0.12, 0.18, height * 0.32, 7]} />
        <meshStandardMaterial color="#5a3010" roughness={0.9} metalness={0.02} />
      </mesh>
      <mesh castShadow position={[0, height * 0.5, 0]}>
        <coneGeometry args={[height * 0.32, height * 0.55, 8]} />
        <meshStandardMaterial color="#1a5c0e" roughness={0.85} metalness={0.02} />
      </mesh>
      <mesh castShadow position={[0, height * 0.7, 0]}>
        <coneGeometry args={[height * 0.24, height * 0.42, 7]} />
        <meshStandardMaterial color="#226614" roughness={0.82} metalness={0.02} />
      </mesh>
      <mesh castShadow position={[0, height * 0.87, 0]}>
        <coneGeometry args={[height * 0.15, height * 0.3, 6]} />
        <meshStandardMaterial color="#2d7a1a" roughness={0.8} metalness={0.02} />
      </mesh>
    </group>
  );
}

function ForestBackground() {
  return (
    <>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.2, 0]} receiveShadow>
        <planeGeometry args={[60, 60]} />
        <meshStandardMaterial color="#3d8a28" roughness={0.95} metalness={0} />
      </mesh>
      <PineTree x={-12} z={-12} height={4.2} />
      <PineTree x={-10} z={-14} height={3.5} />
      <PineTree x={-14} z={-10} height={3.8} />
      <PineTree x={-11} z={-10.5} height={2.8} />
      <PineTree x={12} z={-12} height={4.0} />
      <PineTree x={10} z={-14} height={3.6} />
      <PineTree x={14} z={-10} height={3.9} />
      <PineTree x={11} z={-10.5} height={2.6} />
      <PineTree x={-12} z={12} height={3.8} />
      <PineTree x={-10} z={14} height={4.1} />
      <PineTree x={-14} z={10} height={3.4} />
      <PineTree x={-11} z={11} height={2.9} />
      <PineTree x={12} z={12} height={4.3} />
      <PineTree x={10} z={14} height={3.7} />
      <PineTree x={14} z={10} height={3.5} />
      <PineTree x={11} z={11} height={2.7} />
      <PineTree x={-13} z={0} height={3.2} />
      <PineTree x={13} z={0} height={3.4} />
      <PineTree x={0} z={-13} height={3.0} />
      <PineTree x={0} z={13} height={3.3} />
    </>
  );
}

/** Smoothly lerps camera back to the default top-down position on reset. */
function ResetHandler({
  resetKey,
  controlsRef,
}: {
  resetKey: number;
  controlsRef: React.RefObject<any>;
}) {
  const { camera } = useThree();
  const transitioning = useRef(false);

  useEffect(() => {
    if (resetKey === 0) return;
    transitioning.current = true;
    if (controlsRef.current) {
      controlsRef.current.enabled = false;
      controlsRef.current.target.copy(DEFAULT_TARGET);
    }
  }, [resetKey, controlsRef]);

  useFrame(() => {
    if (!transitioning.current) return;

    camera.position.lerp(DEFAULT_CAMERA_POS, 0.1);
    camera.up.set(0, 0, -1);
    camera.lookAt(DEFAULT_TARGET);
    camera.updateProjectionMatrix();

    if (camera.position.distanceTo(DEFAULT_CAMERA_POS) < 0.05) {
      camera.position.copy(DEFAULT_CAMERA_POS);
      transitioning.current = false;
      if (controlsRef.current) {
        controlsRef.current.enabled = true;
        controlsRef.current.update();
      }
    }
  });

  return null;
}

function SceneContent({
  resetKey,
  controlsRef,
}: {
  resetKey: number;
  controlsRef: React.RefObject<any>;
}) {
  const { tokens, currentPlayer, gamePhase, movableTokens, moveToken } = useGameStore();

  return (
    <>
      <fog attach="fog" args={['#2d5a1b', 18, 40]} />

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
      <directionalLight position={[6, 12, -4]} intensity={0.55} color="#ffe8b0" />
      <directionalLight position={[-5, 8, 5]} intensity={0.28} color="#b0d8ff" />

      <ForestBackground />
      <BoardFlat />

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

      <ResetHandler resetKey={resetKey} controlsRef={controlsRef} />
    </>
  );
}

export function LudoScene({ resetKey = 0 }: { resetKey?: number }) {
  const controlsRef = useRef<any>(null);

  return (
    <div className="w-full h-full">
      <Canvas
        camera={{
          position: [0, 24, 0.1],
          fov: 46,
          up: [0, 0, -1],
          near: 0.1,
          far: 100,
        }}
        shadows
        gl={{ antialias: true, alpha: false }}
        style={{ background: '#3d6e20' }}
      >
        {/*
          One-finger / left-click drag  → rotate
          Two-finger pinch              → zoom
          Two-finger drag / right-click → pan
        */}
        <OrbitControls
          ref={controlsRef}
          enableRotate
          enableZoom
          enablePan
          rotateSpeed={0.6}
          zoomSpeed={1.0}
          panSpeed={0.8}
          minDistance={6}
          maxDistance={48}
          target={[0, 0, 0]}
          /* Limit polar angle so the camera can't flip under the board */
          maxPolarAngle={Math.PI / 2}
          /* Touch: 1 finger = rotate, 2 fingers = dolly+pan */
          touches={{
            ONE: 1,  /* ROTATE */
            TWO: 2,  /* DOLLY_PAN */
          } as any}
        />

        <Suspense fallback={null}>
          <SceneContent resetKey={resetKey} controlsRef={controlsRef} />
        </Suspense>
      </Canvas>
    </div>
  );
}
