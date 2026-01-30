import VisionTest from "./VisionTest";
import React, { useState, useEffect, useRef, useCallback } from "react";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Eye, Upload, Globe, ChevronDown, Volume2, FileDown, 
  MapPin, MessageSquare, RefreshCw, Terminal, X, Send, 
  Bot, Square, ArrowLeft, ScanEye, Glasses 
} from "lucide-react";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs) { return twMerge(clsx(inputs)); }

export default function App() {
  // --- Navigation State: 'home', 'glaucoma', 'vision' ---
  const [navState, setNavState] = useState("home");

  // --- Logic States ---
  const [state, setState] = useState("upload"); 
  const [imageUrl, setImageUrl] = useState("");
  const [fileObj, setFileObj] = useState(null);
  const [result, setResult] = useState(null);
  const [language, setLanguage] = useState("en");

  const handleFileUpload = useCallback((file) => {
    setFileObj(file);
    setImageUrl(URL.createObjectURL(file));
    setState("scanning");
  }, []);

  const handleScanComplete = useCallback((data) => {
    setResult(data);
    setState("analysis");
  }, []);

  const handleReset = useCallback(() => {
    if (imageUrl) URL.revokeObjectURL(imageUrl);
    setImageUrl("");
    setFileObj(null);
    setResult(null);
    setState("upload");
    window.speechSynthesis.cancel();
  }, [imageUrl]);

  // Handle Home Button
  const goHome = () => {
    setNavState("home");
    window.speechSynthesis.cancel();
  };

  return (
    <div className="min-h-screen bg-[#020617] text-slate-200 relative overflow-x-hidden selection:bg-[#22d3ee]/30 font-sans">
      
      {/* Background FX */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-[#22d3ee]/5 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-[#34d399]/5 rounded-full blur-3xl" />
      </div>

      {/* Header */}
      <header className="relative z-50 px-6 py-4 border-b border-white/5 bg-[#020617]/80 backdrop-blur-xl">
        <div className="flex items-center justify-between max-w-7xl mx-auto">
          <div className="flex items-center gap-3 cursor-pointer" onClick={goHome}>
            <div className="relative">
              <div className="absolute inset-0 bg-[#22d3ee]/30 rounded-xl blur-lg animate-pulse" />
              <div className="relative p-2 rounded-xl bg-slate-900/80 border border-[#22d3ee]/30">
                <Eye className="w-6 h-6 text-[#22d3ee]" />
              </div>
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-widest text-white">GLAUCO<span className="text-[#22d3ee]">VISION</span></h1>
              <p className="text-[10px] font-mono text-[#22d3ee] tracking-[0.3em]">AI RETINAL ANALYSIS</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {navState !== "home" && (
                <button onClick={goHome} className="hidden md:flex items-center gap-2 px-4 py-1.5 rounded-full border border-white/10 hover:bg-white/5 transition-colors text-xs font-mono text-slate-300">
                    <ArrowLeft size={14}/> HOME
                </button>
            )}
            <LanguageSelector value={language} onChange={setLanguage} />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 container mx-auto px-4 py-8 min-h-[85vh]">
        <AnimatePresence mode="wait">
          
          {/* 1. HOME SCREEN */}
          {navState === "home" && (
             <motion.div 
                key="home"
                initial={{ opacity: 0, y: 20 }} 
                animate={{ opacity: 1, y: 0 }} 
                exit={{ opacity: 0, y: -20 }}
                className="flex flex-col items-center justify-center min-h-[70vh] gap-12"
             >
                <div className="text-center space-y-4">
                    <h2 className="text-4xl md:text-6xl font-bold text-white tracking-tight">Select Protocol</h2>
                    <p className="text-slate-400 text-lg">Choose a diagnostic module to begin examination</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full max-w-4xl">
                    
                    {/* Card 1: Glaucoma AI */}
                    <div onClick={() => setNavState("glaucoma")} className="group relative cursor-pointer h-80 rounded-3xl bg-slate-900/40 border border-white/10 hover:border-[#22d3ee]/50 transition-all hover:bg-slate-900/80 overflow-hidden flex flex-col items-center justify-center text-center p-8 gap-6 shadow-2xl hover:shadow-[#22d3ee]/10">
                        <div className="absolute inset-0 bg-gradient-to-br from-[#22d3ee]/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                        
                        <div className="w-24 h-24 rounded-full bg-[#22d3ee]/10 flex items-center justify-center border border-[#22d3ee]/20 group-hover:scale-110 transition-transform duration-500 shadow-[0_0_30px_rgba(34,211,238,0.2)]">
                            <ScanEye className="w-10 h-10 text-[#22d3ee]" />
                        </div>
                        
                        <div className="relative z-10">
                            <h3 className="text-2xl font-bold text-white mb-2">Retinal AI Scanner</h3>
                            <p className="text-sm text-slate-400 max-w-xs mx-auto">Upload fundus images to detect Glaucoma signs using Deep Learning.</p>
                        </div>
                        
                        <span className="text-xs font-mono text-[#22d3ee] border border-[#22d3ee]/30 bg-[#22d3ee]/5 px-4 py-1.5 rounded-full tracking-widest">AI DIAGNOSIS</span>
                    </div>

                    {/* Card 2: Visual Acuity */}
                    <div onClick={() => setNavState("vision")} className="group relative cursor-pointer h-80 rounded-3xl bg-slate-900/40 border border-white/10 hover:border-[#a78bfa]/50 transition-all hover:bg-slate-900/80 overflow-hidden flex flex-col items-center justify-center text-center p-8 gap-6 shadow-2xl hover:shadow-[#a78bfa]/10">
                        <div className="absolute inset-0 bg-gradient-to-br from-[#a78bfa]/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                        
                        <div className="w-24 h-24 rounded-full bg-[#a78bfa]/10 flex items-center justify-center border border-[#a78bfa]/20 group-hover:scale-110 transition-transform duration-500 shadow-[0_0_30px_rgba(167,139,250,0.2)]">
                            <Glasses className="w-10 h-10 text-[#a78bfa]" />
                        </div>
                        
                        <div className="relative z-10">
                            <h3 className="text-2xl font-bold text-white mb-2">Visual Acuity Test</h3>
                            <p className="text-sm text-slate-400 max-w-xs mx-auto">Digital Snellen chart calibration to estimate vision number and myopia.</p>
                        </div>
                        
                        <span className="text-xs font-mono text-[#a78bfa] border border-[#a78bfa]/30 bg-[#a78bfa]/5 px-4 py-1.5 rounded-full tracking-widest">SELF CHECK</span>
                    </div>

                </div>
             </motion.div>
          )}

          {/* 2. GLAUCOMA MODULE */}
          {navState === "glaucoma" && (
            <motion.div key="glaucoma" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}}>
              {state === "upload" && (
                <UploadZone key="upload" onFileUpload={handleFileUpload} />
              )}
              {state === "scanning" && (
                <ScanningState key="scanning" imageUrl={imageUrl} file={fileObj} language={language} onComplete={handleScanComplete} />
              )}
              {state === "analysis" && result && (
                <AnalysisDashboard 
                    key="dashboard" 
                    result={result} 
                    imageUrl={imageUrl} 
                    language={language} 
                    onReset={handleReset} 
                    onOpenVisionTest={() => setNavState("vision")} 
                />
              )}
            </motion.div>
          )}

          {/* 3. VISION TEST MODULE */}
          {navState === "vision" && (
             <motion.div key="vision" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}}>
                <VisionTest onBack={() => setNavState("home")} />
             </motion.div>
          )}

        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="relative z-10 py-4 px-8 text-center md:text-left border-t border-white/5 mt-8">
        <div className="max-w-7xl mx-auto flex items-center justify-between text-[10px] font-mono text-slate-500">
          <span>© 2026 GlaucoVision Medical AI</span>
          <div className="flex items-center gap-4">
            <span className="hidden md:inline">MODEL: GlaucoNet v3.2</span>
            <div className="flex items-center gap-1">
              <div className="w-1.5 h-1.5 rounded-full bg-[#34d399] animate-pulse" />
              <span>SECURE CONNECTION</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

// ==========================================
// 2. SUB-COMPONENTS
// ==========================================

function UploadZone({ onFileUpload }) {
  const handleDrop = (e) => {
    e.preventDefault();
    if (e.dataTransfer.files?.[0]) onFileUpload(e.dataTransfer.files[0]);
  };

  const handleChange = (e) => {
    if (e.target.files?.[0]) onFileUpload(e.target.files[0]);
  };

  return (
    <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="flex flex-col items-center justify-center min-h-[60vh]">
      <div className="relative group cursor-pointer" onDragOver={e => e.preventDefault()} onDrop={handleDrop}>
        <div className="absolute inset-0 rounded-full bg-gradient-to-r from-[#22d3ee] via-[#34d399] to-[#22d3ee] opacity-20 blur-3xl animate-pulse group-hover:opacity-40 transition-opacity" />
        
        <label htmlFor="file-upload" className="relative w-80 h-80 md:w-96 md:h-96 rounded-full border-2 border-[#22d3ee]/30 bg-[#0f172a]/80 backdrop-blur-xl flex flex-col items-center justify-center gap-6 transition-all duration-500 hover:border-[#22d3ee]/60 hover:scale-105 hover:shadow-[0_0_50px_rgba(34,211,238,0.2)]">
           <div className="absolute inset-4 rounded-full border border-[#22d3ee]/20 animate-[spin_10s_linear_infinite]" />
           <div className="absolute inset-8 rounded-full border border-[#22d3ee]/10 animate-[spin_15s_linear_infinite_reverse]" />
           
           <motion.div animate={{ scale: [1, 1.1, 1], opacity: [0.7, 1, 0.7] }} transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }} className="relative z-10">
             <Eye className="w-20 h-20 text-[#22d3ee] drop-shadow-[0_0_15px_rgba(34,211,238,0.5)]" strokeWidth={1} />
           </motion.div>
           
           <motion.div animate={{ y: [0, -5, 0] }} transition={{ duration: 1.5, repeat: Infinity }} className="flex items-center gap-2 text-[#22d3ee]/80">
              <Upload className="w-5 h-5" />
              <span className="text-sm font-medium">DROP IMAGE</span>
           </motion.div>
           
           <div className="text-center px-8">
             <h2 className="text-xl font-bold tracking-[0.3em] text-white mb-2">INITIATE SCAN</h2>
             <p className="text-xs text-slate-400 tracking-wider">SUPPORTED: JPG, PNG, DICOM</p>
           </div>
        </label>
        <input id="file-upload" type="file" className="hidden" accept="image/*" onChange={handleChange} />
      </div>
      
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="mt-8 flex items-center gap-2 text-slate-400">
        <div className="w-2 h-2 rounded-full bg-[#34d399] animate-pulse" />
        <span className="text-xs tracking-widest uppercase font-mono">NEURAL ENGINE READY</span>
      </motion.div>
    </motion.div>
  );
}

