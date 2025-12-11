
"use client";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

interface Sticker {
  id: string;
  name: string;
  texture: THREE.Texture;
  position: THREE.Vector3;
  rotation: THREE.Euler;
  scale: THREE.Vector3;
}

interface HelmetSceneProps {
  selectedSticker?: string | null;
  onStickerAdded?: (sticker: Sticker) => void;
  stickers?: Sticker[];
}

export default function HelmetScene({ 
  selectedSticker = null, 
  onStickerAdded, 
  stickers = [] 
}: HelmetSceneProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const helmetRef = useRef<THREE.Group | null>(null);
  const raycasterRef = useRef<THREE.Raycaster>(new THREE.Raycaster());
  const mouseRef = useRef<THREE.Vector2>(new THREE.Vector2());
  const stickerSpritesRef = useRef<THREE.Sprite[]>([]);
  const [isLoading, setIsLoading] = useState(true);


  // Initialize 3D scene
  useEffect(() => {
    if (!mountRef.current) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x1a1a1a);

    const camera = new THREE.PerspectiveCamera(
      70,
      mountRef.current.clientWidth / mountRef.current.clientHeight,
      0.1,
      1000
    );
    camera.position.set(0, 0, 3);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(mountRef.current.clientWidth, mountRef.current.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    mountRef.current.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;

    // Enhanced lighting setup
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
    scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 1.2);
    directionalLight.position.set(5, 5, 5);
    directionalLight.castShadow = true;
    directionalLight.shadow.mapSize.width = 2048;
    directionalLight.shadow.mapSize.height = 2048;
    scene.add(directionalLight);


    const fillLight = new THREE.DirectionalLight(0x4488ff, 0.3);
    fillLight.position.set(-5, -5, -5);
    scene.add(fillLight);

    // Load helmet model
    const loader = new GLTFLoader();
    loader.load(
      "/models/helmet_v1.glb",
      (gltf) => {
        const helmet = gltf.scene;
        helmet.scale.set(1.2, 1.2, 1.2);
        helmet.position.set(0, 0, 0);
        helmet.castShadow = true;
        helmet.receiveShadow = true;
        
        // Improve material quality
        helmet.traverse((child) => {
          if (child instanceof THREE.Mesh) {
            if (child.material instanceof THREE.MeshStandardMaterial) {
              child.material.metalness = 0.1;
              child.material.roughness = 0.3;
              child.material.envMapIntensity = 1.0;
            }
          }
        });
        
        scene.add(helmet);
        helmetRef.current = helmet;
        setIsLoading(false);
      },
      (progress) => {
        console.log(`Loading: ${((progress.loaded / progress.total) * 100).toFixed(2)}%`);
      },
      (error) => {
        console.error('Error loading model:', error);
        setIsLoading(false);
      }
    );

    // Store references
    sceneRef.current = scene;
    cameraRef.current = camera;
    rendererRef.current = renderer;

    // Animation loop
    const animate = () => {
      requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    };
    animate();

    // Handle window resize
    const handleResize = () => {
      if (mountRef.current && camera && renderer) {
        camera.aspect = mountRef.current.clientWidth / mountRef.current.clientHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(mountRef.current.clientWidth, mountRef.current.clientHeight);
      }
    };
    window.addEventListener('resize', handleResize);

    // Cleanup
    return () => {
      window.removeEventListener('resize', handleResize);
      if (mountRef.current && renderer.domElement) {
        mountRef.current.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, []);

  // Handle sticker placement on model click
  const handleModelClick = (event: MouseEvent) => {
    if (!selectedSticker || !helmetRef.current || !cameraRef.current || !sceneRef.current) return;

    const rect = mountRef.current?.getBoundingClientRect();
    if (!rect) return;

    // Calculate mouse position in normalized device coordinates
    mouseRef.current.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    mouseRef.current.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

    // Update raycaster
    raycasterRef.current.setFromCamera(mouseRef.current, cameraRef.current);

    // Find intersections with helmet
    const intersects = raycasterRef.current.intersectObject(helmetRef.current, true);
    
    if (intersects.length > 0) {
      const intersection = intersects[0];
      
      // Create sticker sprite at intersection point
      createStickerAtPosition(intersection.point, intersection.face?.normal);
    }
  };

  // Create and place sticker sprite
  const createStickerAtPosition = (position: THREE.Vector3, normal?: THREE.Vector3 | null) => {
    if (!selectedSticker || !sceneRef.current) return;

    const textureLoader = new THREE.TextureLoader();
    textureLoader.load(selectedSticker, (texture) => {
      // Create sprite material
      const material = new THREE.SpriteMaterial({
        map: texture,
        transparent: true,
        alphaTest: 0.1
      });

      // Create sprite
      const sprite = new THREE.Sprite(material);
      sprite.position.copy(position);
      
      // Offset sprite slightly above surface to prevent z-fighting
      if (normal) {
        sprite.position.add(normal.clone().multiplyScalar(0.01));
      }
      
      // Set sticker scale
      sprite.scale.set(0.5, 0.5, 1);
      
      // Add to scene
      sceneRef.current?.add(sprite);
      stickerSpritesRef.current.push(sprite);

      // Create sticker data
      const sticker: Sticker = {
        id: Date.now().toString(),
        name: selectedSticker.split('/').pop() || 'Sticker',
        texture: texture,
        position: sprite.position.clone(),
        rotation: sprite.rotation.clone(),
        scale: sprite.scale.clone()
      };

      // Notify parent component
      onStickerAdded?.(sticker);
    });
  };

  // Add click event listener
  useEffect(() => {
    const canvas = mountRef.current?.querySelector('canvas');
    if (canvas) {
      canvas.addEventListener('click', handleModelClick);
      return () => canvas.removeEventListener('click', handleModelClick);
    }
  }, [selectedSticker]);

  // Update existing stickers
  useEffect(() => {
    if (!sceneRef.current) return;

    // Clear existing stickers
    stickerSpritesRef.current.forEach(sprite => {
      sceneRef.current?.remove(sprite);
    });
    stickerSpritesRef.current = [];

    // Add updated stickers
    stickers.forEach(sticker => {
      const material = new THREE.SpriteMaterial({
        map: sticker.texture,
        transparent: true,
        alphaTest: 0.1
      });

      const sprite = new THREE.Sprite(material);
      sprite.position.copy(sticker.position);
      sprite.rotation.copy(sticker.rotation);
      sprite.scale.copy(sticker.scale);

      sceneRef.current?.add(sprite);
      stickerSpritesRef.current.push(sprite);
    });
  }, [stickers]);

  return (
    <div className="relative">
      <div ref={mountRef} className="w-full h-[500px]" />
      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-100 bg-opacity-75">
          <div className="text-lg">Loading 3D Model...</div>
        </div>
      )}
      {selectedSticker && !isLoading && (
        <div className="absolute top-4 left-4 bg-black bg-opacity-50 text-white p-2 rounded text-sm">
          Click on the helmet to place the sticker
        </div>
      )}
    </div>
  );
}
