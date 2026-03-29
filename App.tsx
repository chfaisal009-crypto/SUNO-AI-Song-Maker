
import React, { useState, useMemo, useEffect } from 'react';
import { generateSongPromptAndLyrics } from './services/geminiService';
import { SongData, SongLength, VocalType, Tempo, MusicalEra } from './types';
import SongCard from './components/SongCard';

const STORAGE_KEY = 'web3_suno_master_v2';

const GENRES_MAP: Record<string, string[]> = {
  "High-Tech Pop": ["NewJeans", "PinkPantheress", "Charli XCX"],
  "Modern Phonk": ["Kordhell", "DVRST", "MoonDeity"],
  "Cinematic Trap": ["Hans Zimmer Style", "Metro Boomin", "Mike Dean"],
  "Futuristic RnB": ["Brent Faiyaz", "SZA", "Drake"],
  "Melodic Techno": ["Anyma", "Tale of Us", "Artbat"],
  "Kawaii Future Bass": ["Snail's House", "Wave Racer", "Hyperpotions"],
  "Hyper-Pop": ["100 gecs", "Sophie", "A.G. Cook"],
  "Deep House": ["Fisher", "John Summit", "Vintage Culture"],
  "Synthwave": ["The Midnight", "FM-84", "Timecop1983"],
  "Lofi": ["Nujabes", "J Dilla", "L.Dre"],
  "Afrobeats": ["Burna Boy", "Wizkid", "Rema", "Ayra Starr"],
  "Amapiano": ["Kabza De Small", "DJ Maphorisa", "Tyla"],
  "Reggaeton": ["Bad Bunny", "J Balvin", "Rauw Alejandro"],
  "Shoegaze/Dream-Pop": ["Slowdive", "Beach House", "My Bloody Valentine"],
  "Post-Punk/New Wave": ["Joy Division", "The Cure", "Interpol"],
  "Industrial Techno": ["Charlotte de Witte", "i hate models", "Amelie Lens"],
  "Drill": ["Pop Smoke", "Central Cee", "Stormzy"],
  "K-Pop": ["BTS", "Blackpink", "Stray Kids", "Twice"],
  "Heavy Metal": ["Metallica", "Iron Maiden", "Spiritbox", "Sleep Token"],
  "Jazz Fusion": ["Snarky Puppy", "Miles Davis", "Casiopea"],
  "Eurovision Epic": ["Loreen", "Maneskin", "Käärijä"],
  "Country Pop": ["Taylor Swift", "Morgan Wallen", "Kacey Musgraves"],
  "1960s Retro Music": ["The Beatles Style", "The Beach Boys", "Motown Sound", "Phil Spector Wall of Sound", "Psych Rock"],
  "1970s Vintage": ["Led Zeppelin Style", "Bee Gees Disco", "Pink Floyd Prog", "Fleetwood Mac Soft Rock"],
  "1950s Rock & Roll": ["Elvis Presley", "Chuck Berry", "Doo-Wop Groups", "Buddy Holly"],
  "Persian Traditional/Fusion": ["Googoosh Style", "Hayedeh Vibe", "Shajarian Classical", "Modern Persian Pop"]
};

const MOODS = [
  "Ethereal & Spatial",
  "High-Octane Energy",
  "Dark Minimalist",
  "Optimistic Glow",
  "Aggressive Industrial",
  "Nostalgic Analog",
  "Midnight Melancholy",
  "Aggressive Gritty",
  "Lush Cinematic"
];

const LANGUAGES = [
  "English", "Spanish", "Japanese", "Korean", "French", "German", 
  "Italian", "Turkish", "Arabic", "Urdu", "Punjabi", "Balochi", "Sindhi", "Pashto", "Persian"
];

const VOCAL_TYPES: VocalType[] = ['Male', 'Female', 'Duet', 'No Vocals'];
const TEMPOS: Tempo[] = ['Slow', 'Moderate', 'Fast', 'Hyper'];
const ERAS: MusicalEra[] = [
  'Ancient/Folk', 
  'Classical', 
  '60s', 
  '70s', 
  '80s', 
  '90s', 
  '00s', 
  'Modern', 
  'Futuristic', 
  'Cyberpunk'
];

