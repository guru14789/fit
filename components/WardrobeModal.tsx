/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import React, { useState } from 'react';
import type { WardrobeItem, GarmentCategory } from '../types';
import { UploadCloudIcon, CheckCircleIcon, CameraIcon } from './icons';

interface WardrobePanelProps {
  onGarmentSelect: (garmentFile: File, garmentInfo: WardrobeItem) => void;
  activeGarmentIds: string[];
  isLoading: boolean;
  wardrobe: WardrobeItem[];
  catalog: WardrobeItem[];
}

// Helper to convert image URL to a File object by fetching it as a blob, avoiding canvas-related CORS issues.
const urlToFile = async (url: string, filename: string): Promise<File> => {
    try {
        // Fetch the image data
        const response = await fetch(url);
        if (!response.ok) {
            throw new Error(`Network response was not ok: ${response.statusText}`);
        }
        // Create a blob from the response
        const blob = await response.blob();
        
        // Create a File object from the blob
        return new File([blob], filename, { type: blob.type || 'image/png' });
    } catch (error) {
        console.error(`Error fetching image from ${url}:`, error);
        throw new Error('Could not download image. Please check your network connection and the image source.');
    }
};

const CATEGORIES: (GarmentCategory | 'All')[] = ['All', 'Tops', 'Outerwear', 'Bottoms'];

