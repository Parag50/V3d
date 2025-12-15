# UV Mapping Implementation Plan for Stickers

## Current State Analysis
- Using THREE.Sprite objects for sticker placement
- Stickers float above surface, causing z-fighting issues
- Independent lighting and material properties
- 2D textures that always face camera

## UV Mapping Implementation Steps

### 1. Texture Atlas System
- [ ] Create texture atlas combining multiple stickers
- [ ] Implement atlas coordinate system for sticker positioning
- [ ] Load and manage sticker textures efficiently

### 2. UV Coordinate Mapping
- [ ] Convert 3D world coordinates to UV coordinates
- [ ] Calculate proper UV mapping for helmet surface
- [ ] Handle different mesh geometries and UV layouts

### 3. Dynamic Texture Generation
- [ ] Create base helmet texture from original material
- [ ] Implement sticker blending onto base texture
- [ ] Generate new helmet texture with applied stickers

### 4. Material System Update
- [ ] Replace sprite-based system with texture-based system
- [ ] Update helmet material with dynamic textures
- [ ] Maintain proper lighting and material properties

### 5. Sticker Management
- [ ] Update sticker interface and data structures
- [ ] Implement sticker addition/removal with UV mapping
- [ ] Handle sticker positioning and scaling via UV coordinates

### 6. Performance Optimization
- [ ] Implement texture caching system
- [ ] Optimize UV coordinate calculations
- [ ] Minimize texture regeneration frequency

### 7. UI Integration
- [ ] Update sticker library interface
- [ ] Maintain current sticker selection workflow
- [ ] Preserve applied stickers list functionality

## Technical Implementation Details

### Core Components to Modify:
1. **HelmetScene.tsx**: Main 3D scene logic
2. **page.tsx**: Sticker management and UI
3. **Sticker Interface**: Update for UV mapping

### New Features:
- Texture atlas management
- UV coordinate conversion
- Dynamic texture generation
- Material system integration

### Benefits:
- Stickers become part of model surface
- Proper lighting and shading
- No z-fighting issues
- More realistic appearance
- Better performance for multiple stickers

## Implementation Timeline
1. Setup texture atlas system
2. Implement UV coordinate mapping
3. Create dynamic texture generation
4. Integrate with existing UI
5. Testing and optimization