const App: React.FC = () => {
  const [songs, setSongs] = useState<SongData[]>([]);
  const [genre, setGenre] = useState('');
  const [artistRef, setArtistRef] = useState('');
  const [youtubeUrl, setYoutubeUrl] = useState('');
  const [language, setLanguage] = useState('English');
  const [mood, setMood] = useState('Ethereal & Spatial');
  const [length, setLength] = useState<SongLength>('Medium');
  const [vocalType, setVocalType] = useState<VocalType>('Female');
  const [tempo, setTempo] = useState<Tempo>('Moderate');
  const [era, setEra] = useState<MusicalEra>('Modern');
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try { setSongs(JSON.parse(saved)); } catch (e) { console.error(e); }
    }
  }, []);

  useEffect(() => {
    if (songs.length > 0) localStorage.setItem(STORAGE_KEY, JSON.stringify(songs));
  }, [songs]);

  const availableArtists = useMemo(() => GENRES_MAP[genre] || [], [genre]);

  const handleGenerate = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!genre || isProcessing) return;
    
    setIsProcessing(true);
    const newId = `GEN-${Math.floor(Math.random() * 99999)}`;

    const newSong: SongData = {
      id: newId,
      style: mood,
      genre: genre,
      length: length,
      vocalType,
      tempo,
      era,
      sunoPrompt: '',
      lyrics: '',
      styleTags: [],
      status: 'processing'
    };

    setSongs(prev => [newSong, ...prev]);

    try {
      const promptQuery = youtubeUrl ? `REF: ${youtubeUrl} | ${genre} | ${artistRef}` : `${genre} ${artistRef}`;
      const response = await generateSongPromptAndLyrics(promptQuery, language, mood, length, vocalType, tempo, era);
      
      setSongs(prev => prev.map(s => s.id === newId ? { 
        ...s, 
        ...response,
        status: 'completed' 
      } : s));
    } catch (error) {
      console.error(error);
      setSongs(prev => prev.map(s => s.id === newId ? { ...s, status: 'error' } : s));
    } finally {
      setIsProcessing(false);
    }
  };

  const handleShuffle = () => {
    if (isProcessing) return;
    const gKeys = Object.keys(GENRES_MAP);
    const rGenre = gKeys[Math.floor(Math.random() * gKeys.length)];
    const rArtist = GENRES_MAP[rGenre][Math.floor(Math.random() * GENRES_MAP[rGenre].length)];
    const rMood = MOODS[Math.floor(Math.random() * MOODS.length)];
    const rLength = (['Short', 'Medium', 'Full'] as SongLength[])[Math.floor(Math.random() * 3)];
    const rVocal = VOCAL_TYPES[Math.floor(Math.random() * VOCAL_TYPES.length)];
    const rTempo = TEMPOS[Math.floor(Math.random() * TEMPOS.length)];
    const rEra = ERAS[Math.floor(Math.random() * ERAS.length)];
    const rLang = LANGUAGES[Math.floor(Math.random() * LANGUAGES.length)];

    setGenre(rGenre);
    setArtistRef(rArtist);
    setMood(rMood);
    setLength(rLength);
    setVocalType(rVocal);
    setTempo(rTempo);
    setEra(rEra);
    setLanguage(rLang);
  };

  const deleteSong = (id: string) => {
    setSongs(songs.filter(s => s.id !== id));
  };

  return (
    <div className="min-h-screen">
      <nav className="h-20 border-b border-white/5 flex items-center justify-between px-8 backdrop-blur-md sticky top-0 z-50">
        <div className="flex items-center gap-3">
           <div className="w-10 h-10 bg-indigo-600 rounded-2xl flex items-center justify-center rotate-12 hover:rotate-0 transition-transform shadow-[0_0_30px_rgba(79,70,229,0.4)]">
              <i className="fa-solid fa-wand-magic-sparkles text-white"></i>
           </div>
           <div>
             <h1 className="text-xl font-extrabold tracking-tighter gradient-text uppercase">SunoGen <span className="text-indigo-500">Pro</span></h1>
             <p className="text-[9px] font-bold text-slate-500 tracking-[0.3em]">HYPER-SPEED AI SYNTH</p>
           </div>
        </div>
        <div className="flex gap-6 items-center">
           <button className="text-xs font-bold text-slate-400 hover:text-white transition-colors">v4.0 Alpha</button>
           <button 
             onClick={() => { localStorage.removeItem(STORAGE_KEY); setSongs([]); }}
             className="px-5 py-2.5 bg-white/5 border border-white/10 rounded-xl text-xs font-bold hover:bg-white/10 transition-all"
           >
             Clear History
           </button>
        </div>
      </nav>

      <div className="max-w-[1600px] mx-auto grid lg:grid-cols-[420px_1fr] gap-12 p-8">
        {/* Left Side: Expanded Configuration */}
        <aside className="space-y-6">
          <div className="web3-card p-10 space-y-8 sticky top-28">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-indigo-400 uppercase tracking-widest">Global Terminal</h2>
              <button 
                onClick={handleShuffle}
                disabled={isProcessing}
                className="p-2 bento-inner text-slate-400 hover:text-white transition-colors disabled:opacity-30"
                title="Randomize Config"
              >
                <i className="fa-solid fa-shuffle text-xs"></i>
              </button>
            </div>

            <form onSubmit={handleGenerate} className="space-y-6">
              {/* Basic Meta */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em] ml-1">Language</label>
                  <select value={language} onChange={e => setLanguage(e.target.value)} className="w-full modern-input px-4 py-3 text-xs text-white appearance-none cursor-pointer">
                    {LANGUAGES.map(l => <option key={l} value={l}>{l}</option>)}
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em] ml-1">Vocal Profile</label>
                  <select value={vocalType} onChange={e => setVocalType(e.target.value as VocalType)} className="w-full modern-input px-4 py-3 text-xs text-white appearance-none cursor-pointer">
                    {VOCAL_TYPES.map(v => <option key={v} value={v}>{v}</option>)}
                  </select>
                </div>
              </div>

              {/* Tempo & Era */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em] ml-1">Tempo / Speed</label>
                  <select value={tempo} onChange={e => setTempo(e.target.value as Tempo)} className="w-full modern-input px-4 py-3 text-xs text-white appearance-none cursor-pointer">
                    {TEMPOS.map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em] ml-1">Musical Era</label>
                  <select value={era} onChange={e => setEra(e.target.value as MusicalEra)} className="w-full modern-input px-4 py-3 text-xs text-white appearance-none cursor-pointer">
                    {ERAS.map(er => <option key={er} value={er}>{er}</option>)}
                  </select>
                </div>
              </div>

              {/* Length Selector */}
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em] ml-1">Lyric Scale & Structure</label>
                <div className="grid grid-cols-3 gap-2">
                   {(['Short', 'Medium', 'Full'] as SongLength[]).map(l => (
                     <button 
                      key={l}
                      type="button"
                      onClick={() => setLength(l)}
                      className={`py-3 rounded-xl text-[10px] font-bold border transition-all ${length === l ? 'bg-indigo-600 border-indigo-500 text-white' : 'bg-black/20 border-white/5 text-slate-500 hover:border-white/20'}`}
                     >
                       {l}
                     </button>
                   ))}
                </div>
              </div>

              {/* Genre & Nuance */}
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em] ml-1">Base Foundation</label>
                <select value={genre} onChange={e => setGenre(e.target.value)} className="w-full modern-input px-4 py-4 text-sm text-white appearance-none cursor-pointer" required>
                  <option value="">-- Select Foundation --</option>
                  {Object.keys(GENRES_MAP).sort().map(g => <option key={g} value={g}>{g}</option>)}
                </select>
              </div>

              {genre && (
                <div className="space-y-2 animate-in fade-in slide-in-from-top-2 duration-300">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em] ml-1">Reference Influence</label>
                  <select value={artistRef} onChange={e => setArtistRef(e.target.value)} className="w-full modern-input px-4 py-4 text-sm text-white appearance-none cursor-pointer">
                    <option value="">Standard Engine</option>
                    {availableArtists.map(a => <option key={a} value={a}>{a}</option>)}
                  </select>
                </div>
              )}

              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em] ml-1">Atmospheric Vibe</label>
                <select value={mood} onChange={e => setMood(e.target.value)} className="w-full modern-input px-4 py-4 text-sm text-white appearance-none cursor-pointer">
                  {MOODS.map(m => <option key={m} value={m}>{m}</option>)}
                </select>
              </div>

              {/* Action */}
              <button 
                type="submit" 
                disabled={isProcessing || !genre}
                className="w-full py-5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-30 text-white font-bold rounded-2xl shadow-[0_10px_40px_rgba(79,70,229,0.3)] transition-all flex items-center justify-center gap-3 active:scale-[0.98] group overflow-hidden"
              >
                <div className="absolute inset-0 bg-white/10 translate-y-full group-hover:translate-y-0 transition-transform"></div>
                {isProcessing ? <i className="fa-solid fa-spinner animate-spin"></i> : <i className="fa-solid fa-bolt"></i>}
                <span className="relative z-10 text-sm tracking-widest uppercase">Generate Production Script</span>
              </button>
            </form>
          </div>
        </aside>

        {/* Right Side: Results */}
        <section className="space-y-8">
          {songs.length === 0 && (
            <div className="web3-card h-[600px] flex flex-col items-center justify-center text-center p-12 border-dashed border-2">
              <div className="w-24 h-24 bento-inner flex items-center justify-center mb-8 shimmer">
                 <i className="fa-solid fa-music text-4xl text-indigo-500/50"></i>
              </div>
              <h3 className="text-2xl font-black gradient-text uppercase tracking-tighter mb-4">Neural Ingress Awaiting</h3>
              <p className="max-w-md text-slate-500 text-sm leading-relaxed">
                Initialize your song matrix on the left to generate advanced scripts, technical prompts, and lyrics for Suno AI V3.5/V4.
              </p>
            </div>
          )}

          {songs.map(song => (
            <div key={song.id} className="relative group/card">
              <button 
                onClick={() => deleteSong(song.id)}
                className="absolute -top-3 -right-3 w-10 h-10 bg-black/40 border border-white/10 text-slate-500 rounded-full flex items-center justify-center hover:bg-red-500 hover:text-white transition-all backdrop-blur-md opacity-0 group-hover/card:opacity-100 z-10"
              >
                <i className="fa-solid fa-xmark"></i>
              </button>
              <SongCard song={song} />
            </div>
          ))}
        </section>
      </div>

      <footer className="py-20 text-center border-t border-white/5 bg-black/20">
         <p className="text-[10px] font-bold text-slate-700 tracking-[1em] uppercase">Hyper-Speed Music Intelligence Engine</p>
      </footer>
    </div>
  );
};

export default App;
