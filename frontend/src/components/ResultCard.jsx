import React from 'react';
import { ShieldAlert, ShieldCheck, Shield, AlertTriangle, AlertCircle, Info, ChevronRight } from 'lucide-react';

const ResultCard = ({ result }) => {
  if (!result) return null;

  const getRiskColor = (level) => {
    switch (level?.toLowerCase()) {
      case 'high': return 'text-red-400 bg-red-400/10 border-red-400/20';
      case 'medium': return 'text-yellow-400 bg-yellow-400/10 border-yellow-400/20';
      case 'low': return 'text-green-400 bg-green-400/10 border-green-400/20';
      default: return 'text-gray-400 bg-gray-400/10 border-gray-400/20';
    }
  };

  const RiskIcon = ({ level, className }) => {
    switch (level?.toLowerCase()) {
      case 'high': return <AlertTriangle className={className} />;
      case 'medium': return <AlertCircle className={className} />;
      case 'low': return <ShieldCheck className={className} />;
      default: return <Info className={className} />;
    }
  };

  const isFake = result.isLikelyFake;
  const riskColorClass = getRiskColor(result.riskLevel);

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      
      {/* Header / Summary */}
      <div className="glass-panel rounded-2xl p-6 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-1 h-full" />
        
        <div className="flex flex-col md:flex-row gap-6 items-start md:items-center justify-between">
          <div className="space-y-2">
            <h2 className="text-2xl font-bold flex items-center gap-3">
              Analysis Complete
              {isFake ? (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-red-500/20 text-red-300 border border-red-500/30">
                  <ShieldAlert size={14} /> Potential Counterfeit
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-green-500/20 text-green-300 border border-green-500/30">
                  <Shield size={14} /> Authentic Indicators
                </span>
              )}
            </h2>
            <p className="text-gray-400 text-sm">AI has scanned the product label for irregularities.</p>
          </div>
          
          <div className={`flex items-center gap-3 px-5 py-3 rounded-xl border ${riskColorClass}`}>
            <RiskIcon level={result.riskLevel} className="w-8 h-8" />
            <div>
              <p className="text-xs font-medium uppercase tracking-wider opacity-70">Risk Level</p>
              <p className="text-xl font-bold capitalize">{result.riskLevel}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Problems */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="glass-panel rounded-2xl p-6">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <AlertCircle className="text-purple-400" size={20} />
            Detected Issues
          </h3>
          {result.mainProblems && result.mainProblems.length > 0 ? (
            <ul className="space-y-3">
              {result.mainProblems.map((problem, idx) => (
                <li key={idx} className="flex items-start gap-3 text-sm text-gray-300 bg-white/5 p-3 rounded-lg border border-white/5">
                  <ChevronRight className="w-5 h-5 text-purple-400 shrink-0 mt-0.5" />
                  <span>{problem}</span>
                </li>
              ))}
            </ul>
          ) : (
            <div className="text-center py-6 text-gray-400 bg-white/5 rounded-lg border border-white/5">
              <ShieldCheck className="w-12 h-12 mx-auto text-green-400 mb-2 opacity-50" />
              <p>No major issues detected</p>
            </div>
          )}
        </div>

        {/* Safety Recommendation */}
        <div className="glass-panel rounded-2xl p-6 flex flex-col">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Shield className="text-blue-400" size={20} />
            Safety Recommendation
          </h3>
          <div className="flex-1 bg-blue-500/10 border border-blue-500/20 rounded-lg p-5">
            <p className="text-blue-100 text-sm leading-relaxed">
              {result.safetyRecommendation || "Ensure you purchase from authorized retailers to guarantee product authenticity."}
            </p>
          </div>
          
          {result.confidenceScore && (
            <div className="mt-4 flex items-center justify-between text-sm text-gray-400 bg-white/5 px-4 py-3 rounded-lg">
              <span>AI Confidence Score</span>
              <span className="font-semibold text-white">{result.confidenceScore}%</span>
            </div>
          )}
        </div>
      </div>
      
    </div>
  );
};

export default ResultCard;
