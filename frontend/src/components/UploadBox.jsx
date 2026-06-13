import React, { useCallback, useState } from 'react';
import { UploadCloud, Image as ImageIcon, X } from 'lucide-react';

const UploadBox = ({ onFilesSelect, selectedFiles, previewUrls, onClear }) => {
  const [isDragging, setIsDragging] = useState(false);

  const handleDrag = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setIsDragging(true);
    } else if (e.type === 'dragleave') {
      setIsDragging(false);
    }
  }, []);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const files = Array.from(e.dataTransfer.files).filter(file => file.type.startsWith('image/'));
      if (files.length > 0) {
        onFilesSelect(files);
      }
    }
  }, [onFilesSelect]);

  const handleChange = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      const files = Array.from(e.target.files).filter(file => file.type.startsWith('image/'));
      if (files.length > 0) {
        onFilesSelect(files);
      }
    }
  };

  if (previewUrls && previewUrls.length > 0) {
    return (
      <div className="relative rounded-2xl overflow-hidden glass-panel p-4 animate-in fade-in zoom-in duration-300">
        <button
          onClick={onClear}
          className="absolute top-4 right-4 p-2 bg-black/50 hover:bg-black/70 rounded-full text-white transition-colors z-20"
          title="Remove all images"
        >
          <X size={20} />
        </button>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {previewUrls.map((url, idx) => (
            <div key={idx} className="relative group">
              <img 
                src={url} 
                alt={`Product Label Preview ${idx + 1}`} 
                className="w-full h-32 md:h-48 object-cover rounded-xl bg-black/20"
              />
              <div className="absolute bottom-2 left-2 right-2">
                <div className="bg-black/60 backdrop-blur-md rounded-lg p-2 flex items-center justify-between text-xs">
                  <span className="font-medium truncate pr-2">
                    {selectedFiles[idx]?.name || `Image ${idx + 1}`}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div
      className={`glass-panel border-2 border-dashed rounded-2xl p-10 text-center transition-all duration-300 ${
        isDragging 
          ? 'border-blue-400 bg-blue-500/10 scale-[1.02]' 
          : 'border-white/20 hover:border-white/40 hover:bg-white/5'
      }`}
      onDragEnter={handleDrag}
      onDragLeave={handleDrag}
      onDragOver={handleDrag}
      onDrop={handleDrop}
    >
      <input
        type="file"
        id="file-upload"
        className="hidden"
        accept="image/*"
        multiple
        onChange={handleChange}
      />
      <label 
        htmlFor="file-upload"
        className="cursor-pointer flex flex-col items-center justify-center space-y-4"
      >
        <div className="p-4 bg-white/5 rounded-full">
          <UploadCloud className="w-12 h-12 text-blue-400" />
        </div>
        <div>
          <p className="text-lg font-semibold text-white">
            Drag & drop your  file / folder here 
          </p>
          <p className="text-sm text-gray-400 mt-2">
            or click to browse files (JPEG, PNG, WebP) - Max 5 images
          </p>
        </div>
        <div className="pt-4 flex items-center gap-2 text-xs text-gray-500">
          <ImageIcon size={14} />
          <span>Multiple angles yield better results</span>
        </div>
      </label>
    </div>
  );
};

export default UploadBox;
