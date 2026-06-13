import React from 'react';
import { Scan } from 'lucide-react';

const LoadingSpinner = () => {
  return (
    <div className="glass-panel rounded-2xl p-12 flex flex-col items-center justify-center space-y-6">
      <div className="relative">
        {/* Outer glowing ring */}
        <div className="absolute inset-0 rounded-full blur-xl bg-purple-500/30 animate-pulse"></div>
        
        {/* Spinning scanner circle */}
        <div className="w-24 h-24 rounded-full border-2 border-white/10 border-t-purple-400 animate-spin-slow relative flex items-center justify-center bg-white/5 backdrop-blur-sm">
          {/* Inner static icon */}
          <div className="absolute inset-0 flex items-center justify-center animate-[spin_3s_linear_infinite_reverse]">
            <Scan className="w-10 h-10 text-purple-300" />
          </div>
        </div>
      </div>
      
      <div className="text-center space-y-2">
        <h3 className="text-xl font-semibold text-white animate-pulse">
          Analyzing Product Label...
        </h3>
        <p className="text-sm text-gray-400">
          Our AI is scanning for spelling mistakes, fake branding, and safety indicators.
        </p>
      </div>
    </div>
  );
};

export default LoadingSpinner;
