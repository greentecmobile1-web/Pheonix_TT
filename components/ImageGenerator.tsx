
import React, { useState } from 'react';
import { GoogleGenAI } from '@google/genai';

const ImageGenerator: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [aspectRatio, setAspectRatio] = useState('1:1');
  const [isGenerating, setIsGenerating] = useState(false);
  const [images, setImages] = useState<string[]>([]);

  const generateImage = async () => {
    if (!prompt.trim() || isGenerating) return;

    setIsGenerating(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: [{ parts: [{ text: prompt }] }],
        config: {
          imageConfig: {
            aspectRatio: aspectRatio as any
          }
        }
      });

      let foundImage = false;
      if (response.candidates?.[0]?.content?.parts) {
        for (const part of response.candidates[0].content.parts) {
          if (part.inlineData) {
            const url = `data:image/png;base64,${part.inlineData.data}`;
            setImages([url, ...images]);
            foundImage = true;
            break;
          }
        }
      }
      
      if (!foundImage) {
        alert("Model generated a response but no image was found.");
      }
    } catch (e) {
      console.error("Image generation failed:", e);
      alert("Failed to generate image. Ensure you have proper billing or API access.");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-gray-950 overflow-hidden">
      <div className="flex-1 overflow-y-auto p-4 md:p-8">
        <div className="max-w-6xl mx-auto space-y-12">
          <div className="text-center space-y-4">
            <h2 className="text-4xl font-extrabold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
              Visionary Lab
            </h2>
            <p className="text-gray-400">Describe anything, Eon will bring it to life.</p>
          </div>

          {/* Prompt Box */}
          <div className="bg-gray-900 p-6 rounded-3xl border border-gray-800 shadow-2xl space-y-4">
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="A futuristic cybernetic orchid growing in a glass biome..."
              className="w-full bg-gray-950 border border-gray-800 rounded-2xl p-4 text-gray-100 placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-purple-500/50 min-h-[100px]"
            />
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex gap-2">
                {['1:1', '16:9', '9:16', '3:4', '4:3'].map(ratio => (
                  <button
                    key={ratio}
                    onClick={() => setAspectRatio(ratio)}
                    className={`px-3 py-1 rounded-lg text-xs font-medium transition-all ${
                      aspectRatio === ratio ? 'bg-purple-600 text-white' : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
                    }`}
                  >
                    {ratio}
                  </button>
                ))}
              </div>
              <button
                onClick={generateImage}
                disabled={!prompt.trim() || isGenerating}
                className="px-8 py-3 bg-gradient-to-r from-purple-600 to-pink-600 hover:opacity-90 rounded-xl font-bold text-white transition-all active:scale-95 disabled:opacity-50 flex items-center gap-2"
              >
                {isGenerating ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    Generating...
                  </>
                ) : (
                  <>✨ Generate Vision</>
                )}
              </button>
            </div>
          </div>

          {/* Results Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {images.length === 0 && !isGenerating && (
              <div className="col-span-full py-20 border-2 border-dashed border-gray-800 rounded-3xl flex flex-col items-center justify-center text-gray-600">
                <span className="text-5xl mb-4">🖼️</span>
                <p>Your generated masterpieces will appear here</p>
              </div>
            )}
            
            {isGenerating && (
              <div className="aspect-square bg-gray-900 animate-pulse rounded-2xl flex items-center justify-center border border-gray-800">
                <p className="text-gray-600 text-sm">Processing...</p>
              </div>
            )}

            {images.map((img, idx) => (
              <div key={idx} className="group relative aspect-square rounded-2xl overflow-hidden bg-gray-900 border border-gray-800 shadow-xl transition-transform hover:scale-[1.02]">
                <img src={img} alt="Generated" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-4">
                  <a href={img} download={`eon-gen-${idx}.png`} className="p-3 bg-white/10 hover:bg-white/20 rounded-full backdrop-blur-md">
                    📥
                  </a>
                  <button onClick={() => setImages(images.filter((_, i) => i !== idx))} className="p-3 bg-red-500/20 hover:bg-red-500/40 rounded-full backdrop-blur-md">
                    🗑️
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ImageGenerator;