function ScanningState({ imageUrl, file, language, onComplete }) {
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState("INITIALIZING SCAN PROTOCOL...");

  useEffect(() => {
    let isMounted = true;
    
    const startScan = async () => {
      const formData = new FormData();
      formData.append("file", file);
      const langMap = { en: "English", hi: "Hindi", pa: "Punjabi", es: "Spanish" };
      formData.append("language", langMap[language]);

      try {
        const response = await axios.post("http://127.0.0.1:8000/predict", formData);
        if(isMounted) {
            setTimeout(() => onComplete(response.data), 1000); 
        }
      } catch (error) {
        alert("Server Error. Check Backend.");
        if(isMounted) onComplete(null); 
      }
    };

    startScan();

    const texts = ["MAPPING RETINAL VESSELS...", "MEASURING CUP-TO-DISC...", "DETECTING ANOMALIES...", "PROCESSING OPTICAL DATA...", "COMPILING REPORT..."];
    let i = 0;
    const interval = setInterval(() => {
      if(i < texts.length) setStatus(texts[i++]);
    }, 800);

    const progInt = setInterval(() => {
      setProgress(old => (old < 100 ? old + 1 : 100));
    }, 50);

    return () => { isMounted = false; clearInterval(interval); clearInterval(progInt); };
  }, [file, language, onComplete]);

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="relative flex items-center justify-center min-h-[70vh] overflow-hidden">
       {/* Background Grid */}
       <div className="absolute inset-0 bg-[linear-gradient(rgba(34,211,238,0.1)_1px,transparent_1px),linear-gradient(90deg,rgba(34,211,238,0.1)_1px,transparent_1px)] bg-[size:40px_40px] opacity-20" />

       <div className="relative z-10 flex flex-col items-center">
          <div className="relative w-72 h-72 md:w-80 md:h-80 rounded-2xl overflow-hidden border border-[#22d3ee]/50 backdrop-blur-xl bg-black shadow-[0_0_100px_rgba(34,211,238,0.2)]">
            <img src={imageUrl} alt="Scanning" className="w-full h-full object-cover opacity-60" />
            <motion.div className="absolute inset-0" style={{ background: `conic-gradient(from 0deg, transparent 0deg, rgba(34, 211, 238, 0.4) 30deg, transparent 60deg)` }} animate={{ rotate: 360 }} transition={{ duration: 2, repeat: Infinity, ease: "linear" }} />
            <motion.div className="absolute left-0 right-0 h-1 bg-gradient-to-r from-transparent via-[#22d3ee] to-transparent" animate={{ top: ["0%", "100%", "0%"] }} transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }} />
          </div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mt-8 text-center w-80">
            <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden border border-[#22d3ee]/20 mb-4">
              <motion.div className="h-full bg-gradient-to-r from-[#22d3ee] to-[#34d399]" initial={{ width: "0%" }} animate={{ width: `${progress}%` }} />
            </div>
            <p className="font-mono text-sm text-[#22d3ee] tracking-wider animate-pulse">{status}</p>
            <p className="mt-2 text-xs text-slate-500 font-mono">{progress}% COMPLETE</p>
          </motion.div>
       </div>
    </motion.div>
  );
}

