import React, { useState, useEffect, useRef } from 'react';
import { GoogleGenAI } from '@google/genai';
// Fix: Imported the missing XCircleIcon component.
import { VideoCameraIcon, InformationCircleIcon, XCircleIcon } from './IconComponents';

// Let TypeScript know window.aistudio will exist.
declare const window: any;

interface VideoGeneratorProps {
  theme: 'light' | 'dark';
}

const VideoGenerator: React.FC<VideoGeneratorProps> = ({ theme }) => {
  const [isKeySelected, setIsKeySelected] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [prompt, setPrompt] = useState('');
  const [aspectRatio, setAspectRatio] = useState<'16:9' | '9:16'>('16:9');
  
  const [isLoading, setIsLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const checkApiKey = async () => {
        if (window.aistudio && typeof window.aistudio.hasSelectedApiKey === 'function') {
            const hasKey = await window.aistudio.hasSelectedApiKey();
            setIsKeySelected(hasKey);
        }
    };
    checkApiKey();
  }, []);

  const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = (reader.result as string).split(',')[1];
        setImageBase64(base64String);
        setImagePreview(reader.result as string);
        setVideoUrl(null); // Clear previous video
        setError(null);
      };
      reader.readAsDataURL(file);
    }
  };
  
  const handleGenerateVideo = async () => {
    if (!imageBase64) {
      setError('Please upload an image first.');
      return;
    }
    if (!prompt.trim()) {
      setError('Please enter a prompt to describe the video.');
      return;
    }

    if (window.aistudio && !isKeySelected) {
        try {
            await window.aistudio.openSelectKey();
            // Assume key selection is successful to avoid race conditions.
            setIsKeySelected(true); 
        } catch (e) {
            setError("You must select an API key to generate videos.");
            return;
        }
    }

    setIsLoading(true);
    setLoadingMessage('Initializing video generation...');
    setError(null);
    setVideoUrl(null);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      setLoadingMessage('Sending request to the video model...');
      
      let operation = await ai.models.generateVideos({
        model: 'veo-3.1-fast-generate-preview',
        prompt,
        image: {
          imageBytes: imageBase64,
          mimeType: imageFile!.type,
        },
        config: {
          numberOfVideos: 1,
          resolution: '720p',
          aspectRatio: aspectRatio,
        }
      });

      setLoadingMessage('Video generation started. This can take a few minutes...');

      while (!operation.done) {
        await new Promise(resolve => setTimeout(resolve, 10000)); // Poll every 10 seconds
        setLoadingMessage('Checking on your video\'s progress...');
        operation = await ai.operations.getVideosOperation({ operation: operation });
      }
      
      setLoadingMessage('Finalizing your video...');

      const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
      if (!downloadLink) {
        throw new Error('Video generation completed, but no download link was found.');
      }

      const response = await fetch(`${downloadLink}&key=${process.env.API_KEY}`);
      if (!response.ok) {
        throw new Error(`Failed to download the video. Status: ${response.status}`);
      }
      
      const videoBlob = await response.blob();
      const url = URL.createObjectURL(videoBlob);
      setVideoUrl(url);

    } catch (err: any) {
        console.error('Video generation failed:', err);
        const errorMessage = err.message || 'An unknown error occurred.';
        setError(errorMessage);
        if (errorMessage.includes("Requested entity was not found")) {
            setError("API Key error. Please click 'Generate Video' again to re-select your key.");
            setIsKeySelected(false);
        }
    } finally {
      setIsLoading(false);
      setLoadingMessage('');
    }
  };

  return (
    <div className={`p-6 rounded-lg shadow-lg ${theme === 'dark' ? 'bg-nexo-dark-card border border-slate-800' : 'bg-white border border-slate-200'}`}>
        <div className="flex items-center mb-4">
            <VideoCameraIcon className="w-6 h-6 text-nexo-teal mr-3" />
            <h3 className={`text-xl font-bold ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>AI Video Generation (Veo)</h3>
        </div>
        
        {!isKeySelected && (
             <div className={`p-3 mb-4 rounded-md flex items-center gap-3 text-sm ${theme === 'dark' ? 'bg-yellow-500/10 text-yellow-300' : 'bg-yellow-50 text-yellow-800 border border-yellow-200'}`}>
                <InformationCircleIcon className="w-5 h-5 flex-shrink-0" />
                <span>Veo requires an API key. You will be prompted to select one when you click "Generate". <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" rel="noopener noreferrer" className="font-semibold underline hover:opacity-80">Billing info</a>.</span>
            </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Left Column: Inputs */}
            <div className="space-y-4">
                {/* Image Upload */}
                <div>
                    <label className={`block text-sm font-medium mb-1 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>1. Upload Starting Image</label>
                    <div 
                        className={`mt-1 flex justify-center px-6 pt-5 pb-6 border-2 rounded-md cursor-pointer ${theme === 'dark' ? 'border-slate-600 border-dashed hover:border-nexo-teal' : 'border-gray-300 border-dashed hover:border-nexo-teal'}`}
                        onClick={() => fileInputRef.current?.click()}
                    >
                        <div className="space-y-1 text-center">
                             {imagePreview ? (
                                <img src={imagePreview} alt="Preview" className="mx-auto h-24 w-auto rounded-md" />
                            ) : (
                                <>
                                <svg className={`mx-auto h-12 w-12 ${theme === 'dark' ? 'text-gray-500' : 'text-gray-400'}`} stroke="currentColor" fill="none" viewBox="0 0 48 48" aria-hidden="true">
                                    <path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"></path>
                                </svg>
                                <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                                    <span className="font-semibold text-nexo-teal">Click to upload</span> or drag and drop
                                </p>
                                <p className={`text-xs ${theme === 'dark' ? 'text-gray-500' : 'text-gray-500'}`}>PNG, JPG, GIF up to 10MB</p>
                                </>
                            )}
                        </div>
                    </div>
                    <input ref={fileInputRef} id="file-upload" name="file-upload" type="file" className="sr-only" accept="image/*" onChange={handleImageChange} />
                </div>

                {/* Prompt */}
                <div>
                    <label htmlFor="prompt" className={`block text-sm font-medium mb-1 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>2. Describe the Video</label>
                    <textarea
                        id="prompt"
                        rows={3}
                        value={prompt}
                        onChange={(e) => setPrompt(e.target.value)}
                        placeholder="e.g., A cinematic shot of the person waving at the camera."
                        className={`w-full border rounded-md p-2 focus:ring-2 focus:ring-nexo-teal focus:outline-none ${theme === 'dark' ? 'bg-slate-700 text-white border-slate-600' : 'bg-white text-slate-800 border-slate-300'}`}
                    />
                </div>

                 {/* Aspect Ratio */}
                 <div>
                    <label className={`block text-sm font-medium mb-1 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>3. Choose Aspect Ratio</label>
                    <div className="flex gap-4">
                        {(['16:9', '9:16'] as const).map(ratio => (
                            <label key={ratio} className={`flex-1 text-center p-2 rounded-md cursor-pointer border-2 transition ${aspectRatio === ratio ? 'border-nexo-teal bg-nexo-teal/10' : (theme === 'dark' ? 'border-slate-600 hover:border-slate-500' : 'border-slate-300 hover:border-slate-400')}`}>
                                <input type="radio" name="aspectRatio" value={ratio} checked={aspectRatio === ratio} onChange={() => setAspectRatio(ratio)} className="sr-only" />
                                <span>{ratio === '16:9' ? 'Landscape' : 'Portrait'} ({ratio})</span>
                            </label>
                        ))}
                    </div>
                </div>

                <button onClick={handleGenerateVideo} disabled={isLoading} className="w-full mt-4 px-4 py-2 rounded-md text-white bg-nexo-teal hover:bg-nexo-teal-light transition disabled:opacity-50 disabled:cursor-wait font-semibold">
                   {isLoading ? 'Generating...' : 'Generate Video'}
                </button>
            </div>
            
            {/* Right Column: Output */}
            <div className={`flex flex-col items-center justify-center p-4 rounded-md min-h-[300px] ${theme === 'dark' ? 'bg-slate-800' : 'bg-slate-100 border'}`}>
                {isLoading && (
                    <div className="text-center">
                        <svg className="animate-spin mx-auto h-8 w-8 text-nexo-teal" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        <p className={`mt-3 font-semibold ${theme === 'dark' ? 'text-white' : 'text-slate-800'}`}>Generating Video</p>
                        <p className={`text-sm mt-1 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>{loadingMessage}</p>
                    </div>
                )}
                
                {error && (
                     <div className="text-center text-red-400">
                        <XCircleIcon className="w-10 h-10 mx-auto" />
                        <p className="font-semibold mt-2">Generation Failed</p>
                        <p className="text-sm mt-1">{error}</p>
                     </div>
                )}

                {!isLoading && !error && videoUrl && (
                    <video src={videoUrl} controls autoPlay loop className="w-full max-h-80 rounded-md" />
                )}

                 {!isLoading && !error && !videoUrl && (
                    <div className="text-center">
                        <VideoCameraIcon className={`w-12 h-12 mx-auto ${theme === 'dark' ? 'text-slate-600' : 'text-slate-400'}`} />
                        <p className={`mt-2 font-semibold ${theme === 'dark' ? 'text-slate-400' : 'text-slate-600'}`}>Your generated video will appear here.</p>
                    </div>
                 )}
            </div>
        </div>
    </div>
  );
};

export default VideoGenerator;
