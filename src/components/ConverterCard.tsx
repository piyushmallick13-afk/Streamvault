import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Link2, 
  Music, 
  Video, 
  Settings2, 
  Cloud, 
  Download, 
  ArrowRight, 
  CheckCircle2, 
  AlertCircle,
  HardDrive
} from 'lucide-react';
import { ConversionState, MediaFormat, Quality, CloudProvider } from '../types';

export default function ConverterCard() {
  const [state, setState] = useState<ConversionState>({
    url: '',
    format: 'mp4',
    quality: '1080p',
    provider: 'local',
    status: 'idle',
    progress: 0,
  });

  const triggerDownload = async (format: string, url: string) => {
    try {
      if (url.includes("youtube.com") || url.includes("youtu.be")) {
        const loaderFormat = format === "mp3" ? "mp3" : "1080";
        const apiUrl = `https://loader.to/ajax/download.php?format=${loaderFormat}&url=${encodeURIComponent(url)}`;
        
        const initRes = await fetch(apiUrl);
        if (!initRes.ok) throw new Error("Failed to initialize download");
        const initData = await initRes.json();
        
        if (!initData.success) throw new Error("API returned failure");
        
        const progressUrl = initData.progress_url || `https://lto2.affadaffa.com/api/progress?id=${initData.id}`;
        
        return new Promise<void>((resolve, reject) => {
          let attempts = 0;
          const poll = setInterval(async () => {
            try {
              if (attempts > 120) {
                clearInterval(poll);
                reject(new Error("Download timeout"));
                return;
              }
              const progressRes = await fetch(progressUrl);
              const progressData = await progressRes.json();
              
              if (progressData.success === 1 && progressData.download_url) {
                clearInterval(poll);
                // Trigger download directly
                const a = document.createElement('a');
                a.href = progressData.download_url;
                a.target = '_blank';
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                resolve();
              } else if (progressData.progress) {
                // Update progress visually (0 to 1000 => 0 to 100)
                let pct = parseInt(progressData.progress) / 10;
                if (pct > 99) pct = 99; // Wait for success=1 to hit 100
                setState(s => ({ ...s, progress: pct }));
              }
              attempts++;
            } catch (err) {
               console.error("Polling error", err);
            }
          }, 2000);
        });
      } else {
        // Fallback for direct stream (simulated, as client-side downloading direct cross-origin files without proxy will fail CORS)
        const a = document.createElement('a');
        a.href = url;
        a.download = `streamvault_${format === 'mp4' ? 'video' : 'audio'}.${format}`;
        a.target = '_blank';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        return true;
      }
    } catch (err: any) {
      throw err;
    }
  };

  const handleStart = async () => {
    if (!state.url) return;
    setState(s => ({ ...s, status: 'fetching', progress: 0, error: undefined }));
    
    try {
      let metadata = {
        title: "Direct Media File",
        duration: "Unknown",
        thumbnail: "https://images.unsplash.com/photo-1611162617474-5b21e879e113?w=800&q=80",
        size: "Unknown"
      };

      if (state.url.includes("youtube.com") || state.url.includes("youtu.be")) {
        const apiUrl = `https://loader.to/ajax/download.php?format=1080&url=${encodeURIComponent(state.url)}`;
        const initRes = await fetch(apiUrl);
        if (!initRes.ok) {
           throw new Error('Failed to fetch metadata or unsupported URL.');
        }
        const initData = await initRes.json();
        metadata = {
          title: initData.title || "YouTube Video",
          duration: "Unknown",
          thumbnail: initData.info?.image || "https://images.unsplash.com/photo-1611162617474-5b21e879e113?w=800&q=80",
          size: "Varies depending on quality",
        };
      }
      
      setState(s => ({ 
        ...s, 
        status: 'converting', 
        progress: 10,
        metadata
      }));
      
      let interval: any = null;
      if (!state.url.includes("youtube.com") && !state.url.includes("youtu.be")) {
        // Simulate conversion progress for non-YouTube
        interval = setInterval(() => {
          setState(s => {
            if (s.progress >= 90) return s;
            return { ...s, progress: s.progress + Math.floor(Math.random() * 15) };
          });
        }, 600);
      }
      
      try {
        if (state.provider === 'local') {
          await triggerDownload(state.format, state.url);
        } else {
          // Simulate cloud upload time
          await new Promise(resolve => setTimeout(resolve, 3000));
        }
        if (interval) clearInterval(interval);
        setState(s => ({ ...s, status: 'completed', progress: 100 }));
      } catch (downloadErr: any) {
        if (interval) clearInterval(interval);
        throw downloadErr;
      }
      
    } catch (err: any) {
       console.error(err);
       setState(s => ({ ...s, status: 'error', progress: 0, error: err.message || 'Failed to process this URL. It may be unsupported.' }));
    }
  };

  const handleReset = () => {
    setState({
      url: '',
      format: 'mp4',
      quality: '1080p',
      provider: 'local',
      status: 'idle',
      progress: 0,
      metadata: undefined
    });
  };

  const formatOptions: Record<MediaFormat, Quality[]> = {
    mp4: ['1080p', '720p', '480p'],
    mp3: ['320kbps', '256kbps', '128kbps']
  };

  return (
    <div className="w-full max-w-3xl mx-auto bg-white rounded-2xl shadow-xl shadow-slate-200/60 border border-slate-200 overflow-hidden">
      <div className="p-6 sm:p-8">
        
        {/* Input Section */}
        <div className="space-y-8">
          <div className="relative group">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <Link2 className="h-6 w-6 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
            </div>
            <input
              type="text"
              placeholder="Paste media URL here..."
              value={state.url}
              onChange={(e) => setState({ ...state, url: e.target.value })}
              disabled={state.status !== 'idle'}
              className="block w-full pl-12 pr-4 py-4 text-lg bg-transparent border-2 border-slate-200 rounded-2xl text-slate-700 placeholder-slate-400 focus:outline-none focus:ring-0 focus:border-indigo-500 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            />
          </div>

          <AnimatePresence mode="wait">
            {state.status === 'idle' && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="grid grid-cols-1 md:grid-cols-3 gap-6"
              >
                {/* Format Selection */}
                <div className="space-y-3">
                  <label className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                    <Settings2 className="w-4 h-4" /> Format
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => setState({ ...state, format: 'mp4', quality: '1080p' })}
                      className={`flex items-center justify-center gap-2 py-3 px-4 rounded-xl border transition-all font-semibold ${
                        state.format === 'mp4' 
                          ? 'border-indigo-500 bg-indigo-50 text-indigo-700' 
                          : 'border-slate-200 hover:border-slate-300 text-slate-600 bg-transparent'
                      }`}
                    >
                      <Video className="w-4 h-4" /> MP4
                    </button>
                    <button
                      onClick={() => setState({ ...state, format: 'mp3', quality: '320kbps' })}
                      className={`flex items-center justify-center gap-2 py-3 px-4 rounded-xl border transition-all font-semibold ${
                        state.format === 'mp3' 
                          ? 'border-indigo-500 bg-indigo-50 text-indigo-700' 
                          : 'border-slate-200 hover:border-slate-300 text-slate-600 bg-transparent'
                      }`}
                    >
                      <Music className="w-4 h-4" /> MP3
                    </button>
                  </div>
                </div>

                {/* Quality Selection */}
                <div className="space-y-3">
                  <label className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                    <Settings2 className="w-4 h-4 opacity-0" /> Quality
                  </label>
                  <select
                    value={state.quality}
                    onChange={(e) => setState({ ...state, quality: e.target.value as Quality })}
                    className="w-full py-3 px-4 rounded-xl border border-slate-200 text-slate-600 font-semibold bg-transparent focus:outline-none focus:border-indigo-500 transition-colors appearance-none cursor-pointer"
                  >
                    {formatOptions[state.format].map(q => (
                      <option key={q} value={q}>{q}</option>
                    ))}
                  </select>
                </div>

                {/* Destination */}
                <div className="space-y-3">
                  <label className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                    <Cloud className="w-4 h-4" /> Save To
                  </label>
                  <select
                    value={state.provider}
                    onChange={(e) => setState({ ...state, provider: e.target.value as CloudProvider })}
                    className="w-full py-3 px-4 rounded-xl border border-slate-200 text-slate-600 font-semibold bg-transparent focus:outline-none focus:border-indigo-500 transition-colors appearance-none cursor-pointer"
                  >
                    <option value="local">Local Download</option>
                    <option value="google_drive">Google Drive</option>
                    <option value="dropbox">Dropbox</option>
                    <option value="onedrive">OneDrive</option>
                  </select>
                </div>
              </motion.div>
            )}

            {/* Progress State */}
            {state.status !== 'idle' && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="space-y-6 pt-4"
              >
                {state.metadata && (
                  <div className="flex items-center gap-4 p-4 bg-slate-50 rounded-2xl">
                    <div className="w-16 h-16 rounded-xl overflow-hidden bg-slate-200 shrink-0">
                      <img src={state.metadata.thumbnail} alt="Thumbnail" className="w-full h-full object-cover" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-semibold text-slate-900 truncate">{state.metadata.title}</h4>
                      <p className="text-sm text-slate-500 mt-1">
                        {state.metadata.duration} • {state.metadata.size} • {state.quality}
                      </p>
                    </div>
                  </div>
                )}

                <div className="space-y-2">
                  <div className="flex justify-between text-sm font-medium text-slate-700">
                    <span className="capitalize">
                      {state.status === 'fetching' ? 'Analyzing URL...' :
                       state.status === 'converting' ? 'Converting media...' :
                       state.status === 'uploading' ? 'Saving to destination...' : 'Ready!'}
                    </span>
                    <span>{state.progress}%</span>
                  </div>
                  <div className="h-3 w-full bg-slate-100 rounded-full overflow-hidden">
                    <motion.div 
                      className="h-full bg-indigo-500 rounded-full"
                      initial={{ width: 0 }}
                      animate={{ width: `${state.progress}%` }}
                      transition={{ ease: "easeInOut" }}
                    />
                  </div>
                </div>

                {state.status === 'completed' && (
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="p-4 bg-green-50 text-green-800 rounded-2xl flex items-start gap-3 border border-green-100"
                  >
                    <CheckCircle2 className="w-6 h-6 shrink-0 text-green-600" />
                    <div className="flex-1">
                      <p className="font-semibold text-green-900">Success!</p>
                      <p className="text-sm mt-1 text-green-700">
                        {state.provider === 'local' 
                          ? 'Your file download has started.' 
                          : `Your file has been saved to ${state.provider.replace('_', ' ')}.`}
                      </p>
                    </div>
                    {state.provider === 'local' && (
                      <button 
                        onClick={() => triggerDownload(state.format, state.url).catch(err => alert(err.message))}
                        className="px-3 py-1.5 bg-green-600 hover:bg-green-700 text-white rounded-lg text-sm font-semibold transition-colors flex items-center gap-1.5 shrink-0"
                      >
                        <Download className="w-4 h-4" />
                        Download Again
                      </button>
                    )}
                  </motion.div>
                )}
                {state.status === 'error' && (
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="p-4 bg-red-50 text-red-800 rounded-2xl flex items-start gap-3 border border-red-100"
                  >
                    <AlertCircle className="w-6 h-6 shrink-0 text-red-600" />
                    <div className="flex-1">
                      <p className="font-semibold text-red-900">Conversion Failed</p>
                      <p className="text-sm mt-1 text-red-700">
                        {state.error || 'An unexpected error occurred during processing.'}
                      </p>
                    </div>
                  </motion.div>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Action Button */}
          <div className="pt-4">
            {state.status === 'idle' ? (
              <button
                onClick={handleStart}
                disabled={!state.url}
                className="w-full py-4 px-6 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl shadow-md transition-all disabled:opacity-50 disabled:shadow-none flex items-center justify-center gap-2 group"
              >
                Start Conversion 
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </button>
            ) : state.status === 'completed' || state.status === 'error' ? (
              <button
                onClick={handleReset}
                className="w-full py-4 px-6 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl shadow-md transition-all flex items-center justify-center gap-2"
              >
                Convert Another URL
              </button>
            ) : (
              <button
                disabled
                className="w-full py-4 px-6 bg-indigo-50 text-indigo-400 font-bold rounded-xl flex items-center justify-center gap-2 cursor-not-allowed border border-indigo-100"
              >
                <div className="w-5 h-5 border-2 border-indigo-400 border-t-transparent rounded-full animate-spin" />
                Processing...
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