function AnalysisDashboard({ result, imageUrl, language, onReset, onOpenVisionTest }) {
  const [chatOpen, setChatOpen] = useState(false);
  const isGlaucoma = result.class === "Glaucoma";
  const statusColor = isGlaucoma ? "#fb7185" : "#34d399";

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="pb-12">
      
      {/* HEADER SECTION */}
      <div className="mb-6 flex items-center gap-2">
         <div className="w-2 h-2 rounded-full animate-pulse" style={{ backgroundColor: statusColor }}></div>
         <span className="text-xs font-mono uppercase tracking-widest" style={{ color: statusColor }}>ANALYSIS COMPLETE</span>
      </div>
      <h2 className="text-3xl font-bold text-white mb-8">Diagnostic Results</h2>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* LEFT COLUMN: IMAGE VIEWER (4/12) */}
        <div className="lg:col-span-4 space-y-6">
          <ImageViewer original={imageUrl} processed={result.vessel_image} />
        </div>

        {/* CENTER COLUMN: GAUGE & TERMINAL (5/12) */}
        <div className="lg:col-span-5 space-y-6">
          {/* Risk Card */}
          <div className="p-6 rounded-xl bg-slate-900/60 backdrop-blur-xl border border-white/10 shadow-lg flex flex-col items-center">
            <h3 className="text-xs font-mono text-slate-400 uppercase tracking-widest mb-6 w-full text-center">
              {isGlaucoma ? "GLAUCOMA RISK DETECTED" : "HEALTHY EYE ANALYSIS"}
            </h3>
            
            <ConfidenceGauge 
                score={result.confidence} 
                label={isGlaucoma ? "HIGH RISK" : "CONFIDENCE"} 
                color={statusColor} 
            />
            
            <div className="text-center mt-6">
                 <span className="text-sm font-bold px-4 py-2 rounded-full border bg-opacity-10" style={{ borderColor: statusColor, backgroundColor: `${statusColor}20`, color: statusColor }}>
                    {isGlaucoma ? "ACTION REQUIRED: CONSULT SPECIALIST" : "NORMAL - LOW RISK"}
                 </span>
            </div>
          </div>

          {/* Terminal */}
          <DiagnosisTerminal report={result.doctor_report} />
        </div>

        {/* RIGHT COLUMN: CONTROLS (3/12) */}
        <div className="lg:col-span-3 space-y-4">
          <h3 className="text-[10px] font-mono text-slate-500 uppercase tracking-widest mb-2">CONTROL INTERFACE</h3>
          <ControlPanel 
            onReset={onReset} 
            onChat={() => setChatOpen(true)}
            reportText={result.doctor_report}
            language={language}
            onOpenVisionTest={onOpenVisionTest}
          />
        </div>

        {/* BOTTOM ROW: STATS CARDS */}
        <div className="lg:col-span-9">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }} className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { l: "DIAGNOSIS", v: result.class.toUpperCase(), c: statusColor },
                { l: "CONFIDENCE", v: `${result.confidence.toFixed(1)}%`, c: "#e2e8f0" },
                { l: "VESSEL DENSITY", v: "ANALYZED", c: "#22d3ee" },
                { l: "SCAN QUALITY", v: "OPTIMAL", c: "#34d399" }
              ].map((stat, i) => (
                <div key={i} className="p-4 rounded-xl bg-slate-900/60 border border-white/10 backdrop-blur-md">
                  <p className="text-[10px] font-mono text-slate-500 uppercase tracking-wider mb-2">{stat.l}</p>
                  <p className="text-xl font-bold" style={{ color: stat.c }}>{stat.v}</p>
                </div>
              ))}
            </motion.div>
        </div>

      </div>

      <ChatTerminal isOpen={chatOpen} onClose={() => setChatOpen(false)} diagnosis={result.class} confidence={result.confidence} language={language} />
    </motion.div>
  );
}

