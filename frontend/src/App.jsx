import React, { useState } from 'react';
import axios from 'axios';
import { ScanSearch, AlertCircle, Camera, Upload } from 'lucide-react';

import UploadBox from './components/UploadBox';
import CameraScanner from './components/CameraScanner';
import ResultCard from './components/ResultCard';
import LoadingSpinner from './components/LoadingSpinner';

const App = () => {
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [previewUrls, setPreviewUrls] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [inputMode, setInputMode] = useState('upload'); // 'upload' or 'camera'

  const handleFilesSelect = (files) => {
    // limit to 5 files
    const newFiles = [...selectedFiles, ...files].slice(0, 5);
    setSelectedFiles(newFiles);
    
    // Revoke old urls
    previewUrls.forEach(url => URL.revokeObjectURL(url));
    setPreviewUrls(newFiles.map(f => URL.createObjectURL(f)));
    
    setResult(null);
    setError(null);
  };

  const handleClear = () => {
    setSelectedFiles([]);
    previewUrls.forEach(url => URL.revokeObjectURL(url));
    setPreviewUrls([]);
    setResult(null);
    setError(null);
  };

  const handleAnalyze = async () => {
    if (selectedFiles.length === 0) return;

    setIsLoading(true);
    setError(null);
    setResult(null);

    const formData = new FormData();
    selectedFiles.forEach(file => {
      formData.append('images', file);
    });

    try {
      // Use the API URL from environment variables, or fallback to localhost
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
      
      const response = await axios.post(`${apiUrl}/analyze`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      setResult(response.data);
    } catch (err) {
      console.error('Analysis error:', err);
      setError(
        err.response?.data?.error || 
        'Failed to connect to the analysis server. Make sure the backend is running.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="text-center space-y-4">
          <div className="inline-flex items-center justify-center p-3 bg-white/5 rounded-2xl mb-2 border border-white/10 shadow-xl">
            <ScanSearch className="w-10 h-10 text-purple-400" />
          </div>
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-gradient">
            SMART STANDARD NAVIGATOR
          </h1>
          <p className="text-gray-400 max-w-2xl mx-auto text-lg">
            Upload a product label to instantly detect spelling mistakes, suspicious claims, fake branding, and safety concerns using advanced AI.
          </p>
        </div>

        {/* Main Content Area */}
        <div className="grid grid-cols-1 gap-8">
          
          {/* Input/Scanner Section */}
          <div className="glass-panel rounded-3xl p-6 md:p-8 space-y-6">
            
            {/* Input Mode Tabs */}
            <div className="flex bg-black/20 p-1 rounded-xl max-w-sm mx-auto mb-6">
              <button
                onClick={() => setInputMode('upload')}
                className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg text-sm font-medium transition-all ${
                  inputMode === 'upload' ? 'bg-white/10 text-white shadow-md' : 'text-gray-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <Upload size={16} /> Upload Image
              </button>
              <button
                onClick={() => setInputMode('camera')}
                className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg text-sm font-medium transition-all ${
                  inputMode === 'camera' ? 'bg-white/10 text-white shadow-md' : 'text-gray-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <Camera size={16} /> Live Scanner
              </button>
            </div>

            {inputMode === 'upload' ? (
              <UploadBox 
                onFilesSelect={handleFilesSelect} 
                selectedFiles={selectedFiles}
                previewUrls={previewUrls}
                onClear={handleClear}
              />
            ) : (
              <CameraScanner 
                onCapture={handleFilesSelect}
                onClear={handleClear}
              />
            )}

            {selectedFiles.length > 0 && !isLoading && !result && (
              <div className="flex justify-center pt-4">
                <button
                  onClick={handleAnalyze}
                  className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white font-semibold py-3 px-8 rounded-full shadow-lg shadow-purple-500/30 transition-all hover:scale-105 active:scale-95 flex items-center gap-2"
                >
                  <ScanSearch size={20} />
                  Analyze {selectedFiles.length} Product Label{selectedFiles.length > 1 ? 's' : ''}
                </button>
              </div>
            )}
          </div>

          {/* Error Message */}
          {error && (
            <div className="glass-panel border-red-500/30 bg-red-500/10 rounded-2xl p-4 flex items-start gap-3 animate-in fade-in">
              <AlertCircle className="text-red-400 shrink-0 mt-0.5" />
              <div>
                <h3 className="text-red-400 font-medium">Analysis Failed</h3>
                <p className="text-red-200/80 text-sm mt-1">{error}</p>
              </div>
            </div>
          )}

          {/* Loading State */}
          {isLoading && (
            <LoadingSpinner />
          )}

          {/* Result Section */}
          {!isLoading && result && (
            <ResultCard result={result} />
          )}

        </div>
        
        {/* Footer */}
        <footer className="text-center text-sm text-gray-500 pt-12 pb-4">
          Built for the BIS AI Hackathon • Powered by Google Gemini
        </footer>
      </div>
    </div>
  );
};

export default App;