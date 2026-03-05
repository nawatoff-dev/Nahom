import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'motion/react';
import { Mic, MicOff, Image as ImageIcon, Trash2, FileDown, Plus, X, RotateCcw } from 'lucide-react';
import { toCanvas } from 'html-to-image';
import { jsPDF } from 'jspdf';
import { cn } from '../types';

interface JournalEntryProps {
  setupStatus: {
    label: string;
    sub: string;
    color: string;
  } | null;
}

export const JournalEntry: React.FC<JournalEntryProps> = ({ setupStatus }) => {
  const [pair, setPair] = useState('');
  const [winRate, setWinRate] = useState('');
  const [reason, setReason] = useState('');
  const [psychology, setPsychology] = useState('');
  const [confluence, setConfluence] = useState('');
  const [images, setImages] = useState<string[]>([]);
  const [isRecording, setIsRecording] = useState<'reason' | 'psychology' | 'confluence' | null>(null);
  const recognitionRef = useRef<any>(null);
  
  const pdfRef = useRef<HTMLDivElement>(null);

  // Handle Pair Input (Uppercase)
  const handlePairChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPair(e.target.value.toUpperCase());
  };

  // Voice Input Logic
  const toggleRecording = (field: 'reason' | 'psychology' | 'confluence') => {
    if (isRecording === field) {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      return;
    }

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert('Voice recognition is not supported in this browser.');
      return;
    }

    const recognition = new SpeechRecognition();
    recognitionRef.current = recognition;
    recognition.lang = 'en-US';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognition.continuous = false;

    recognition.onstart = () => setIsRecording(field);
    recognition.onend = () => {
      setIsRecording(null);
      recognitionRef.current = null;
    };
    recognition.onerror = (event: any) => {
      // Handle no-speech silently to avoid annoying alerts
      if (event.error === 'no-speech') {
        setIsRecording(null);
        recognitionRef.current = null;
        return;
      }

      console.error('Speech recognition error:', event.error);
      setIsRecording(null);
      recognitionRef.current = null;
      if (event.error === 'not-allowed') {
        alert('Microphone access was denied. Please check your browser permissions.');
      }
    };
    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      if (field === 'reason') setReason(prev => (prev ? prev + ' ' : '') + transcript);
      if (field === 'psychology') setPsychology(prev => (prev ? prev + ' ' : '') + transcript);
      if (field === 'confluence') setConfluence(prev => (prev ? prev + ' ' : '') + transcript);
    };

    recognition.start();
  };

  // Handle Paste (Ctrl+V and requested Ctrl+B)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && (e.key === 'v' || e.key === 'b')) {
        // We handle Ctrl+V via the onPaste prop on the div, 
        // but for Ctrl+B we might need a manual trigger or just rely on the same logic.
        // Actually, Ctrl+B is unusual for paste, so we'll just handle it here if needed.
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handlePaste = (e: React.ClipboardEvent) => {
    const items = e.clipboardData.items;
    for (let i = 0; i < items.length; i++) {
      if (items[i].type.indexOf('image') !== -1) {
        const blob = items[i].getAsFile();
        if (blob) {
          const reader = new FileReader();
          reader.onload = (event) => {
            if (event.target?.result) {
              setImages(prev => [...prev, event.target!.result as string]);
            }
          };
          reader.readAsDataURL(blob);
        }
      }
    }
  };

  // Manual Ctrl+B listener for image paste (as requested)
  useEffect(() => {
    const handleGlobalPaste = async (e: KeyboardEvent) => {
      if (e.ctrlKey && e.key === 'b') {
        e.preventDefault();
        try {
          const clipboardItems = await navigator.clipboard.read();
          for (const item of clipboardItems) {
            for (const type of item.types) {
              if (type.startsWith('image/')) {
                const blob = (await item.getType(type)) as Blob;
                const reader = new FileReader();
                reader.onload = (event) => {
                  if (event.target?.result) {
                    setImages(prev => [...prev, event.target!.result as string]);
                  }
                };
                reader.readAsDataURL(blob);
              }
            }
          }
        } catch (err) {
          console.error('Failed to read clipboard:', err);
          alert('Please use Ctrl+V to paste images, or allow clipboard permissions.');
        }
      }
    };
    window.addEventListener('keydown', handleGlobalPaste);
    return () => window.removeEventListener('keydown', handleGlobalPaste);
  }, []);

  // Manual Image Upload
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      Array.from(files).forEach((file: any) => {
        const reader = new FileReader();
        reader.onload = (event) => {
          if (event.target?.result) {
            setImages(prev => [...prev, event.target!.result as string]);
          }
        };
        reader.readAsDataURL(file);
      });
    }
  };

  const removeImage = (index: number) => {
    setImages(prev => prev.filter((_, i) => i !== index));
  };

  // PDF Export Logic
  const exportToPDF = async () => {
    if (!pdfRef.current) return;

    const pdf = new jsPDF('p', 'mm', 'a4');
    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();
    const margin = 10;
    const contentWidth = pageWidth - (margin * 2);
    let yOffset = margin;

    const addSectionToPdf = async (element: HTMLElement) => {
      const canvas = await toCanvas(element, {
        backgroundColor: '#ffffff',
        width: 800,
        style: { transform: 'scale(1)', left: '0', top: '0' }
      });
      
      const imgData = canvas.toDataURL('image/png');
      const imgProps = pdf.getImageProperties(imgData);
      const displayWidth = contentWidth;
      const displayHeight = (imgProps.height * displayWidth) / imgProps.width;

      // If the section fits on the current page
      if (yOffset + displayHeight <= pageHeight - margin) {
        pdf.addImage(imgData, 'PNG', margin, yOffset, displayWidth, displayHeight);
        yOffset += displayHeight + 5;
      } else {
        // If the section is taller than the remaining space, but could fit on a new page
        if (displayHeight <= pageHeight - (margin * 2)) {
          pdf.addPage();
          yOffset = margin;
          pdf.addImage(imgData, 'PNG', margin, yOffset, displayWidth, displayHeight);
          yOffset += displayHeight + 5;
        } else {
          // If the section is taller than a whole page, we need to slice it
          let remainingHeight = displayHeight;
          let currentSourceY = 0;
          
          while (remainingHeight > 0) {
            const spaceLeft = pageHeight - yOffset - margin;
            const sliceHeight = Math.min(remainingHeight, spaceLeft);
            
            // Calculate the source height in the original canvas
            const sourceSliceHeight = (sliceHeight * imgProps.height) / displayHeight;
            
            // Create a temporary canvas for the slice
            const sliceCanvas = document.createElement('canvas');
            sliceCanvas.width = canvas.width;
            sliceCanvas.height = sourceSliceHeight;
            const ctx = sliceCanvas.getContext('2d');
            if (ctx) {
              ctx.drawImage(canvas, 0, currentSourceY, canvas.width, sourceSliceHeight, 0, 0, canvas.width, sourceSliceHeight);
              const sliceData = sliceCanvas.toDataURL('image/png');
              pdf.addImage(sliceData, 'PNG', margin, yOffset, displayWidth, sliceHeight);
            }

            remainingHeight -= sliceHeight;
            currentSourceY += sourceSliceHeight;

            if (remainingHeight > 0) {
              pdf.addPage();
              yOffset = margin;
            } else {
              yOffset += sliceHeight + 5;
            }
          }
        }
      }
    };

    // Get all sections from the hidden template
    const sections = pdfRef.current.querySelectorAll('.pdf-section');
    
    for (let i = 0; i < sections.length; i++) {
      await addSectionToPdf(sections[i] as HTMLElement);
    }

    pdf.save(`Journal-${pair || 'Trade'}-${new Date().toISOString().split('T')[0]}.pdf`);
  };

  const [showResetConfirm, setShowResetConfirm] = useState(false);

  const resetJournal = () => {
    if (!showResetConfirm) {
      setShowResetConfirm(true);
      setTimeout(() => setShowResetConfirm(false), 3000); // Reset after 3s
      return;
    }
    
    setPair('');
    setWinRate('');
    setReason('');
    setPsychology('');
    setConfluence('');
    setImages([]);
    setShowResetConfirm(false);
  };

  return (
    <div className="max-w-4xl mx-auto py-4 px-4" onPaste={handlePaste}>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-black tracking-tight">TRADE <span className="text-emerald-400">JOURNALING</span></h1>
          <p className="text-zinc-500 text-sm">Document your process • Learn from every trade</p>
        </div>
        <div className="flex items-center gap-4">
          <button 
            onClick={resetJournal}
            className={cn(
              "flex items-center gap-2 px-4 py-2 font-black text-xs rounded-lg transition-all border",
              showResetConfirm 
                ? "bg-red-500 text-white border-red-400 animate-pulse" 
                : "bg-white/5 text-zinc-400 border-white/10 hover:bg-white/10"
            )}
          >
            {showResetConfirm ? <X size={16} /> : <RotateCcw size={16} />}
            {showResetConfirm ? 'CONFIRM RESET?' : 'RESET'}
          </button>
          <button 
            onClick={exportToPDF}
            className="flex items-center gap-2 px-4 py-2 bg-emerald-500 text-brand-dark font-black text-xs rounded-lg hover:bg-emerald-400 transition-colors shadow-lg shadow-emerald-500/20"
          >
            <FileDown size={16} />
            EXPORT PDF
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Pair Input */}
        <div className="glass-card p-6">
          <label className="block text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-2">Trading Pair</label>
          <input 
            type="text"
            value={pair}
            onChange={handlePairChange}
            placeholder="e.g. XAUUSD"
            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-lg font-black tracking-tight focus:outline-none focus:border-emerald-500/50 transition-all"
          />
        </div>

        {/* Win Rate */}
        <div className="glass-card p-6">
          <label className="block text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-2">Win Rate (%)</label>
          <input 
            type="text"
            value={winRate}
            onChange={(e) => setWinRate(e.target.value)}
            placeholder="e.g. 75%"
            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-lg font-black tracking-tight focus:outline-none focus:border-emerald-500/50 transition-all"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {/* Reason */}
        <div className="glass-card p-6">
          <div className="flex items-center justify-between mb-2">
            <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">Confluence</label>
            <button 
              onClick={() => toggleRecording('reason')}
              className={cn(
                "p-2 rounded-lg transition-all",
                isRecording === 'reason' ? "bg-red-500 text-white animate-pulse" : "bg-white/5 text-zinc-400 hover:text-white"
              )}
            >
              {isRecording === 'reason' ? <MicOff size={16} /> : <Mic size={16} />}
            </button>
          </div>
          <textarea 
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="What is your confluence for this trade?"
            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm min-h-[100px] focus:outline-none focus:border-emerald-500/50 transition-all resize-none"
          />
        </div>

        {/* Psychology */}
        <div className="glass-card p-6">
          <div className="flex items-center justify-between mb-2">
            <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">Psychology</label>
            <button 
              onClick={() => toggleRecording('psychology')}
              className={cn(
                "p-2 rounded-lg transition-all",
                isRecording === 'psychology' ? "bg-red-500 text-white animate-pulse" : "bg-white/5 text-zinc-400 hover:text-white"
              )}
            >
              {isRecording === 'psychology' ? <MicOff size={16} /> : <Mic size={16} />}
            </button>
          </div>
          <textarea 
            value={psychology}
            onChange={(e) => setPsychology(e.target.value)}
            placeholder="How are you feeling right now?"
            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm min-h-[100px] focus:outline-none focus:border-emerald-500/50 transition-all resize-none"
          />
        </div>

        {/* Confluence */}
        <div className="glass-card p-6">
          <div className="flex items-center justify-between mb-2">
            <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">Confluence</label>
            <button 
              onClick={() => toggleRecording('confluence')}
              className={cn(
                "p-2 rounded-lg transition-all",
                isRecording === 'confluence' ? "bg-red-500 text-white animate-pulse" : "bg-white/5 text-zinc-400 hover:text-white"
              )}
            >
              {isRecording === 'confluence' ? <MicOff size={16} /> : <Mic size={16} />}
            </button>
          </div>
          <textarea 
            value={confluence}
            onChange={(e) => setConfluence(e.target.value)}
            placeholder="Any external factors influencing this decision?"
            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm min-h-[100px] focus:outline-none focus:border-emerald-500/50 transition-all resize-none"
          />
        </div>

        {/* Images */}
        <div className="glass-card p-6">
          <div className="flex items-center justify-between mb-4">
            <label className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">Screenshots</label>
            <label className="flex items-center gap-2 px-3 py-1.5 bg-white/5 text-zinc-400 hover:text-white rounded-lg cursor-pointer transition-all text-xs font-bold">
              <Plus size={14} />
              ADD IMAGE
              <input type="file" multiple accept="image/*" onChange={handleImageUpload} className="hidden" />
            </label>
          </div>
          
          {images.length === 0 ? (
            <div className="border-2 border-dashed border-white/5 rounded-2xl p-12 flex flex-col items-center justify-center text-zinc-600">
              <ImageIcon size={48} className="mb-4 opacity-20" />
              <p className="text-xs font-bold uppercase tracking-widest">Paste (Ctrl+V) or Upload images</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {images.map((img, idx) => (
                <div key={idx} className="relative group aspect-video rounded-xl overflow-hidden border border-white/10">
                  <img src={img} alt={`Trade screenshot ${idx + 1}`} className="w-full h-full object-cover" />
                  <button 
                    onClick={() => removeImage(idx)}
                    className="absolute top-2 right-2 p-1.5 bg-red-500 text-white rounded-lg opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Hidden PDF Template */}
      <div className="fixed -left-[9999px] top-0">
        <div 
          ref={pdfRef}
          className="w-[800px] p-16 font-sans bg-white text-zinc-900 relative"
        >
          {/* PDF Header */}
          <div className="pdf-section flex items-start justify-between mb-12 pt-4 bg-white">
            <div className="flex items-start gap-8">
              {setupStatus && (
                <div className={cn("text-8xl font-black uppercase leading-none", setupStatus.color)}>
                  {setupStatus.label.split(' ')[0]}
                </div>
              )}
              <div className="pt-2">
                <h1 className="text-6xl font-black tracking-tighter uppercase text-zinc-900 leading-none">
                  {pair || 'UNNAMED PAIR'}
                </h1>
                <div className="text-zinc-400 font-bold uppercase tracking-[0.3em] text-[10px] mt-2">
                  TRADING JOURNAL ENTRY
                </div>
              </div>
            </div>
          </div>

          {/* Minimized Stats Row */}
          <div className="pdf-section flex justify-center gap-16 mb-16 border-b border-zinc-100 pb-8 bg-white">
            <div className="text-center">
              <p className="text-zinc-400 text-[10px] font-black uppercase tracking-widest mb-1">Win Rate</p>
              <p className="text-2xl font-black text-blue-600">{winRate || '0.0%'}</p>
            </div>
            <div className="text-center">
              <p className="text-zinc-400 text-[10px] font-black uppercase tracking-widest mb-1">Risk Allocation</p>
              <p className="text-2xl font-black text-emerald-600">{setupStatus?.sub.split('•')[0].trim() || '0.0%'}</p>
            </div>
          </div>

          {/* Content Sections */}
          <div className="space-y-12 mb-12">
            <section className="pdf-section bg-white">
              <h3 className="text-emerald-600 font-black text-xs uppercase tracking-[0.2em] mb-4 border-l-4 border-emerald-500 pl-4">Confluence</h3>
              <p className="leading-relaxed whitespace-pre-wrap text-zinc-700 text-sm">
                {reason || 'No reason provided.'}
              </p>
            </section>
            
            <section className="pdf-section bg-white">
              <h3 className="text-emerald-600 font-black text-xs uppercase tracking-[0.2em] mb-4 border-l-4 border-emerald-500 pl-4">Psychology</h3>
              <p className="leading-relaxed whitespace-pre-wrap text-zinc-700 text-sm">
                {psychology || 'No psychology notes.'}
              </p>
            </section>
            
            <section className="pdf-section bg-white">
              <h3 className="text-emerald-600 font-black text-xs uppercase tracking-[0.2em] mb-4 border-l-4 border-emerald-500 pl-4">Confluence</h3>
              <p className="leading-relaxed whitespace-pre-wrap text-zinc-700 text-sm">
                {confluence || 'No confluence noted.'}
              </p>
            </section>
          </div>

          {/* Images Section */}
          {images.length > 0 && (
            <section className="bg-white">
              <h3 className="pdf-section text-emerald-600 font-black text-xs uppercase tracking-[0.2em] mb-6 border-l-4 border-emerald-500 pl-4 bg-white">Visual Evidence</h3>
              <div className="grid grid-cols-1 gap-8">
                {images.map((img, idx) => (
                  <div key={idx} className="pdf-section rounded-2xl overflow-hidden border border-zinc-100 bg-white">
                    <img src={img} alt="Trade capture" className="w-full" />
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Footer */}
          <div className="pdf-section mt-24 pt-8 border-t border-zinc-100 flex justify-between items-center text-zinc-400 text-[10px] font-black uppercase tracking-widest bg-white">
            <span>Generated on {new Date().toLocaleString()}</span>
            <span>Professional Trading Journal</span>
          </div>
        </div>
      </div>
    </div>
  );
};