function ImageViewer({ original, processed }) {
  const [mode, setMode] = useState("rgb");
  return (
    <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="relative rounded-xl overflow-hidden bg-slate-900/60 backdrop-blur-xl border border-white/10 h-full min-h-[300px] flex flex-col">
      <div className="relative flex-1 bg-black">
        <img 
            src={mode === "rgb" ? original : processed} 
            alt="Scan" 
            className={`w-full h-full object-cover transition-all duration-500 ${
                mode === "vessel" ? "contrast-125 brightness-110 saturate-150" : "" 
            }`} 
        />
        <div className="absolute inset-0 pointer-events-none opacity-40" style={{ backgroundImage: `linear-gradient(rgba(34, 211, 238, 0.2) 1px, transparent 1px), linear-gradient(90deg, rgba(34, 211, 238, 0.2) 1px, transparent 1px)`, backgroundSize: '30px 30px' }} />
        <div className="absolute top-3 left-3 w-8 h-8 border-t-2 border-l-2 border-[#22d3ee]/60" />
        <div className="absolute top-3 right-3 w-8 h-8 border-t-2 border-r-2 border-[#22d3ee]/60" />
        <div className="absolute bottom-3 left-3 w-8 h-8 border-b-2 border-l-2 border-[#22d3ee]/60" />
        <div className="absolute bottom-3 right-3 w-8 h-8 border-b-2 border-r-2 border-[#22d3ee]/60" />
        <div className="absolute top-4 left-4 text-[10px] font-mono text-[#22d3ee]/70">FUNDUS</div>
        <div className="absolute top-4 right-4 text-[10px] font-mono text-[#22d3ee]/70">45° FOV</div>
      </div>
      <div className="p-4 border-t border-white/10 bg-slate-900/50 flex items-center justify-between">
         <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider">VIEW MODE</span>
         <div className="flex gap-2 bg-slate-800/50 rounded-full p-1">
            <button onClick={() => setMode("rgb")} className={`px-4 py-1.5 rounded-full text-[10px] font-bold font-mono transition-all ${mode === "rgb" ? "bg-[#22d3ee] text-slate-900" : "text-slate-400 hover:text-white"}`}>RGB</button>
            <button onClick={() => setMode("vessel")} className={`px-4 py-1.5 rounded-full text-[10px] font-bold font-mono transition-all ${mode === "vessel" ? "bg-[#34d399] text-slate-900" : "text-slate-400 hover:text-white"}`}>VESSEL</button>
         </div>
      </div>
    </motion.div>
  );
}

