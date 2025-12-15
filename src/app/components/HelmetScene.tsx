
"use client";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

// Professional sticker interface with gaming-quality properties
interface GamingSticker {
  id: string;
  name: string;
  texture: THREE.Texture;
  worldPosition: THREE.Vector3;
  worldNormal: THREE.Vector3;
  scale: number;
  rotation: number;
  opacity: number;
  blendMode: string;
  textureScale: number;
  materialProperties: {
    metalness: number;
    roughness: number;
    normalMapIntensity: number;
  };
}

interface HelmetSceneProps {
  selectedSticker?: string | null;
  onStickerAdded?: (sticker: GamingSticker) => void;
  stickers?: GamingSticker[];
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
  const helmetMeshRef = useRef<THREE.Mesh | null>(null);
  const originalTextureRef = useRef<THREE.Texture | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [bakedTexture, setBakedTexture] = useState<THREE.Texture | null>(null);

  // Initialize 3D scene with professional gaming setup
  useEffect(() => {
    if (!mountRef.current) return;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0a0a0a);

    const camera = new THREE.PerspectiveCamera(
      70,
      mountRef.current.clientWidth / mountRef.current.clientHeight,
      0.1,
      1000
    );
    camera.position.set(2, 1, 3);

    const renderer = new THREE.WebGLRenderer({ 
      antialias: true,
      powerPreference: "high-performance"
    });
    renderer.setSize(mountRef.current.clientWidth, mountRef.current.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    mountRef.current.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.maxDistance = 10;
    controls.minDistance = 1;

    // Professional gaming lighting setup
    const ambientLight = new THREE.AmbientLight(0x404040, 0.3);
    scene.add(ambientLight);

    // Key light (main lighting)
    const keyLight = new THREE.DirectionalLight(0xffffff, 1.0);
    keyLight.position.set(5, 5, 5);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.width = 2048;
    keyLight.shadow.mapSize.height = 2048;
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 50;
    scene.add(keyLight);

    // Fill light (soft shadows)
    const fillLight = new THREE.DirectionalLight(0x4488ff, 0.4);
    fillLight.position.set(-5, 2, -3);
    scene.add(fillLight);

    // Rim light (edge definition)
    const rimLight = new THREE.DirectionalLight(0xff8844, 0.6);
    rimLight.position.set(0, 3, -5);
    scene.add(rimLight);

    // Load helmet model with enhanced materials
    const loader = new GLTFLoader();
    loader.load(
      "/models/helmet_v1.glb",
      (gltf) => {
        const helmet = gltf.scene;
        helmet.scale.set(1.5, 1.5, 1.5);
        helmet.position.set(0, 0, 0);
        helmet.castShadow = true;
        helmet.receiveShadow = true;
        
        // Enhanced material properties for gaming quality
        helmet.traverse((child) => {
          if (child instanceof THREE.Mesh) {
            if (child.material instanceof THREE.MeshStandardMaterial) {
              // Store original texture for baking
              if (child.material.map) {
                originalTextureRef.current = child.material.map.clone();
                helmetMeshRef.current = child;
              }
              
              // Apply gaming-quality material properties
              child.material.metalness = 0.2;
              child.material.roughness = 0.4;
              child.material.envMapIntensity = 1.5;
              child.material.normalScale = new THREE.Vector2(0.5, 0.5);
              
              // Enable advanced rendering features
              child.material.onBeforeCompile = (shader) => {
                shader.uniforms.uTime = { value: 0 };
                shader.uniforms.uStickerOpacity = { value: 1.0 };
              };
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

    // Animation loop with time-based effects
    const clock = new THREE.Clock();
    const animate = () => {
      const deltaTime = clock.getDelta();
      
      requestAnimationFrame(animate);
      controls.update();
      
      // Update shader uniforms if available
      if (helmetMeshRef.current && helmetMeshRef.current.material instanceof THREE.MeshStandardMaterial) {
        const material = helmetMeshRef.current.material;
        if (material.userData.shader) {
          material.userData.shader.uniforms.uTime.value += deltaTime;
        }
      }
      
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
      
      // Create professional gaming sticker at intersection point
      createGamingStickerAtPosition(intersection.point, intersection.face?.normal, intersection.uv);
    }
  };

  // Create professional gaming-style sticker
  const createGamingStickerAtPosition = (position: THREE.Vector3, normal?: THREE.Vector3 | null, uv?: THREE.Vector2) => {
    if (!selectedSticker || !helmetMeshRef.current) return;

    console.log('Creating gaming-quality sticker at:', position);

    const textureLoader = new THREE.TextureLoader();
    textureLoader.load(
      selectedSticker,
      (stickerTexture) => {
        console.log('Gaming sticker texture loaded with professional blending');
        
        // Apply gaming-quality texture settings
        stickerTexture.wrapS = THREE.ClampToEdgeWrapping;
        stickerTexture.wrapT = THREE.ClampToEdgeWrapping;
        stickerTexture.minFilter = THREE.LinearMipmapLinearFilter;
        stickerTexture.magFilter = THREE.LinearFilter;
        stickerTexture.generateMipmaps = true;



        // Create professional baked texture
        if (!helmetMeshRef.current) {
          console.error('❌ Helmet mesh not found for texture baking');
          return;
        }
        
        const newBakedTexture = createProfessionalBakedTexture(
          originalTextureRef.current,
          stickerTexture,
          position,
          helmetMeshRef.current,
          uv
        );

        setBakedTexture(newBakedTexture);

        // Update material with baked texture
        const material = helmetMeshRef.current.material as THREE.MeshStandardMaterial;
        material.map = newBakedTexture;
        material.needsUpdate = true;

        // Create gaming sticker data
        const stickerId = Date.now().toString();
        const gamingSticker: GamingSticker = {
          id: stickerId,
          name: selectedSticker.split('/').pop() || 'Gaming Sticker',
          texture: stickerTexture,
          worldPosition: position.clone(),
          worldNormal: normal?.clone() || new THREE.Vector3(0, 1, 0),
          scale: 0.2,
          rotation: 0,
          opacity: 0.95,
          blendMode: 'multiply',
          textureScale: 1.0,
          materialProperties: {
            metalness: 0.1,
            roughness: 0.3,
            normalMapIntensity: 0.5
          }
        };

        console.log('Professional gaming sticker created:', gamingSticker);
        onStickerAdded?.(gamingSticker);
      },
      undefined,
      (error) => {
        console.error('Error loading gaming sticker texture:', error);
      }
    );
  };




  // Create professional baked texture with ADVANCED UV MAPPING
  const createProfessionalBakedTexture = (
    baseTexture: THREE.Texture | null,
    stickerTexture: THREE.Texture,
    position: THREE.Vector3,
    mesh: THREE.Mesh,
    uv?: THREE.Vector2
  ): THREE.Texture => {
    const canvas = document.createElement('canvas');
    canvas.width = 2048; // High resolution for UV mapping quality
    canvas.height = 2048;
    const context = canvas.getContext('2d')!;

    console.log('🗺️ UV MAPPING DEBUG:');
    console.log('  📍 World position:', position);
    console.log('  🖼️ Base texture exists:', !!baseTexture);
    console.log('  🎯 UV coordinates:', uv);
    
    // Fill with base texture or clean background
    if (baseTexture && baseTexture.image instanceof HTMLImageElement) {
      console.log('🖼️ Using original helmet texture as base');
      context.drawImage(baseTexture.image, 0, 0, canvas.width, canvas.height);
    } else {
      console.log('🎨 Creating neutral base for UV mapping test');
      // Create a neutral surface that shows UV mapping clearly
      const gradient = context.createLinearGradient(0, 0, canvas.width, canvas.height);
      gradient.addColorStop(0, '#404040');
      gradient.addColorStop(0.5, '#606060');
      gradient.addColorStop(1, '#404040');
      context.fillStyle = gradient;
      context.fillRect(0, 0, canvas.width, canvas.height);
      
      // Add UV coordinate grid for debugging
      context.strokeStyle = '#00ff00';
      context.lineWidth = 1;
      for (let i = 0; i <= 8; i++) {
        const pos = (canvas.width / 8) * i;
        context.beginPath();
        context.moveTo(pos, 0);
        context.lineTo(pos, canvas.height);
        context.stroke();
        context.beginPath();
        context.moveTo(0, pos);
        context.lineTo(canvas.width, pos);
        context.stroke();
      }
    }

    // ADVANCED UV MAPPING: Convert world position to accurate UV coordinates
    let stickerUV: THREE.Vector2;
    
    if (uv) {
      // Use provided UV coordinates (most accurate)
      stickerUV = uv.clone();
      console.log('📐 Using intersection UV:', stickerUV);
    } else if (mesh.geometry.attributes.uv) {
      // Calculate UV from world position using mesh geometry
      console.log('🔄 Calculating UV from world position...');
      
      // Convert world position to local coordinates
      const localPosition = mesh.worldToLocal(position.clone());
      const geometry = mesh.geometry;
      
      // Find closest vertex to calculate UV
      const positions = geometry.attributes.position;
      const uvs = geometry.attributes.uv;
      let closestUV = new THREE.Vector2(0.5, 0.5);
      let minDistance = Infinity;
      
      for (let i = 0; i < positions.count; i++) {
        const vertexPos = new THREE.Vector3(
          positions.getX(i),
          positions.getY(i),
          positions.getZ(i)
        );
        
        const distance = vertexPos.distanceTo(localPosition);
        if (distance < minDistance) {
          minDistance = distance;
          closestUV.set(uvs.getX(i), uvs.getY(i));
        }
      }
      
      stickerUV = closestUV;
      console.log('🎯 Calculated UV from geometry:', stickerUV, 'Distance:', minDistance);
    } else {
      // Fallback to center
      stickerUV = new THREE.Vector2(0.5, 0.5);
      console.log('⚠️ Using fallback UV (center)');
    }

    // Calculate sticker placement with OPTIMAL VISIBILITY
    const stickerSize = Math.min(canvas.width, canvas.height) * 0.15; // 15% size for clear visibility
    const x = stickerUV.x * canvas.width - stickerSize / 2;
    const y = (1 - stickerUV.y) * canvas.height - stickerSize / 2; // Flip Y coordinate

    console.log('🎯 STICKER PLACEMENT:');
    console.log('  📍 UV:', stickerUV);
    console.log('  📏 Size:', stickerSize, 'x', stickerSize);
    console.log('  📐 Pixel position:', Math.round(x), ',', Math.round(y));

    // Draw visible marker for UV location
    context.save();
    context.strokeStyle = '#ff0000';
    context.lineWidth = 4;
    context.beginPath();
    context.arc(stickerUV.x * canvas.width, (1 - stickerUV.y) * canvas.height, 10, 0, Math.PI * 2);
    context.stroke();
    context.restore();

    // Create and draw sticker with MAXIMUM visibility
    context.save();
    
    // Reset composite operation for clear visibility
    context.globalCompositeOperation = 'source-over';
    context.globalAlpha = 1.0;
    
    // Create high-contrast sticker canvas
    const stickerCanvas = document.createElement('canvas');
    stickerCanvas.width = stickerSize;
    stickerCanvas.height = stickerSize;
    const stickerContext = stickerCanvas.getContext('2d')!;
    
    if (stickerTexture.image instanceof HTMLImageElement) {
      // Clear with white background for maximum contrast
      stickerContext.fillStyle = '#ffffff';
      stickerContext.fillRect(0, 0, stickerSize, stickerSize);
      
      // Draw the sticker
      stickerContext.drawImage(stickerTexture.image, 0, 0, stickerSize, stickerSize);
      
      // Add white border for definition
      stickerContext.strokeStyle = '#ffffff';
      stickerContext.lineWidth = 3;
      stickerContext.strokeRect(1.5, 1.5, stickerSize - 3, stickerSize - 3);
      
      console.log('✅ Sticker processed with maximum visibility');
      
      // Apply to main canvas
      context.drawImage(stickerCanvas, Math.max(0, x), Math.max(0, y));
    }
    
    context.restore();

    // Create high-quality UV-mapped texture
    const uvMappedTexture = new THREE.Texture(canvas);
    uvMappedTexture.needsUpdate = true;
    uvMappedTexture.wrapS = THREE.ClampToEdgeWrapping;
    uvMappedTexture.wrapT = THREE.ClampToEdgeWrapping;
    uvMappedTexture.minFilter = THREE.LinearMipmapLinearFilter;
    uvMappedTexture.magFilter = THREE.LinearFilter;
    uvMappedTexture.generateMipmaps = true;
    
    console.log('🎉 UV-mapped texture created successfully!');
    return uvMappedTexture;
  };

  // Add click event listener
  useEffect(() => {
    const canvas = mountRef.current?.querySelector('canvas');
    if (canvas) {
      canvas.addEventListener('click', handleModelClick);
      return () => canvas.removeEventListener('click', handleModelClick);
    }
  }, [selectedSticker]);

  return (
    <div className="relative">
      <div ref={mountRef} className="w-full h-[500px]" />
      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-900 bg-opacity-90">
          <div className="text-white text-lg">Loading Gaming Model...</div>
        </div>
      )}
      {selectedSticker && !isLoading && (
        <div className="absolute top-4 left-4 bg-gradient-to-r from-purple-600 to-blue-600 text-white p-3 rounded-lg text-sm font-medium shadow-lg">
          🎮 Gaming Mode: Click to apply professional sticker
        </div>
      )}
    </div>
  );
}

