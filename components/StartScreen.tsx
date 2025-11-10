/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React, { useState, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { UploadCloudIcon } from './icons';
import { Compare } from './ui/compare';
import { generateModelImage } from '../services/geminiService';
// FIX: Spinner is a default export, so it should be imported without curly braces.
import Spinner from './Spinner';
import { getFriendlyErrorMessage } from '../lib/utils';

interface StartScreenProps {
  onModelFinalized: (modelUrl: string) => void;
}

const BODY_TYPE_OPTIONS = ["slimmer build", "more athletic build", "curvier build"];

const MODEL_GENERATION_MESSAGES = [
    "Analyzing your photo...",
    "Creating your digital model...",
    "Applying realistic textures...",
    "Setting up the virtual studio...",
    "Rendering the final model...",
    "Getting your model ready...",
];

const MODEL_REFINEMENT_MESSAGES = [
    "Making some adjustments...",
    "Refining the silhouette...",
    "Adding the finishing touches...",
    "Just a moment...",
];

const StartScreen: React.FC<StartScreenProps> = ({ onModelFinalized }) => {
  const [userImageUrl, setUserImageUrl] = useState<string | null>(null);
  const [userImageFile, setUserImageFile] = useState<File | null>(null);
  const [generatedModelUrl, setGeneratedModelUrl] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatingMessage, setGeneratingMessage] = useState('');
  const [isRefining, setIsRefining] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [stage, setStage] = useState<'upload' | 'compare' | 'refine'>('upload');
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    if (isGenerating) {
        const messages = isRefining ? MODEL_REFINEMENT_MESSAGES : MODEL_GENERATION_MESSAGES;
        let messageIndex = 0;
        setGeneratingMessage(messages[messageIndex]);
        const intervalId = setInterval(() => {
            messageIndex = (messageIndex + 1) % messages.length;
            setGeneratingMessage(messages[messageIndex]);
        }, 2500);
        return () => clearInterval(intervalId);
    }
  }, [isGenerating, isRefining]);

  const handleFileSelect = useCallback(async (file: File) => {
    if (!file.type.startsWith('image/')) {
        setError('Please select an image file.');
        return;
    }
    setUserImageFile(file);

    const reader = new FileReader();
    reader.onload = async (e) => {
        const dataUrl = e.target?.result as string;
        setUserImageUrl(dataUrl);
        setStage('compare');
        setIsRefining(false);
        setIsGenerating(true);
        setGeneratedModelUrl(null);
        setError(null);
        try {
            const result = await generateModelImage(file);
            setGeneratedModelUrl(result);
        } catch (err) {
            setError(getFriendlyErrorMessage(err, 'Failed to create model'));
            setUserImageUrl(null);
            setStage('upload');
        } finally {
            setIsGenerating(false);
        }
    };
    reader.readAsDataURL(file);
  }, []);
  
  const handleRefine = async (bodyType: string) => {
    if (!userImageFile || isGenerating) return;

    setIsRefining(true);
    setIsGenerating(true);
    setError(null);

    try {
        const newImageUrl = await generateModelImage(userImageFile, bodyType);
        setGeneratedModelUrl(newImageUrl);
    } catch (err) {
        setError(getFriendlyErrorMessage(err, 'Failed to refine model'));
    } finally {
        setIsGenerating(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFileSelect(e.target.files[0]);
    }
  };

  const reset = () => {
    setUserImageUrl(null);
    setGeneratedModelUrl(null);
    setIsGenerating(false);
    setError(null);
    setStage('upload');
    setUserImageFile(null);
  };

  const screenVariants = {
    initial: { opacity: 0, x: -20 },
    animate: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: 20 },
  };

  const handleDragEnter = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.dataTransfer.items && e.dataTransfer.items.length > 0) {
      setIsDragging(true);
    }
  };
  
  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
  };
  
  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelect(e.dataTransfer.files[0]);
    }
  };

  const renderUploader = () => (
    <motion.div
        key="uploader"
        className="w-full max-w-7xl mx-auto flex flex-col items-center justify-center gap-8 lg:gap-12 relative"
        variants={screenVariants}
        initial="initial"
        animate="animate"
        exit="exit"
        transition={{ duration: 0.4, ease: "easeInOut" }}
        onDragEnter={handleDragEnter}
    >
        <AnimatePresence>
            {isDragging && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="absolute inset-0 bg-gray-900/80 backdrop-blur-md flex flex-col items-center justify-center z-10 rounded-2xl border-4 border-dashed border-brand-accent"
                    onDragLeave={handleDragLeave}
                    onDragOver={handleDragOver}
                    onDrop={handleDrop}
                >
                    <UploadCloudIcon className="w-16 h-16 text-brand-accent animate-bounce" />
                    <p className="text-2xl font-serif text-brand-dark mt-4">Drop your image here</p>
                </motion.div>
            )}
        </AnimatePresence>
        <div className="flex flex-col items-center text-center">
        <div className="max-w-lg">
            <h1 className="text-5xl md:text-6xl font-serif font-bold text-brand-dark leading-tight">
              Your Style, Reimagined.
            </h1>
            <p className="mt-4 text-lg text-gray-300">
              See how that new outfit *really* looks on you. Upload a photo, or drag and drop it here, to create your personal model.
            </p>
            <hr className="my-8 border-gray-800" />
            <div className="flex flex-col items-center w-full gap-3">
            <label htmlFor="image-upload-start" className="w-full relative flex items-center justify-center px-8 py-4 text-base font-semibold text-white bg-brand-accent rounded-lg cursor-pointer group hover:bg-indigo-400 transition-colors active:scale-95">
                <UploadCloudIcon className="w-5 h-5 mr-3" />
                Upload Photo
            </label>
            <input id="image-upload-start" type="file" className="hidden" accept="image/png, image/jpeg, image/webp, image/avif, image/heic, image/heif" onChange={handleFileChange} />
            <p className="text-gray-400 text-sm">For the best results, use a clear, full-body photo. A face-only picture works too, but a full-body shot helps us create a more accurate model.</p>
            <p className="text-gray-400 text-xs mt-1">By uploading, you agree not to create harmful, explicit, or unlawful content. This service is for creative and responsible use only.</p>
            {error && <p className="text-red-400 text-sm mt-2">{error}</p>}
            </div>
        </div>
        </div>
    </motion.div>
  );

  const renderContent = () => {
    if (stage === 'upload') return renderUploader();

    if (stage === 'compare') {
      return (
        <motion.div
          key="compare"
          className="w-full max-w-6xl mx-auto h-full flex flex-col md:flex-row items-center justify-center gap-8 md:gap-12"
          variants={screenVariants}
          initial="initial"
          animate="animate"
          exit="exit"
          transition={{ duration: 0.4, ease: "easeInOut" }}
        >
          <div className="md:w-1/2 flex-shrink-0 flex flex-col items-center md:items-start">
            <div className="text-center md:text-left">
              <h1 className="text-4xl md:text-5xl font-serif font-bold text-brand-dark leading-tight">
                Your Digital Twin
              </h1>
              <p className="mt-2 text-md text-gray-300">
                Slide to compare your photo with your new digital model.
              </p>
            </div>
            
            {isGenerating && (
              <div className="flex items-center gap-3 text-lg text-brand-dark font-serif mt-6">
                <Spinner />
                <span>{generatingMessage}</span>
              </div>
            )}

            {error && 
              <div className="text-center md:text-left text-red-400 max-w-md mt-6">
                <p className="font-semibold">Oops, model generation failed.</p>
                <p className="text-sm mb-4">{error}</p>
                <button onClick={reset} className="text-sm font-semibold text-gray-300 hover:underline">Try Again</button>
              </div>
            }
            
            <AnimatePresence>
              {generatedModelUrl && !isGenerating && !error && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  transition={{ duration: 0.5 }}
                  className="flex flex-col sm:flex-row gap-4 mt-8"
                >
                  <button 
                    onClick={reset}
                    className="w-full sm:w-auto px-6 py-3 text-base font-semibold text-gray-200 bg-gray-800 rounded-md cursor-pointer hover:bg-gray-700 transition-colors"
                  >
                    Use Different Photo
                  </button>
                  <button 
                    onClick={() => setStage('refine')}
                    className="w-full sm:w-auto relative inline-flex items-center justify-center px-8 py-4 text-base font-semibold text-white bg-brand-accent rounded-lg cursor-pointer group hover:bg-indigo-400 transition-colors active:scale-95"
                  >
                    Fine-Tune Your Model &rarr;
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          <div className="md:w-1/2 w-full flex items-center justify-center">
            <div 
              className={`relative rounded-[1.25rem] transition-all duration-700 ease-in-out ${isGenerating ? 'border border-gray-700 animate-pulse' : 'border border-transparent'}`}
            >
              <Compare
                firstImage={userImageUrl}
                secondImage={generatedModelUrl ?? userImageUrl}
                slideMode="drag"
                className="w-[280px] h-[420px] sm:w-[320px] sm:h-[480px] lg:w-[400px] lg:h-[600px] rounded-2xl bg-gray-900"
              />
            </div>
          </div>
        </motion.div>
      )
    }

    if (stage === 'refine') {
        return (
            <motion.div
                key="refine"
                className="w-full max-w-6xl mx-auto h-full flex flex-col md:flex-row items-center justify-center gap-8 md:gap-12"
                variants={screenVariants}
                initial="initial"
                animate="animate"
                exit="exit"
                transition={{ duration: 0.4, ease: "easeInOut" }}
            >
                <div className="md:w-1/2 flex-shrink-0 flex flex-col items-center md:items-start">
                    <div className="text-center md:text-left">
                        <h1 className="text-4xl md:text-5xl font-serif font-bold text-brand-dark leading-tight">
                            Refine Your Model
                        </h1>
                        <p className="mt-2 text-md text-gray-300 max-w-lg">
                            Make some tweaks to your model's build for a better fit. This helps the AI adapt clothing more accurately to your shape.
                        </p>
                    </div>
                    
                    <div className="w-full max-w-md mt-8">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <button 
                                onClick={() => generatedModelUrl && onModelFinalized(generatedModelUrl)}
                                disabled={isGenerating}
                                className="w-full text-left px-4 py-3 text-base font-semibold text-gray-200 bg-gray-800 rounded-md cursor-pointer hover:bg-gray-700 transition-colors capitalize disabled:opacity-50"
                            >
                                Use As Is
                            </button>
                            {BODY_TYPE_OPTIONS.map(type => (
                                <button 
                                    key={type}
                                    onClick={() => handleRefine(type)}
                                    disabled={isGenerating}
                                    className="w-full text-left px-4 py-3 text-base font-semibold text-gray-200 bg-gray-800 rounded-md cursor-pointer hover:bg-gray-700 transition-colors capitalize disabled:opacity-50"
                                >
                                    {type}
                                </button>
                            ))}
                        </div>
                    </div>
                    
                    <div className="flex flex-col sm:flex-row gap-4 mt-8">
                        <button 
                            onClick={() => setStage('compare')}
                            className="w-full sm:w-auto px-6 py-3 text-base font-semibold text-gray-200 bg-gray-800/50 rounded-md cursor-pointer hover:bg-gray-700 transition-colors"
                        >
                           &larr; Back to Compare
                        </button>
                        <button 
                            onClick={() => onModelFinalized(generatedModelUrl!)}
                            disabled={!generatedModelUrl || isGenerating}
                            className="w-full sm:w-auto relative inline-flex items-center justify-center px-8 py-4 text-base font-semibold text-white bg-brand-accent rounded-lg cursor-pointer group hover:bg-indigo-400 transition-colors active:scale-95 disabled:opacity-50"
                        >
                            Let's Start Styling &rarr;
                        </button>
                    </div>

                </div>
                <div className="md:w-1/2 w-full flex items-center justify-center">
                    <div 
                        className={`relative rounded-[1.25rem] transition-all duration-700 ease-in-out`}
                    >
                      <div className="relative w-[280px] h-[420px] sm:w-[320px] sm:h-[480px] lg:w-[400px] lg:h-[600px] rounded-2xl bg-gray-900 overflow-hidden">
                        {isGenerating && (
                          <div className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center z-10">
                            <Spinner />
                            <p className="text-brand-dark font-serif mt-4">{generatingMessage}</p>
                          </div>
                        )}
                        {generatedModelUrl && <img src={generatedModelUrl} alt="Generated Model" className="w-full h-full object-cover"/>}
                      </div>
                    </div>
                </div>
            </motion.div>
        );
    }
  }

  return (
    <AnimatePresence mode="wait">
        {renderContent()}
    </AnimatePresence>
  );
};

export default StartScreen;