function DiagnosisTerminal({ report }) {
  const [display, setDisplay] = useState("");
  useEffect(() => {
    let i = 0;
    setDisplay("");
    const timer = setInterval(() => {
      if (i < report.length) {
        setDisplay(prev => prev + report.charAt(i));
        i++;
      } else clearInterval(timer);
    }, 15);
    return () => clearInterval(timer);
  }, [report]);

  return (
    <div className="relative rounded-xl bg-[#0b1121] border border-[#22d3ee]/20 overflow-hidden flex flex-col h-64 shadow-lg">
      <div className="flex items-center gap-2 px-4 py-3 bg-slate-800/50 border-b border-[#22d3ee]/10">
        <Terminal size={14} className="text-[#22d3ee]" />
        <span className="text-xs font-mono text-[#22d3ee] uppercase tracking-wider">DIAGNOSIS TERMINAL</span>
        <div className="ml-auto flex gap-1.5">
           <div className="w-2 h-2 rounded-full bg-[#fb7185]" />
           <div className="w-2 h-2 rounded-full bg-[#fbbf24]" />
           <div className="w-2 h-2 rounded-full bg-[#34d399]" />
        </div>
      </div>
      <div className="p-4 overflow-y-auto flex-1 font-mono text-xs text-slate-300 leading-relaxed whitespace-pre-wrap scrollbar-thin scrollbar-thumb-slate-700">
         <span className="text-[#22d3ee]">{">"}</span> {display}<span className="animate-pulse text-[#22d3ee]">_</span>
      </div>
      <div className="px-4 py-2 bg-slate-800/30 border-t border-[#22d3ee]/10 flex justify-between items-center">
         <span className="text-[10px] font-mono text-slate-500">AI MODEL: GlaucoNet v3.2</span>
         <span className="text-[10px] font-mono text-[#34d399] flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-[#34d399]"></div>COMPLETE</span>
      </div>
    </div>
  );
}

