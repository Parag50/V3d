"use client";
import { useEffect, useRef } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

interface ModelSceneProps {
  positionX: number;
  positionY: number;
  positionZ: number;
  rotation: number;
  scale: number;
  sticker: string | null;
}

export default function ModelScene({ positionX, positionY, positionZ, rotation, scale, sticker }: ModelSceneProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const modelRef = useRef<THREE.Group | null>(null);

  useEffect(() => {
    if (!mountRef.current) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x111111);

    const camera = new THREE.PerspectiveCamera(
      70,
      mountRef.current.clientWidth / mountRef.current.clientHeight,
      0.1,
      1000
    );
    camera.position.z = 10;

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(
      mountRef.current.clientWidth,
      mountRef.current.clientHeight
    );
    mountRef.current.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);

    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
    scene.add(ambientLight);

    const light = new THREE.DirectionalLight(0xffffff, 1.2);
    light.position.set(5, 5, 5);
    scene.add(light);

    const loader = new GLTFLoader();
    loader.load("/models/model.glb", (gltf) => {
      const model = gltf.scene;
      model.scale.set(0.5, 0.5, 0.5);
      scene.add(model);
      modelRef.current = model;
    });

    const animate = () => {
      requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    // Cleanup
    return () => {
      mountRef.current?.removeChild(renderer.domElement);
    };
  }, []);

  useEffect(() => {
    if (modelRef.current) {
      modelRef.current.position.set(positionX, positionY, positionZ);
      modelRef.current.rotation.y = rotation;
      modelRef.current.scale.set(scale, scale, scale);
    }
  }, [positionX, positionY, positionZ, rotation, scale]);

  useEffect(() => {
    if (sticker && modelRef.current) {
      const textureLoader = new THREE.TextureLoader();
      textureLoader.load(sticker, (texture) => {
        modelRef.current?.traverse((child) => {
          if (child instanceof THREE.Mesh && child.material instanceof THREE.MeshStandardMaterial) {
            child.material.map = texture;
            child.material.needsUpdate = true;
          }
        });
      });
    }
  }, [sticker]);

  return <div ref={mountRef} className="w-full h-[500px]" />;
}
