import React, { useRef, useState, useCallback, useEffect } from 'react';
import { Camera, SwitchCamera, AlertCircle, RefreshCw, CheckCircle2, VideoOff } from 'lucide-react';

const CameraScanner = ({ onCapture, onClear }) => {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  
  const [hasPermission, setHasPermission] = useState(null);
  const [facingMode, setFacingMode] = useState('environment'); // Default to rear camera
  const [capturedImage, setCapturedImage] = useState(null);
  const [isScanning, setIsScanning] = useState(false);
  const [error, setError] = useState(null);

  const startCamera = useCallback(async () => {
    try {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
      
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode },
        audio: false,
      });
      
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setHasPermission(true);
      setError(null);
    } catch (err) {
      console.error("Camera access error:", err);
      setHasPermission(false);
      if (err.name === 'NotAllowedError') {
        setError("Camera access denied. Please allow camera permissions.");
      } else if (err.name === 'NotFoundError') {
        setError("No camera found on this device.");
      } else {
        setError("Could not access the camera.");
      }
    }
  }, [facingMode]);

  useEffect(() => {
    // Attempt to start camera when component mounts or facingMode changes
    if (!capturedImage) {
      startCamera();
    }

    return () => {
      // Cleanup
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
    };
  }, [startCamera, capturedImage]);

  const toggleCamera = () => {
    setFacingMode(prev => prev === 'environment' ? 'user' : 'environment');
  };

  const handleCapture = () => {
    if (!videoRef.current || !canvasRef.current) return;
    
    setIsScanning(true);
    
    // Simulate a brief scanning/processing time for effect
    setTimeout(() => {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      
      const ctx = canvas.getContext('2d');
      // Draw current frame to canvas
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      
      // Convert to blob and create File object
      canvas.toBlob((blob) => {
        if (blob) {
          const file = new File([blob], "camera-capture.jpg", { type: "image/jpeg" });
          const imageUrl = URL.createObjectURL(blob);
          
          setCapturedImage(imageUrl);
          
          // Stop camera stream after capture
          if (streamRef.current) {
            streamRef.current.getTracks().forEach(track => track.stop());
          }
          
          onCapture([file]); // Pass as array to match UploadBox format
        }
      }, 'image/jpeg', 0.95);
      
      setIsScanning(false);
    }, 1500); // 1.5 second futuristic scan delay
  };

  const handleRetake = () => {
    setCapturedImage(null);
    onClear(); // Clear in parent
    startCamera(); // Restart camera
  };

  if (hasPermission === false || error) {
    return (
      <div className="glass-panel border-2 border-red-500/30 bg-red-500/5 rounded-2xl p-10 text-center flex flex-col items-center justify-center space-y-4">
        <VideoOff className="w-12 h-12 text-red-400 mb-2" />
        <h3 className="text-xl font-semibold text-white">Camera Access Failed</h3>
        <p className="text-gray-400">{error}</p>
        <button 
          onClick={startCamera}
          className="mt-4 px-6 py-2 bg-white/10 hover:bg-white/20 rounded-full transition-colors flex items-center gap-2"
        >
          <RefreshCw size={16} /> Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="relative rounded-2xl overflow-hidden glass-panel border border-white/10 shadow-2xl bg-black/40">
      
      {/* Viewport container */}
      <div className="relative w-full aspect-[4/3] sm:aspect-video bg-black overflow-hidden flex items-center justify-center">
        
        {capturedImage ? (
          <div className="relative w-full h-full animate-in fade-in zoom-in duration-300">
            <img 
              src={capturedImage} 
              alt="Captured" 
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 border-4 border-green-400/50 rounded-lg pointer-events-none"></div>
            <div className="absolute top-4 right-4 bg-green-500 text-white p-2 rounded-full shadow-lg shadow-green-500/30">
              <CheckCircle2 size={24} />
            </div>
          </div>
        ) : (
          <>
            <video 
              ref={videoRef} 
              autoPlay 
              playsInline 
              muted 
              className={`w-full h-full object-cover ${facingMode === 'user' ? 'scale-x-[-1]' : ''}`}
            />
            
            {/* UI Overlays */}
            <div className="absolute inset-0 pointer-events-none">
              {/* Corner brackets */}
              <div className="absolute top-8 left-8 w-12 h-12 border-t-4 border-l-4 border-blue-500/70 rounded-tl-xl"></div>
              <div className="absolute top-8 right-8 w-12 h-12 border-t-4 border-r-4 border-blue-500/70 rounded-tr-xl"></div>
              <div className="absolute bottom-8 left-8 w-12 h-12 border-b-4 border-l-4 border-blue-500/70 rounded-bl-xl"></div>
              <div className="absolute bottom-8 right-8 w-12 h-12 border-b-4 border-r-4 border-blue-500/70 rounded-br-xl"></div>
              
              {/* Scanning Animation */}
              {isScanning ? (
                <>
                  <div className="absolute top-0 left-0 right-0 h-1 bg-cyan-400 shadow-[0_0_15px_3px_rgba(34,211,238,0.8)] animate-scanner-down"></div>
                  <div className="absolute inset-0 bg-cyan-400/10 animate-pulse"></div>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="px-4 py-2 bg-black/60 backdrop-blur-sm rounded-full text-cyan-300 font-mono tracking-widest text-sm animate-pulse">
                      ANALYZING FEED...
                    </span>
                  </div>
                </>
              ) : (
                <div className="absolute inset-0 flex items-center justify-center">
                   <div className="w-48 h-48 border-2 border-white/20 rounded-xl relative">
                     <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-1 h-1 bg-red-500 rounded-full animate-ping"></div>
                   </div>
                </div>
              )}
            </div>
          </>
        )}
      </div>

      {/* Hidden canvas for image extraction */}
      <canvas ref={canvasRef} className="hidden" />

      {/* Controls */}
      <div className="p-4 bg-black/60 backdrop-blur-xl border-t border-white/10 flex items-center justify-between">
        
        {capturedImage ? (
          <button
            onClick={handleRetake}
            className="w-full flex items-center justify-center gap-2 py-3 px-6 bg-white/10 hover:bg-white/20 text-white rounded-xl transition-all font-medium"
          >
            <RefreshCw size={20} />
            Retake Image
          </button>
        ) : (
          <>
            <button
              onClick={toggleCamera}
              disabled={isScanning}
              className="p-3 bg-white/5 hover:bg-white/15 rounded-full transition-colors disabled:opacity-50 text-gray-300 hover:text-white"
              title="Switch Camera"
            >
              <SwitchCamera size={24} />
            </button>

            <button
              onClick={handleCapture}
              disabled={isScanning}
              className={`relative group flex items-center justify-center w-16 h-16 rounded-full border-4 border-gray-400 disabled:opacity-50 transition-all ${isScanning ? 'scale-95' : 'hover:scale-105 hover:border-blue-400'}`}
            >
              <div className={`absolute inset-1 rounded-full transition-colors ${isScanning ? 'bg-blue-500' : 'bg-white group-hover:bg-blue-100'}`}></div>
            </button>

            <div className="w-12 h-12">
              {/* Empty space to balance flex layout */}
            </div>
          </>
        )}
      </div>

    </div>
  );
};

export default CameraScanner;