function ConfidenceGauge({ score, label, color }) {
  const r = 50;
  const c = 2 * Math.PI * r;
  const offset = c - (score / 100) * c;

  return (
    <div className="relative flex flex-col items-center">
       <div className="relative w-32 h-32">
         <svg className="w-full h-full -rotate-90">
           <circle cx="64" cy="64" r={r} fill="none" stroke="rgba(51,65,85,0.5)" strokeWidth="8" />
           <motion.circle 
              initial={{ strokeDashoffset: c }} 
              animate={{ strokeDashoffset: offset }} 
              transition={{ duration: 1.5, ease: "easeOut" }}
              cx="64" cy="64" r={r} fill="none" stroke={color} strokeWidth="8" 
              strokeDasharray={c} strokeLinecap="round" 
              style={{ filter: `drop-shadow(0 0 8px ${color})` }}
           />
         </svg>
         <div className="absolute inset-0 flex flex-col items-center justify-center">
           <span className="text-3xl font-bold text-white">{Math.round(score)}%</span>
         </div>
       </div>
       <span className="text-[10px] text-slate-400 font-mono uppercase tracking-widest mt-1">{label}</span>
    </div>
  );
}

function ControlPanel({ onReset, onChat, reportText, language, onOpenVisionTest }) {
  const [speaking, setSpeaking] = useState(false);
  
  const toggleSpeech = () => {
    if (speaking) { 
      window.speechSynthesis.cancel(); 
      setSpeaking(false); 
    } else {
      window.speechSynthesis.cancel();
      const ut = new SpeechSynthesisUtterance(reportText);
      const map = { "en": "en-US", "hi": "hi-IN", "pa": "pa-IN", "es": "es-ES" };
      ut.lang = map[language] || "en-US";
      ut.onend = () => setSpeaking(false);
      window.speechSynthesis.speak(ut);
      setSpeaking(true);
    }
  };

  const buttons = [
    { 
        icon: Eye, 
        l: "VISUAL ACUITY", 
        s: "Check Vision Number", 
        c: "#a78bfa", 
        action: onOpenVisionTest
    },
    { 
      // Toggle Icon: Square (Stop) or Volume2 (Play)
      icon: speaking ? Square : Volume2, 
      // Toggle Text
      l: speaking ? "STOP PROTOCOL" : "AUDIO PROTOCOL", 
      s: speaking ? "Silence Report" : "Listen to Report", 
      // Toggle Color: Red for Stop, Cyan for Play
      c: speaking ? "#fb7185" : "#22d3ee", 
      action: toggleSpeech 
    },
    { icon: FileDown, l: "EXPORT DATA", s: "Download PDF", c: "#34d399", action: () => window.open("http://127.0.0.1:8000/download-report") },
    { icon: MapPin, l: "GEOLOCATE", s: "Find Specialist", c: "#fbbf24", action: () => window.open("https://www.google.com/maps/search/ophthalmologist+near+me") },
  ];

  return (
    <div className="flex flex-col gap-3">
       {buttons.map((b, i) => (
         <motion.button 
            key={b.l} 
            initial={{ opacity: 0, x: 20 }} 
            animate={{ opacity: 1, x: 0 }} 
            transition={{ delay: i * 0.1 }} 
            onClick={b.action} 
            className="relative group w-full p-4 rounded-xl bg-slate-900/60 backdrop-blur-xl border border-white/10 transition-all hover:border-white/30 active:scale-[0.98]"
            // If it's the speaking button and active, give it a border color matching the status
            style={speaking && b.l.includes("PROTOCOL") ? { borderColor: b.c } : {}}
         >
            <div className="flex items-center gap-3">
               <div className="p-2 rounded-lg" style={{ backgroundColor: `${b.c}20` }}>
                 <b.icon className="w-5 h-5" style={{ color: b.c }} />
               </div>
               <div className="text-left">
                 <p className="text-sm font-bold text-slate-200" style={speaking && b.l.includes("PROTOCOL") ? {color: b.c} : {}}>{b.l}</p>
                 <p className="text-xs text-slate-500">{b.s}</p>
               </div>
            </div>
         </motion.button>
       ))}
       
       <motion.button initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }} onClick={onChat} className="relative group w-full p-4 rounded-xl bg-gradient-to-br from-[#22d3ee]/20 to-[#34d399]/10 backdrop-blur-xl border border-[#22d3ee]/30 transition-all hover:border-[#22d3ee]/60 mt-2">
          <div className="flex items-center gap-3">
             <div className="p-2 rounded-lg bg-[#22d3ee]/20"><MessageSquare className="w-5 h-5 text-[#22d3ee]" /></div>
             <div className="text-left"><p className="text-sm font-bold text-[#22d3ee]">AI COMMS LINK</p><p className="text-xs text-slate-500">Secure Messaging Terminal</p></div>
          </div>
       </motion.button>

       <motion.button initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4 }} onClick={onReset} className="mt-4 w-full py-3 rounded-lg border border-[#fb7185]/30 bg-[#fb7185]/10 text-[#fb7185] text-xs font-mono font-bold hover:bg-[#fb7185]/20 flex items-center justify-center gap-2">
          <RefreshCw size={14} /> NEW SCAN
       </motion.button>
    </div>
  );
}

