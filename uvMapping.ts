import * as THREE from "three";

// Interface for UV mapped sticker
export interface UVSticker {
  id: string;
  name: string;
  texture: THREE.Texture;
  uvPosition: THREE.Vector2; // UV coordinates (0-1 range)
  uvScale: number; // Size in UV space
  rotation: number; // Rotation in UV space
}

// Interface for texture atlas
export interface TextureAtlas {
  canvas: HTMLCanvasElement;
  context: CanvasRenderingContext2D;
  size: number; // Atlas size (e.g., 2048x2048)
  stickers: Map<string, {
    uvOffset: THREE.Vector2;
    uvScale: THREE.Vector2;
    texture: THREE.Texture;
  }>;
}

// Create a texture atlas for stickers
export function createTextureAtlas(stickerSize: number = 512): TextureAtlas {
  const atlasSize = 2048; // Common atlas size
  const stickersPerRow = Math.floor(atlasSize / stickerSize);
  
  const canvas = document.createElement('canvas');
  canvas.width = atlasSize;
  canvas.height = atlasSize;
  const context = canvas.getContext('2d')!;
  
  // Clear canvas with transparent background
  context.clearRect(0, 0, atlasSize, atlasSize);
  
  return {
    canvas,
    context,
    size: atlasSize,
    stickers: new Map()
  };
}

// Add a sticker to the texture atlas
export function addStickerToAtlas(
  atlas: TextureAtlas, 
  stickerTexture: THREE.Texture, 
  stickerId: string,
  stickerSize: number = 512
): { uvOffset: THREE.Vector2; uvScale: THREE.Vector2 } {
  const stickersPerRow = Math.floor(atlas.size / stickerSize);
  const index = atlas.stickers.size;
  const row = Math.floor(index / stickersPerRow);
  const col = index % stickersPerRow;
  
  // Calculate UV coordinates
  const uvOffset = new THREE.Vector2(
    (col * stickerSize) / atlas.size,
    (row * stickerSize) / atlas.size
  );
  
  const uvScale = new THREE.Vector2(
    stickerSize / atlas.size,
    stickerSize / atlas.size
  );
  
  // Create canvas from texture
  const stickerCanvas = document.createElement('canvas');
  stickerCanvas.width = stickerSize;
  stickerCanvas.height = stickerSize;
  const stickerContext = stickerCanvas.getContext('2d')!;
  

  // Load texture image and draw to canvas
  const img = new Image();
  img.onload = () => {
    // Clear the area first
    stickerContext.clearRect(0, 0, stickerSize, stickerSize);
    
    // Draw sticker texture to canvas
    stickerContext.drawImage(img, 0, 0, stickerSize, stickerSize);
    
    // Copy to atlas
    const atlasX = col * stickerSize;
    const atlasY = row * stickerSize;
    atlas.context.drawImage(stickerCanvas, atlasX, atlasY);
  };
  
  img.crossOrigin = 'anonymous';
  if (stickerTexture.image instanceof HTMLImageElement) {
    img.src = stickerTexture.image.src;
  } else {
    console.error('Sticker texture image is not an HTMLImageElement');
  }
  
  // Store sticker info
  atlas.stickers.set(stickerId, {
    uvOffset,
    uvScale,
    texture: stickerTexture
  });
  
  return { uvOffset, uvScale };
}

// Convert world position to UV coordinates
export function worldToUV(
  worldPosition: THREE.Vector3,
  worldNormal: THREE.Vector3,
  helmetMesh: THREE.Mesh
): THREE.Vector2 | null {
  if (!helmetMesh.geometry.attributes.uv) {
    console.warn('Mesh does not have UV coordinates');
    return null;
  }
  
  // Create a raycaster to find the intersection point
  const raycaster = new THREE.Raycaster();
  raycaster.set(worldPosition.clone().add(worldNormal.clone().multiplyScalar(10)), worldNormal.clone().negate());
  
  const intersects = raycaster.intersectObject(helmetMesh);
  if (intersects.length === 0) return null;
  
  const intersection = intersects[0];
  if (!intersection.uv) return null;
  
  return intersection.uv.clone();
}

// Create a helmet texture with applied stickers
export function createHelmetTextureWithStickers(
  originalTexture: THREE.Texture,
  appliedStickers: UVSticker[],
  atlas: TextureAtlas
): THREE.Texture {

  // Create canvas for the final texture
  if (!(originalTexture.image instanceof HTMLImageElement)) {
    console.error('Original texture image is not an HTMLImageElement');
    return originalTexture; // Return original texture if conversion fails
  }
  
  const canvas = document.createElement('canvas');
  canvas.width = originalTexture.image.width;
  canvas.height = originalTexture.image.height;
  const context = canvas.getContext('2d')!;
  
  // Draw original helmet texture
  context.drawImage(originalTexture.image, 0, 0);
  
  // Apply each sticker
  appliedStickers.forEach(sticker => {
    const atlasSticker = atlas.stickers.get(sticker.id);
    if (!atlasSticker) return;
    
    // Calculate position in final texture
    const x = sticker.uvPosition.x * canvas.width;
    const y = sticker.uvPosition.y * canvas.height;
    const size = sticker.uvScale * canvas.width;
    
    // Create temporary canvas for sticker
    const stickerCanvas = document.createElement('canvas');
    stickerCanvas.width = size;
    stickerCanvas.height = size;
    const stickerContext = stickerCanvas.getContext('2d')!;
    
    // Get sticker texture from atlas
    const img = new Image();
    img.onload = () => {
      stickerContext.clearRect(0, 0, size, size);
      stickerContext.drawImage(img, 0, 0, size, size);
      
      // Apply rotation if needed
      if (sticker.rotation !== 0) {
        stickerContext.translate(size / 2, size / 2);
        stickerContext.rotate(sticker.rotation);
        stickerContext.translate(-size / 2, -size / 2);
      }
      
      // Draw to final canvas with alpha blending
      context.globalAlpha = 1.0;
      context.drawImage(stickerCanvas, x - size / 2, y - size / 2);
    };
    
    img.crossOrigin = 'anonymous';
    img.src = atlas.canvas.toDataURL();
  });
  
  // Create new texture from canvas
  const newTexture = new THREE.Texture(canvas);
  newTexture.needsUpdate = true;
  newTexture.wrapS = THREE.RepeatWrapping;
  newTexture.wrapT = THREE.RepeatWrapping;
  
  return newTexture;
}

// Generate UV coordinates for a sphere-like surface
export function generateSphereUV(position: THREE.Vector3, radius: number = 1): THREE.Vector2 {
  const phi = Math.atan2(position.z, position.x);
  const theta = Math.acos(position.y / radius);
  
  const u = (phi / (2 * Math.PI)) + 0.5;
  const v = theta / Math.PI;
  
  return new THREE.Vector2(u, v);
}

// Check if UV coordinates are valid
export function isValidUV(uv: THREE.Vector2): boolean {
  return uv.x >= 0 && uv.x <= 1 && uv.y >= 0 && uv.y <= 1;
}

// Calculate sticker scale based on desired world size
export function calculateUVScale(
  worldSize: number,
  uvPosition: THREE.Vector2,
  helmetMesh: THREE.Mesh
): number {
  if (!helmetMesh.geometry.attributes.uv) return 0.1;
  
  // Simple approximation - in real implementation, you'd calculate based on surface area
  const baseUVSize = 0.1; // Base size in UV space
  const worldToUVRatio = 0.01; // Conversion factor
  return Math.min(worldSize * worldToUVRatio, 0.2); // Cap at 20% of texture
}