const WardrobePanel: React.FC<WardrobePanelProps> = ({ onGarmentSelect, activeGarmentIds, isLoading, wardrobe, catalog }) => {
    const [error, setError] = useState<string | null>(null);
    const [wardrobeCategory, setWardrobeCategory] = useState<GarmentCategory | 'All'>('All');
    const [discoverCategory, setDiscoverCategory] = useState<GarmentCategory | 'All'>('All');
    const [isDragging, setIsDragging] = useState(false);

    const handleGarmentClick = async (item: WardrobeItem) => {
        if (isLoading || activeGarmentIds.includes(item.id)) return;
        setError(null);
        try {
            const fileExtension = item.url.split('.').pop() || 'png';
            const filename = `${item.id}.${fileExtension}`;
            const file = await urlToFile(item.url, filename);
            onGarmentSelect(file, item);
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred.';
            setError(`Failed to load wardrobe item. ${errorMessage}`);
            console.error(`Failed to load and convert wardrobe item from URL: ${item.url}.`, err);
        }
    };

    const handleFileUpload = (file: File | null) => {
        if (!file) return;
        
        if (!file.type.startsWith('image/')) {
            setError('Please select an image file.');
            return;
        }
        setError(null);
        const customGarmentInfo: WardrobeItem = {
            id: `custom-${Date.now()}`,
            name: file.name,
            url: URL.createObjectURL(file),
            category: 'Tops', // Default category for uploads
        };
        onGarmentSelect(file, customGarmentInfo);
        // After a new item is uploaded, switch to the 'All' category
        // to ensure the user can see it in their wardrobe immediately.
        setWardrobeCategory('All');
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            handleFileUpload(e.target.files[0]);
        }
        // By setting the value to empty, we ensure the onChange event fires even if the same file is selected again.
        e.target.value = '';
    };

    const handleDragEnter = (e: React.DragEvent<HTMLLabelElement>) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.dataTransfer.items && e.dataTransfer.items.length > 0) {
            setIsDragging(true);
        }
    };

    const handleDragLeave = (e: React.DragEvent<HTMLLabelElement>) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
    };
    
    const handleDragOver = (e: React.DragEvent<HTMLLabelElement>) => {
        e.preventDefault();
        e.stopPropagation();
    };

    const handleDrop = (e: React.DragEvent<HTMLLabelElement>) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);

        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            handleFileUpload(e.dataTransfer.files[0]);
        }
    };
    
    const filteredWardrobe = wardrobe.filter(item => 
      wardrobeCategory === 'All' || item.category === wardrobeCategory
    );
    
    const discoverableItems = catalog.filter(c => !wardrobe.some(w => w.id === c.id));
    const filteredDiscover = discoverableItems.filter(item => 
      discoverCategory === 'All' || item.category === discoverCategory
    );

  return (
    <div className="flex flex-col gap-8">
        {/* My Wardrobe Section */}
        <div>
          <h2 className="text-2xl font-serif text-brand-dark border-b border-gray-800 pb-3 mb-4">My Wardrobe</h2>
          <div className="flex items-center gap-2 mb-4">
            {CATEGORIES.map(category => (
              <button 
                key={category}
                onClick={() => setWardrobeCategory(category)}
                className={`px-3 py-1.5 text-sm font-semibold rounded-full transition-colors ${wardrobeCategory === category ? 'bg-brand-accent text-white' : 'bg-gray-800 text-gray-300 hover:bg-gray-700'}`}
              >
                {category}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-3 gap-3">
            {filteredWardrobe.map((item) => {
              const isActive = activeGarmentIds.includes(item.id);
              return (
                  <button
                  key={item.id}
                  onClick={() => handleGarmentClick(item)}
                  disabled={isLoading || isActive}
                  className="relative aspect-square border border-gray-800 rounded-xl overflow-hidden transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-accent group disabled:opacity-60 disabled:cursor-not-allowed hover:scale-105 hover:shadow-md"
                  aria-label={`Select ${item.name}`}
                  >
                  <img src={item.url} alt={item.name} className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <p className="text-white text-xs font-bold text-center p-1">{item.name}</p>
                  </div>
                  {isActive && (
                      <div className="absolute inset-0 bg-brand-accent/80 flex items-center justify-center">
                          <CheckCircleIcon className="w-8 h-8 text-white" />
                      </div>
                  )}
                  </button>
              );
            })}
            <label
              htmlFor="custom-garment-upload"
              onDragEnter={handleDragEnter}
              onDragLeave={handleDragLeave}
              onDragOver={handleDragOver}
              onDrop={handleDrop}
              className={`relative aspect-square border-2 border-dashed rounded-xl flex flex-col items-center justify-center transition-colors ${
                isLoading ? 'cursor-not-allowed bg-gray-900' : 'cursor-pointer'
              } ${
                isDragging
                  ? 'border-brand-accent text-brand-accent bg-gray-900/50'
                  : 'border-gray-700 text-gray-400 hover:border-brand-accent hover:text-brand-accent'
              }`}
            >
                <UploadCloudIcon className="w-6 h-6 mb-1"/>
                <span className="text-xs text-center px-1">{isDragging ? 'Drop to upload' : 'Upload'}</span>
                <input id="custom-garment-upload" type="file" className="hidden" accept="image/png, image/jpeg, image/webp, image/avif, image/heic, image/heif" onChange={handleFileChange} disabled={isLoading}/>
            </label>
            <label htmlFor="camera-garment-upload" className={`relative aspect-square border-2 border-dashed border-gray-700 rounded-xl flex flex-col items-center justify-center text-gray-400 transition-colors ${isLoading ? 'cursor-not-allowed bg-gray-900' : 'hover:border-brand-accent hover:text-brand-accent cursor-pointer'}`}>
                <CameraIcon className="w-6 h-6 mb-1"/>
                <span className="text-xs text-center">Camera</span>
                <input id="camera-garment-upload" type="file" className="hidden" accept="image/*" capture="user" onChange={handleFileChange} disabled={isLoading}/>
            </label>
          </div>
          {filteredWardrobe.length === 0 && wardrobeCategory !== 'All' && (
               <p className="text-center text-sm text-gray-400 mt-4">No items in this category. Try uploading one!</p>
          )}
        </div>

        {/* Discover Items Section */}
        {discoverableItems.length > 0 && (
            <div>
              <h2 className="text-2xl font-serif text-brand-dark border-b border-gray-800 pb-3 mb-4">Discover Items</h2>
              <div className="flex items-center gap-2 mb-4">
                {CATEGORIES.map(category => (
                  <button 
                    key={category}
                    onClick={() => setDiscoverCategory(category)}
                    className={`px-3 py-1.5 text-sm font-semibold rounded-full transition-colors ${discoverCategory === category ? 'bg-brand-accent text-white' : 'bg-gray-800 text-gray-300 hover:bg-gray-700'}`}
                  >
                    {category}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-3 gap-3">
                {filteredDiscover.map((item) => (
                    <button
                      key={item.id}
                      onClick={() => handleGarmentClick(item)}
                      disabled={isLoading}
                      className="relative aspect-square border border-gray-800 rounded-xl overflow-hidden transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-accent group disabled:opacity-60 disabled:cursor-not-allowed"
                      aria-label={`Select ${item.name}`}
                    >
                      <img src={item.url} alt={item.name} className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105" />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent flex items-end justify-center p-2" aria-hidden="true">
                        <p className="text-white text-xs font-bold text-center leading-tight">{item.name}</p>
                      </div>
                    </button>
                ))}
              </div>
              {filteredDiscover.length === 0 && discoverCategory !== 'All' && (
                <p className="text-center text-sm text-gray-400 mt-4">No new items to discover in this category.</p>
              )}
            </div>
        )}
        {error && <p className="text-red-400 text-sm mt-4">{error}</p>}
    </div>
  );
};

export default WardrobePanel;