function ChatTerminal({ isOpen, onClose, diagnosis, confidence, language }) {
  const [messages, setMessages] = useState([{ id: 1, role: "assistant", content: "SECURE LINK ESTABLISHED. How may I help?" }]);
  const [input, setInput] = useState("");
  const endRef = useRef(null);

  useEffect(() => { if(isOpen) endRef.current?.scrollIntoView({behavior: "smooth"}); }, [messages, isOpen]);

  const handleSend = async () => {
    if (!input.trim()) return;
    const userMsg = input;
    setMessages(prev => [...prev, { id: Date.now(), role: "user", content: userMsg }]);
    setInput("");
    try {
      const langMap = { "en": "English", "hi": "Hindi", "pa": "Punjabi", "es": "Spanish" };
      const response = await axios.post("http://127.0.0.1:8000/chat", {
        message: userMsg, context_diagnosis: diagnosis, context_confidence: confidence.toString(), language: langMap[language]
      });
      setMessages(prev => [...prev, { id: Date.now() + 1, role: "assistant", content: response.data.reply }]);
    } catch (e) { setMessages(prev => [...prev, { id: Date.now() + 1, role: "assistant", content: "CONNECTION LOST." }]); }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div initial={{ y: 20, opacity: 0, scale: 0.95 }} animate={{ y: 0, opacity: 1, scale: 1 }} exit={{ y: 20, opacity: 0, scale: 0.95 }} className="fixed bottom-4 right-4 w-96 max-w-[calc(100vw-2rem)] z-50">
           <div className="rounded-xl bg-[#020617]/95 backdrop-blur-xl border border-[#22d3ee]/30 shadow-2xl overflow-hidden flex flex-col h-[500px]">
              <div className="flex items-center justify-between px-4 py-3 bg-gradient-to-r from-[#22d3ee]/20 to-[#34d399]/10 border-b border-[#22d3ee]/20">
                 <div className="flex items-center gap-2"><Bot className="w-4 h-4 text-[#22d3ee]" /><span className="text-xs font-bold text-[#22d3ee] tracking-wider">AI COMMS</span></div>
                 <button onClick={onClose}><X className="w-4 h-4 text-slate-400 hover:text-white" /></button>
              </div>
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                 {messages.map(m => (
                    <div key={m.id} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                       <div className={`max-w-[85%] p-3 rounded-xl text-xs font-mono leading-relaxed ${m.role === "user" ? "bg-[#22d3ee]/20 text-slate-200 border border-[#22d3ee]/30" : "bg-slate-800/80 text-slate-300 border border-white/10"}`}>{m.content}</div>
                    </div>
                 ))}
                 <div ref={endRef} />
              </div>
              <div className="p-3 border-t border-[#22d3ee]/20 bg-slate-800/30 flex gap-2">
                 <input type="text" value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === "Enter" && handleSend()} placeholder="Enter query..." className="flex-1 bg-transparent border border-white/10 rounded-lg px-3 py-2 text-xs font-mono text-white focus:border-[#22d3ee]/50 outline-none" />
                 <button onClick={handleSend} className="p-2 rounded-lg bg-[#22d3ee]/20 text-[#22d3ee] hover:bg-[#22d3ee]/30"><Send className="w-4 h-4" /></button>
              </div>
           </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function LanguageSelector({ value, onChange }) {
  const [open, setOpen] = useState(false);
  const langs = [{ code: "en", label: "English" }, { code: "es", label: "Español" }, { code: "hi", label: "Hindi" }, { code: "pa", label: "Punjabi" }];
  const selected = langs.find(l => l.code === value) || langs[0];
  return (
    <div className="relative">
      <button onClick={() => setOpen(!open)} className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-[#22d3ee]/20 bg-[#22d3ee]/5 text-[#22d3ee] hover:bg-[#22d3ee]/10 transition-colors">
        <Globe size={14} /><span className="text-[10px] font-mono uppercase font-bold">{selected.code}</span><ChevronDown size={14} className={`transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="absolute top-full right-0 mt-2 w-32 bg-[#020617] border border-[#22d3ee]/30 rounded-xl overflow-hidden shadow-xl z-50">
          {langs.map(l => (
            <button key={l.code} onClick={() => { onChange(l.code); setOpen(false); }} className={`w-full text-left px-4 py-2 text-xs font-mono text-slate-400 hover:text-[#22d3ee] hover:bg-white/5 uppercase ${value === l.code ? "bg-[#22d3ee]/10 text-[#22d3ee]" : ""}`}>
              {l.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}