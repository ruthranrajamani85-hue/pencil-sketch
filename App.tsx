
import React, { useState, useRef, useCallback } from 'react';
import { Layout } from './components/Layout';
import { StepIndicator } from './components/StepIndicator';
import { AppStep, ImageState } from './types';
import { transformToSketch } from './services/geminiService';

export default function App() {
  const [step, setStep] = useState<AppStep>('upload');
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [imageState, setImageState] = useState<ImageState>({
    original: null,
    sketch: null,
    mimeType: null,
  });
  const [error, setError] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'user', width: { ideal: 1024 }, height: { ideal: 1024 } }, 
        audio: false 
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        streamRef.current = stream;
        setIsCameraOpen(true);
        setError(null);
      }
    } catch (err) {
      setError("Unable to access camera. Please ensure permissions are granted.");
      console.error("Camera access error:", err);
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setIsCameraOpen(false);
  };

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      const context = canvas.getContext('2d');

      if (context) {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        
        const imageData = canvas.toDataURL('image/jpeg');
        setImageState({
          original: imageData,
          sketch: null,
          mimeType: 'image/jpeg',
        });
        
        stopCamera();
        processImage(imageData, 'image/jpeg');
      }
    }
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setError("Please upload a valid JPG, PNG, or WebP image.");
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result as string;
      setImageState({
        original: result,
        sketch: null,
        mimeType: file.type,
      });
      setError(null);
      processImage(result, file.type);
    };
    reader.readAsDataURL(file);
  };

  const processImage = async (base64: string, mime: string) => {
    setStep('processing');
    try {
      const sketchResult = await transformToSketch(base64, mime);
      setImageState(prev => ({ ...prev, sketch: sketchResult }));
      setStep('result');
    } catch (err: any) {
      setError(err.message || "Something went wrong during processing.");
      setStep('upload');
    }
  };

  const handleReset = () => {
    setImageState({ original: null, sketch: null, mimeType: null });
    setStep('upload');
    setError(null);
    setIsCameraOpen(false);
  };

  const downloadImage = () => {
    if (!imageState.sketch) return;
    const link = document.createElement('a');
    link.href = imageState.sketch;
    link.download = `sketch-${Date.now()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const shareOnTwitter = () => {
    const text = encodeURIComponent("Check out this amazing pencil sketch created with RuthranSketchify! ✨ #RuthranSketchify #AIArt #PencilSketch");
    const url = encodeURIComponent(window.location.href);
    window.open(`https://twitter.com/intent/tweet?text=${text}&url=${url}`, '_blank');
  };

  const shareOnFacebook = () => {
    const url = encodeURIComponent(window.location.href);
    window.open(`https://www.facebook.com/sharer/sharer.php?u=${url}`, '_blank');
  };

  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 py-12 md:py-24">
        {/* Hero Header */}
        <div className="text-center mb-12">
          <h2 className="text-4xl md:text-6xl font-serif mb-4 leading-tight">
            Turn your memories into <br /> 
            <span className="italic">fine pencil art.</span>
          </h2>
          <p className="text-slate-500 text-lg md:text-xl max-w-2xl mx-auto">
            Unleash your creativity with AI-powered sketch conversion. Turn ordinary moments into extraordinary artistic expressions.
          </p>
        </div>

        <StepIndicator currentStep={step} />

        {error && (
          <div className="max-w-4xl mx-auto bg-red-50 border border-red-100 text-red-600 px-4 py-3 rounded-lg mb-8 text-sm text-center">
            {error}
          </div>
        )}

        {/* Main Tool Area */}
        <div className="max-w-4xl mx-auto bg-white rounded-3xl shadow-xl border border-slate-100 p-8 min-h-[400px] flex flex-col items-center justify-center transition-all overflow-hidden mb-16">
          
          {step === 'upload' && (
            <div className="w-full max-w-3xl text-center">
              {!isCameraOpen ? (
                <>
                  <div className="max-w-md mx-auto border-2 border-dashed border-slate-200 rounded-2xl p-10 hover:border-black transition-colors group cursor-pointer relative mb-6">
                    <input 
                      type="file" 
                      accept="image/jpeg,image/png,image/webp" 
                      onChange={handleFileUpload}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    />
                    <div className="flex flex-col items-center gap-4">
                      <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center group-hover:bg-slate-100 transition-colors">
                        {/* Upload Symbol */}
                        <svg className="w-8 h-8 text-slate-400 group-hover:text-black transition-all transform group-hover:-translate-y-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                        </svg>
                      </div>
                      <div>
                        <p className="font-semibold text-lg">Drop your photo here</p>
                        <p className="text-sm text-slate-400 mt-1">Supports JPG, PNG, WebP</p>
                      </div>
                      <button className="mt-2 bg-slate-900 text-white px-6 py-2 rounded-full font-medium hover:bg-black transition-all">
                        Choose File
                      </button>
                    </div>
                  </div>

                  <div className="relative flex items-center gap-4 my-8 max-w-md mx-auto">
                    <div className="flex-grow h-px bg-slate-100"></div>
                    <span className="text-slate-400 text-sm font-medium">OR</span>
                    <div className="flex-grow h-px bg-slate-100"></div>
                  </div>

                  <button 
                    onClick={startCamera}
                    className="w-full max-w-md mx-auto flex items-center justify-center gap-3 border border-slate-200 py-4 rounded-2xl hover:bg-slate-50 transition-all font-semibold"
                  >
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    Take a Photo
                  </button>
                </>
              ) : (
                <div className="w-full max-w-md mx-auto">
                  <div className="relative bg-black rounded-2xl overflow-hidden aspect-square md:aspect-video mb-6 flex items-center justify-center">
                    <video 
                      ref={videoRef} 
                      autoPlay 
                      playsInline 
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-4 left-4">
                      <span className="bg-red-500 text-white text-[10px] font-bold px-2 py-1 rounded uppercase tracking-widest animate-pulse">Live</span>
                    </div>
                  </div>
                  
                  <div className="flex gap-4">
                    <button 
                      onClick={stopCamera}
                      className="flex-1 bg-slate-100 text-slate-700 py-3 rounded-full font-bold hover:bg-slate-200 transition-all"
                    >
                      Cancel
                    </button>
                    <button 
                      onClick={capturePhoto}
                      className="flex-[2] bg-black text-white py-3 rounded-full font-bold hover:bg-slate-800 flex items-center justify-center gap-2 transition-all transform hover:scale-[1.02]"
                    >
                      <div className="w-4 h-4 bg-white rounded-full"></div>
                      Capture
                    </button>
                  </div>
                  <canvas ref={canvasRef} className="hidden" />
                </div>
              )}

              <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8">
                <div className="text-center px-4">
                  <div className="w-10 h-10 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center mx-auto mb-4 shadow-sm">⚡</div>
                  <h4 className="text-sm font-bold text-slate-900 mb-2 uppercase tracking-tight">Lightning Fast</h4>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    Convert photos to stunning sketches in seconds with our optimized AI engine. No waiting, instant results every time.
                  </p>
                </div>
                <div className="text-center px-4">
                  <div className="w-10 h-10 bg-purple-50 text-purple-600 rounded-xl flex items-center justify-center mx-auto mb-4 shadow-sm">💎</div>
                  <h4 className="text-sm font-bold text-slate-900 mb-2 uppercase tracking-tight">Premium Quality</h4>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    High-fidelity pencil strokes and realistic shading that capture the professional hand-drawn look.
                  </p>
                </div>
                <div className="text-center px-4">
                  <div className="w-10 h-10 bg-green-50 text-green-600 rounded-xl flex items-center justify-center mx-auto mb-4 shadow-sm">🔒</div>
                  <h4 className="text-sm font-bold text-slate-900 mb-2 uppercase tracking-tight">Private & Secure</h4>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    Your photos are processed securely in real-time and never stored on our servers.
                  </p>
                </div>
              </div>
            </div>
          )}

          {step === 'processing' && (
            <div className="flex flex-col items-center gap-8 text-center">
              <div className="relative">
                <div className="w-24 h-24 border-4 border-slate-100 border-t-black rounded-full animate-spin"></div>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-2xl animate-pulse">✨</span>
                </div>
              </div>
              <div>
                <h3 className="text-2xl font-semibold">AI Magic in progress...</h3>
                <p className="text-slate-500 mt-2">Our AI is sketching every detail with precision.</p>
              </div>
              <div className="flex flex-col gap-2 w-full max-w-xs">
                <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                  <div className="h-full bg-black animate-[loading_2s_ease-in-out_infinite]" style={{ width: '40%' }}></div>
                </div>
                <span className="text-[10px] text-slate-400 uppercase tracking-widest font-bold">Analyzing features • Creating strokes • Enhancing textures</span>
              </div>
            </div>
          )}

          {step === 'result' && imageState.sketch && (
            <div className="w-full flex flex-col items-center">
              <div className="flex flex-col md:flex-row gap-8 w-full items-center justify-center">
                <div className="w-full max-sm:max-w-xs max-w-sm">
                  <p className="text-xs font-bold text-slate-400 mb-2 uppercase tracking-wider">Before</p>
                  <img 
                    src={imageState.original!} 
                    alt="Original" 
                    className="w-full aspect-square object-cover rounded-xl shadow-sm border border-slate-100"
                  />
                </div>
                <div className="hidden md:flex flex-col items-center">
                  <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center">
                    <svg className="w-6 h-6 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                    </svg>
                  </div>
                </div>
                <div className="w-full max-sm:max-w-xs max-w-sm">
                  <p className="text-xs font-bold text-slate-400 mb-2 uppercase tracking-wider">Pencil Sketch</p>
                  <img 
                    src={imageState.sketch} 
                    alt="Sketch result" 
                    className="w-full aspect-square object-cover rounded-xl shadow-xl border border-slate-200 bg-white"
                  />
                </div>
              </div>

              <div className="mt-12 flex flex-col items-center gap-6">
                <div className="flex flex-wrap justify-center gap-4">
                  <button 
                    onClick={downloadImage}
                    className="bg-black text-white px-8 py-3 rounded-full font-bold hover:bg-slate-800 flex items-center gap-2 transition-all transform hover:scale-105"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                    </svg>
                    Download Sketch
                  </button>
                  <button 
                    onClick={handleReset}
                    className="bg-slate-100 text-slate-700 px-8 py-3 rounded-full font-bold hover:bg-slate-200 transition-all"
                  >
                    Try Another Photo
                  </button>
                </div>

                <div className="flex flex-col items-center gap-3">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Share your creation</span>
                  <div className="flex gap-4">
                    <button 
                      onClick={shareOnTwitter}
                      className="bg-[#1DA1F2] text-white p-3 rounded-full hover:opacity-90 transition-all transform hover:scale-110 shadow-lg shadow-blue-200/50"
                      aria-label="Share on X (Twitter)"
                    >
                      <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.25 2.25h6.663l4.715 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"></path>
                      </svg>
                    </button>
                    <button 
                      onClick={shareOnFacebook}
                      className="bg-[#1877F2] text-white p-3 rounded-full hover:opacity-90 transition-all transform hover:scale-110 shadow-lg shadow-blue-300/50"
                      aria-label="Share on Facebook"
                    >
                      <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                        <path d="M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978 1.602 0 2.703.117 2.703.117v3.489s-1.35.05-2.426.05c-1.617 0-2.263.812-2.263 2.052v1.85h4.088l-.368 3.667h-3.72v7.981H9.101z"></path>
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* How It Works Section - Reduced Size */}
        <section className="bg-white rounded-2xl shadow-sm border border-slate-100 p-8 md:p-12 text-center max-w-5xl mx-auto">
          <h3 className="text-2xl md:text-3xl font-bold text-slate-900 mb-10">How It Works</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Step 1 */}
            <div className="flex flex-col items-center">
              <div className="w-16 h-16 mb-4 relative">
                <div className="absolute inset-0 bg-gradient-to-b from-[#2176ff] to-[#0d87b3] rounded-2xl shadow-md transform rotate-3 scale-105 opacity-10"></div>
                <div className="relative w-full h-full bg-gradient-to-br from-[#2176ff] to-[#0d87b3] rounded-2xl flex items-center justify-center text-white text-2xl font-bold shadow-md">
                  1
                </div>
              </div>
              <h4 className="text-lg font-bold text-slate-900 mb-2">Upload Your Image</h4>
              <p className="text-slate-500 leading-relaxed text-xs md:text-sm">
                Drag and drop or click to select your photo. We support all major image formats.
              </p>
            </div>

            {/* Step 2 */}
            <div className="flex flex-col items-center">
              <div className="w-16 h-16 mb-4 relative">
                <div className="absolute inset-0 bg-gradient-to-b from-[#2176ff] to-[#0d87b3] rounded-2xl shadow-md transform rotate-3 scale-105 opacity-10"></div>
                <div className="relative w-full h-full bg-gradient-to-br from-[#2176ff] to-[#0d87b3] rounded-2xl flex items-center justify-center text-white text-2xl font-bold shadow-md">
                  2
                </div>
              </div>
              <h4 className="text-lg font-bold text-slate-900 mb-2">AI Magic Happens</h4>
              <p className="text-slate-500 leading-relaxed text-xs md:text-sm">
                Our advanced AI analyzes your photo and transforms it into a beautiful artistic sketch.
              </p>
            </div>

            {/* Step 3 */}
            <div className="flex flex-col items-center">
              <div className="w-16 h-16 mb-4 relative">
                <div className="absolute inset-0 bg-gradient-to-b from-[#2176ff] to-[#0d87b3] rounded-2xl shadow-md transform rotate-3 scale-105 opacity-10"></div>
                <div className="relative w-full h-full bg-gradient-to-br from-[#2176ff] to-[#0d87b3] rounded-2xl flex items-center justify-center text-white text-2xl font-bold shadow-md">
                  3
                </div>
              </div>
              <h4 className="text-lg font-bold text-slate-900 mb-2">Download & Share</h4>
              <p className="text-slate-500 leading-relaxed text-xs md:text-sm">
                Get your sketch instantly. Download it or share your masterpiece with friends.
              </p>
            </div>
          </div>
        </section>
      </div>
      
      {/* CSS Animations */}
      <style>{`
        @keyframes loading {
          0% { transform: translateX(-100%); }
          50% { transform: translateX(100%); }
          100% { transform: translateX(-100%); }
        }
      `}</style>
    </Layout>
  );
}
