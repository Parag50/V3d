
"use client";
import { useState } from "react";
import HelmetScene from "./components/HelmetScene";
import Sidebar from "./components/Sidebar";
import * as THREE from "three";

interface Sticker {
  id: string;
  name: string;
  texture: THREE.Texture;
  position: THREE.Vector3;
  rotation: THREE.Euler;
  scale: THREE.Vector3;
}

export default function Home() {
  const [positionX, setPositionX] = useState(0);
  const [positionY, setPositionY] = useState(0);
  const [positionZ, setPositionZ] = useState(0);
  const [rotation, setRotation] = useState(0);
  const [scale, setScale] = useState(0.5);
  const [selectedSticker, setSelectedSticker] = useState<string | null>(null);
  const [appliedStickers, setAppliedStickers] = useState<Sticker[]>([]);

  const [stickerLibrary] = useState([
    { id: '1', name: 'Login', path: '/Stickers/Login.png' },
    { id: '2', name: 'Wireframe', path: '/Stickers/wireframe.jpg' }
  ]);

  return (
    <div className="flex h-screen bg-gray-100">
      <Sidebar />
      <main className="flex-1 p-8">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-2xl font-bold">3D Visual</h1>
          <div className="flex items-center space-x-4">
            <input type="text" placeholder="Search" className="p-2 border rounded-md" />
            <div className="w-8 h-8 bg-gray-300 rounded-full"></div>
            <div className="w-8 h-8 bg-gray-300 rounded-full"></div>
          </div>
        </div>
        <div className="mb-8">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl">Untitled Design</h2>
            <button className="px-4 py-2 bg-blue-500 text-white rounded-md">Replace Component</button>
          </div>
          <div className="flex space-x-2 overflow-x-auto">
            {[...Array(12)].map((_, i) => (
              <div key={i} className="w-24 h-24 bg-gray-200 rounded-md flex-shrink-0"></div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-8">
          <div>
            <h3 className="mb-4">3D Preview</h3>
            <div className="bg-white p-4 rounded-md">
              <HelmetScene 
                selectedSticker={selectedSticker}
                onStickerAdded={(sticker) => {
                  setAppliedStickers(prev => [...prev, sticker]);
                  setSelectedSticker(null); // Clear selection after adding
                }}
                stickers={appliedStickers}
              />
            </div>
          </div>
          <div>
            <h3 className="mb-4">Sticker Library</h3>
            <div className="bg-white p-4 rounded-md h-[500px] overflow-y-auto">
              <div className="grid grid-cols-2 gap-4">
                {stickerLibrary.map((sticker) => (
                  <div key={sticker.id} className="border rounded-lg p-2 hover:shadow-md transition-shadow">
                    <img 
                      src={sticker.path} 
                      alt={sticker.name}
                      className="w-full h-24 object-cover rounded mb-2"
                    />
                    <p className="text-sm font-medium">{sticker.name}</p>
                    <button
                      onClick={() => setSelectedSticker(sticker.path)}
                      className={`mt-2 w-full py-1 px-3 rounded text-sm ${
                        selectedSticker === sticker.path 
                          ? 'bg-blue-500 text-white' 
                          : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                      }`}
                    >
                      {selectedSticker === sticker.path ? 'Selected' : 'Select'}
                    </button>
                  </div>
                ))}
              </div>
              
              {selectedSticker && (
                <div className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
                  <p className="text-sm text-blue-800">
                    <strong>Sticker Selected:</strong> Click on the 3D helmet to place it
                  </p>
                  <button
                    onClick={() => setSelectedSticker(null)}
                    className="mt-2 text-sm text-blue-600 hover:text-blue-800 underline"
                  >
                    Clear Selection
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-8 mt-8">
          <div>
            <h3 className="mb-4">Applied Stickers ({appliedStickers.length})</h3>
            <div className="bg-white p-4 rounded-md h-48 overflow-y-auto">
              {appliedStickers.length === 0 ? (
                <div className="flex items-center justify-center h-full text-gray-500">
                  <p>No stickers applied yet</p>
                </div>
              ) : (
                <div className="grid grid-cols-3 gap-2">
                  {appliedStickers.map((sticker, index) => (
                    <div key={sticker.id} className="relative group">
                      <div className="w-16 h-16 bg-gray-100 rounded-md flex items-center justify-center overflow-hidden">
                        <canvas 
                          ref={(canvas) => {
                            if (canvas && sticker.texture) {
                              const ctx = canvas.getContext('2d');
                              if (ctx) {
                                // Create a simple preview of the sticker
                                canvas.width = 64;
                                canvas.height = 64;
                                ctx.fillStyle = '#e5e7eb';
                                ctx.fillRect(0, 0, 64, 64);
                                ctx.fillStyle = '#6b7280';
                                ctx.font = '10px Arial';
                                ctx.textAlign = 'center';
                                ctx.fillText(`#${index + 1}`, 32, 32);
                              }
                            }
                          }}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-50 transition-all duration-200 flex items-center justify-center">
                        <button 
                          onClick={() => setAppliedStickers(prev => prev.filter(s => s.id !== sticker.id))}
                          className="opacity-0 group-hover:opacity-100 bg-red-500 text-white text-xs px-2 py-1 rounded transition-opacity"
                        >
                          Remove
                        </button>
                      </div>
                      <p className="text-xs text-center mt-1 truncate">{sticker.name}</p>
                    </div>
                  ))}
                </div>
              )}
              
              {appliedStickers.length > 0 && (
                <div className="mt-4 pt-4 border-t">
                  <button 
                    onClick={() => setAppliedStickers([])}
                    className="w-full py-2 px-4 bg-red-500 text-white rounded-md hover:bg-red-600 transition-colors"
                  >
                    Clear All Stickers
                  </button>
                </div>
              )}
            </div>
          </div>
          <div>
            <h3 className="mb-4">Scene Controls</h3>
            <div className="bg-white p-4 rounded-md">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Camera Position</label>
                  <div className="text-xs text-gray-600 mb-2">Use mouse to rotate, scroll to zoom</div>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Lighting</label>
                  <div className="text-xs text-gray-600">Enhanced lighting with shadows enabled</div>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Interaction</label>
                  <div className="text-xs text-gray-600">
                    {selectedSticker ? 'Click helmet to place sticker' : 'Select a sticker to start placing'}
                  </div>
                </div>
                <div className="pt-4 border-t">
                  <h4 className="font-medium mb-2">Sticker Controls</h4>
                  <div className="space-y-2">
                    <button 
                      onClick={() => setSelectedSticker(null)}
                      disabled={!selectedSticker}
                      className={`w-full py-2 px-3 rounded text-sm ${
                        selectedSticker 
                          ? 'bg-gray-200 text-gray-700 hover:bg-gray-300' 
                          : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                      }`}
                    >
                      Cancel Selection
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
