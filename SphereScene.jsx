import React, { useRef, useMemo } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Sphere, Line, Stars } from '@react-three/drei';
import * as THREE from 'three';

function CyberEarth() {
    const meshRef = useRef();
    const wireframeRef = useRef();

    useFrame((state) => {
        const time = state.clock.getElapsedTime();
        if (meshRef.current) {
            meshRef.current.rotation.y = time * 0.1;
        }
        if (wireframeRef.current) {
            wireframeRef.current.rotation.y = time * 0.1;
            wireframeRef.current.rotation.x = Math.sin(time * 0.2) * 0.1;
        }
    });

    return (
        <group>
            {/* Inner dark core to block background */}
            <Sphere args={[1, 32, 32]} ref={meshRef}>
                <meshBasicMaterial color="#000510" />
            </Sphere>

            {/* Wireframe overlay */}
            <Sphere args={[1.02, 32, 32]} ref={wireframeRef}>
                <meshBasicMaterial
                    color="#00aaff"
                    wireframe
                    transparent
                    opacity={0.3}
                />
            </Sphere>

            {/* Glowing atmosphere effect (simple) */}
            <Sphere args={[1.1, 32, 32]}>
                <meshBasicMaterial
                    color="#0044aa"
                    transparent
                    opacity={0.1}
                    side={THREE.BackSide}
                />
            </Sphere>
        </group>
    );
}

function ConnectionLines({ peers }) {
    const { size, camera, viewport } = useThree();

    const lines = useMemo(() => {
        const myCenterX = window.screenX + window.innerWidth / 2;
        const myCenterY = window.screenY + window.innerHeight / 2;

        return Object.values(peers).map(peer => {
            // Calculate delta in screen pixels
            const dx = peer.centerX - myCenterX;
            const dy = peer.centerY - myCenterY;

            // Convert to world units
            // viewport.width is the width of the visible plane at z=0
            // size.width is the canvas width in pixels
            const worldX = (dx / size.width) * viewport.width;
            const worldY = -(dy / size.height) * viewport.height; // Invert Y

            return new THREE.Vector3(worldX, worldY, 0);
        });
    }, [peers, size, viewport]);

    return (
        <>
            {lines.map((endPoint, i) => (
                <Line
                    key={i}
                    points={[[0, 0, 0], endPoint]}
                    color="#00ffff"
                    lineWidth={2}
                    transparent
                    opacity={0.5}
                    dashed={false}
                />
            ))}
        </>
    );
}

export default function SphereScene({ peers }) {
    return (
        <div style={{ width: '100vw', height: '100vh', background: '#050510' }}>
            <Canvas camera={{ position: [0, 0, 5] }}>
                <color attach="background" args={['#050510']} />
                <ambientLight intensity={0.5} />
                <pointLight position={[10, 10, 10]} intensity={1} />

                <CyberEarth />
                <ConnectionLines peers={peers} />

                <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
                <OrbitControls enableZoom={false} />
            </Canvas>
        </div>
    );
}
