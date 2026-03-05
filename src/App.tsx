/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Upload, Heart, Sparkles, RefreshCw, Download, Camera, User, ArrowRight, Loader2 } from 'lucide-react';
import { generateReunionImage } from './services/gemini';

interface PhotoUploadProps {
  label: string;
  icon: React.ReactNode;
  onImageSelect: (base64: string) => void;
  image: string | null;
}

const PhotoUpload = ({ label, icon, onImageSelect, image }: PhotoUploadProps) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        onImageSelect(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div 
      onClick={() => fileInputRef.current?.click()}
      className="relative group cursor-pointer"
    >
      <div className={`
        aspect-square rounded-3xl border-2 border-dashed transition-all duration-300 flex flex-col items-center justify-center gap-4 overflow-hidden
        ${image ? 'border-transparent bg-stone-100' : 'border-stone-300 hover:border-stone-400 bg-white/50'}
      `}>
        {image ? (
          <img 
            src={image} 
            alt={label} 
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
        ) : (
          <>
            <div className="p-4 rounded-full bg-stone-100 text-stone-500 group-hover:scale-110 transition-transform duration-300">
              {icon}
            </div>
            <div className="text-center px-4">
              <p className="text-sm font-medium text-stone-600">{label}</p>
              <p className="text-xs text-stone-400 mt-1">Click to upload</p>
            </div>
          </>
        )}
      </div>
      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handleFileChange} 
        accept="image/*" 
        className="hidden" 
      />
      {image && (
        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center rounded-3xl">
          <p className="text-white text-sm font-medium">Change Photo</p>
        </div>
      )}
    </div>
  );
};

export default function App() {
  const [childImage, setChildImage] = useState<string | null>(null);
  const [adultImage, setAdultImage] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [resultImage, setResultImage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loadingMessage, setLoadingMessage] = useState("");

  const loadingMessages = [
    "Analyzing features...",
    "Matching childhood memories...",
    "Bridging the years...",
    "Creating a heartwarming embrace...",
    "Softening the lights...",
    "Finalizing your reunion..."
  ];

  const handleGenerate = async () => {
    if (!childImage || !adultImage) return;

    setIsGenerating(true);
    setError(null);
    
    let messageIndex = 0;
    const interval = setInterval(() => {
      setLoadingMessage(loadingMessages[messageIndex % loadingMessages.length]);
      messageIndex++;
    }, 3000);

    try {
      const result = await generateReunionImage(childImage, adultImage);
      setResultImage(result);
    } catch (err) {
      console.error(err);
      setError("Something went wrong while generating the image. Please try again.");
    } finally {
      clearInterval(interval);
      setIsGenerating(false);
    }
  };

  const handleReset = () => {
    setChildImage(null);
    setAdultImage(null);
    setResultImage(null);
    setError(null);
  };

  const downloadImage = () => {
    if (!resultImage) return;
    const link = document.createElement('a');
    link.href = resultImage;
    link.download = 'reunify-moment.png';
    link.click();
  };

  return (
    <div className="min-h-screen bg-stone-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <header className="text-center mb-12">
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-stone-200 text-stone-600 text-xs font-bold tracking-widest uppercase mb-4"
          >
            <Sparkles size={12} />
            AI Powered Reunion
          </motion.div>
          <motion.h1 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-6xl font-display font-bold tracking-tight text-stone-900 mb-4"
          >
            REUNIFY
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-stone-500 max-w-md mx-auto"
          >
            Bridge the gap between your past and present. Upload two photos of yourself to see your younger and older selves together.
          </motion.p>
        </header>

        <main className="glass-card p-8 md:p-12">
          <AnimatePresence mode="wait">
            {!resultImage ? (
              <motion.div 
                key="upload-step"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.05 }}
                className="space-y-12"
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <PhotoUpload 
                    label="Childhood Photo" 
                    icon={<Camera size={24} />} 
                    image={childImage}
                    onImageSelect={setChildImage}
                  />
                  <PhotoUpload 
                    label="Adult Photo" 
                    icon={<User size={24} />} 
                    image={adultImage}
                    onImageSelect={setAdultImage}
                  />
                </div>

                <div className="flex flex-col items-center gap-4">
                  <button
                    onClick={handleGenerate}
                    disabled={!childImage || !adultImage || isGenerating}
                    className={`
                      relative overflow-hidden group px-8 py-4 rounded-2xl font-bold text-lg transition-all duration-300 flex items-center gap-3
                      ${!childImage || !adultImage || isGenerating 
                        ? 'bg-stone-200 text-stone-400 cursor-not-allowed' 
                        : 'bg-stone-900 text-white hover:bg-stone-800 hover:shadow-2xl hover:-translate-y-1 active:translate-y-0'}
                    `}
                  >
                    {isGenerating ? (
                      <>
                        <Loader2 className="animate-spin" size={20} />
                        <span>Generating...</span>
                      </>
                    ) : (
                      <>
                        <Heart size={20} className="group-hover:scale-125 transition-transform duration-300" />
                        <span>Generate Reunion</span>
                        <ArrowRight size={20} />
                      </>
                    )}
                  </button>
                  
                  {isGenerating && (
                    <motion.p 
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="text-stone-500 text-sm animate-pulse"
                    >
                      {loadingMessage}
                    </motion.p>
                  )}

                  {error && (
                    <p className="text-red-500 text-sm font-medium">{error}</p>
                  )}
                </div>
              </motion.div>
            ) : (
              <motion.div 
                key="result-step"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-col items-center gap-8"
              >
                <div className="relative group w-full max-w-2xl aspect-[4/5] rounded-3xl overflow-hidden shadow-2xl bg-white">
                  <img 
                    src={resultImage} 
                    alt="Reunion Result" 
                    className="w-full h-full object-contain"
                    referrerPolicy="no-referrer"
                  />
                </div>

                <div className="flex flex-wrap justify-center gap-4">
                  <button
                    onClick={downloadImage}
                    className="px-6 py-3 rounded-xl bg-stone-900 text-white font-bold flex items-center gap-2 hover:bg-stone-800 transition-colors"
                  >
                    <Download size={18} />
                    Download Moment
                  </button>
                  <button
                    onClick={handleReset}
                    className="px-6 py-3 rounded-xl border-2 border-stone-200 text-stone-600 font-bold flex items-center gap-2 hover:bg-stone-100 transition-colors"
                  >
                    <RefreshCw size={18} />
                    Try Another
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </main>

        {/* Footer */}
        <footer className="mt-12 text-center text-stone-400 text-sm">
          <p>© {new Date().getFullYear()} REUNIFY • Created with AI for emotional connection</p>
        </footer>
      </div>
    </div>
  );
}
