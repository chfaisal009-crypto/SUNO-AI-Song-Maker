
import React, { useState } from 'react';
import { SongData } from '../types';

interface SongCardProps {
  song: SongData;
}

const SongCard: React.FC<SongCardProps> = ({ song }) => {
  const [copiedSection, setCopiedSection] = useState<string | null>(null);

  const copyToClipboard = (text: string, section: string) => {
    navigator.clipboard.writeText(text);
    setCopiedSection(section);
    setTimeout(() => setCopiedSection(null), 2000);
  };

  return (
    <div className="web3-card p-1 overflow-hidden shimmer mb-12">
      <div className="p-8">
        {/* Header Bento */}
        <div className="flex flex-col lg:flex-row gap-6 mb-8">
          <div className="flex-1 space-y-4">
            <div className="flex items-center gap-3">
               <span className="w-2 h-2 rounded-full bg-indigo-500 shadow-[0_0_10px_#6366f1]"></span>
               <span className="text-[10px] font-bold tracking-[0.2em] text-slate-500 uppercase">Production Script // {song.id}</span>
            </div>
            <h3 className="text-3xl font-extrabold tracking-tight text-white">{song.seoTitle || "Synthesis in progress..."}</h3>
            <div className="flex flex-wrap gap-2">
              <span className="px-3 py-1 bento-inner text-[11px] font-semibold text-indigo-400">{song.genre}</span>
              <span className="px-3 py-1 bento-inner text-[11px] font-semibold text-cyan-400">{song.length} Duration</span>
              <span className="px-3 py-1 bento-inner text-[11px] font-semibold text-pink-400">{song.vocalType}</span>
              <span className="px-3 py-1 bento-inner text-[11px] font-semibold text-lime-400">{song.tempo}</span>
              <span className="px-3 py-1 bento-inner text-[11px] font-semibold text-amber-400">{song.era}</span>
            </div>
          </div>
          
          <div className="flex gap-3">
             <div className="p-4 bento-inner text-center min-w-[100px] flex flex-col justify-center">
                <div className="text-[10px] text-slate-500 mb-1 font-bold">META TAGS</div>
                <div className="text-lg font-black text-white">50</div>
             </div>
          </div>
        </div>

        {/* Bento Grid Content */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Main Prompt (Column 1-4) */}
          <div className="lg:col-span-4 space-y-4">
            <div className="flex justify-between items-center px-1">
               <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Suno Prompt Field</h4>
               <button 
                onClick={() => copyToClipboard(song.sunoPrompt, 'prompt')}
                className="text-slate-500 hover:text-indigo-400 transition-colors"
               >
                 <i className={`fa-solid ${copiedSection === 'prompt' ? 'fa-check' : 'fa-copy'}`}></i>
               </button>
            </div>
            <div className="bento-inner p-6 min-h-[160px] relative overflow-hidden group">
               <div className="text-sm leading-relaxed text-indigo-100 font-mono">
                 {song.sunoPrompt || "Awaiting matrix..."}
               </div>
               <div className="absolute inset-x-0 bottom-0 h-1 bg-gradient-to-r from-transparent via-indigo-500/20 to-transparent"></div>
            </div>

            <div className="space-y-4">
               <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest px-1">Engine Variations</h4>
               <div className="bento-inner p-4 max-h-[250px] overflow-y-auto custom-scrollbar">
                  <div className="flex flex-wrap gap-1.5">
                    {song.styleTags?.map((tag, idx) => (
                      <span key={idx} className="px-2 py-1 text-[10px] bg-white/5 border border-white/5 rounded-md text-slate-300 hover:border-indigo-500/50 cursor-default transition-all">
                        {tag}
                      </span>
                    )) || <div className="text-slate-600 text-xs italic p-4">Parsing technical DNA...</div>}
                  </div>
               </div>
            </div>
          </div>

          {/* Expansive Lyrics (Column 5-12) */}
          <div className="lg:col-span-8 space-y-4">
            <div className="flex justify-between items-center px-1">
               <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Production Script (Lyrics)</h4>
               <button 
                onClick={() => copyToClipboard(song.lyrics, 'lyrics')}
                className="flex items-center gap-2 px-4 py-2 bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-400 text-xs font-bold rounded-xl border border-indigo-500/20 transition-all"
               >
                 <i className={`fa-solid ${copiedSection === 'lyrics' ? 'fa-check' : 'fa-copy'}`}></i>
                 {copiedSection === 'lyrics' ? 'COPIED TO BUFFER' : 'COPY SCRIPT'}
               </button>
            </div>
            <div className="bento-inner p-8 h-[480px] overflow-y-auto custom-scrollbar relative">
              <div className="whitespace-pre-line text-lg leading-relaxed text-slate-200 font-medium">
                {song.lyrics || "The neural engine is writing your masterpiece..."}
              </div>
              <div className="absolute top-0 right-0 p-8 pointer-events-none opacity-5">
                 <i className="fa-solid fa-music text-[120px]"></i>
              </div>
            </div>
          </div>
        </div>

        {/* Suggestion Footer */}
        {song.seoTitleSuggestions && (
          <div className="mt-8 pt-8 border-t border-white/5 flex flex-wrap gap-3">
             <span className="w-full text-[10px] font-bold text-slate-600 uppercase tracking-[0.3em] mb-2">Metadata Variations</span>
             {song.seoTitleSuggestions.map((t, i) => (
               <span key={i} className="px-4 py-2 bento-inner text-xs text-slate-400 hover:text-white transition-colors">
                 {t}
               </span>
             ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default SongCard;
