import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Check, ShieldCheck, AlertCircle, Plus, Trash2, Zap, Target, ShieldAlert, ShieldQuestion } from 'lucide-react';
import { ChecklistSection, cn } from '../types';

interface ChecklistProps {
  sections: ChecklistSection[];
  onToggle: (sectionId: string, itemId: string) => void;
  onReset: () => void;
  onAddItem: (sectionId: string, label: string) => void;
  onDeleteItem: (sectionId: string, itemId: string) => void;
}

export const Checklist: React.FC<ChecklistProps> = ({ 
  sections, 
  onToggle, 
  onReset, 
  onAddItem,
  onDeleteItem
}) => {
  const [addingTo, setAddingTo] = useState<string | null>(null);
  const [newItemLabel, setNewItemLabel] = useState('');

  const coreSection = sections.find(s => s.type === 'Core');
  const isCoreFull = coreSection ? coreSection.items.every(i => i.checked) && coreSection.items.length > 0 : false;

  const aPlusSection = sections.find(s => s.type === 'A+');
  
  const getSetupStatus = () => {
    if (!aPlusSection || aPlusSection.items.length === 0) return null;
    
    const allItems = aPlusSection.items;
    const checkedItems = allItems.filter(i => i.checked);
    const percentage = (checkedItems.length / allItems.length) * 100;
    
    // Crucial items required for B Setup and above
    const crucialIds = ['clear-structure', 'htf-alignment', 'bos'];
    const areCrucialChecked = crucialIds.every(id => 
      allItems.find(item => item.id === id)?.checked
    );
    
    if (percentage === 100) {
      return {
        label: 'A+ Setup',
        sub: 'Risk 2%',
        color: 'text-emerald-400',
        bg: 'bg-emerald-500/10',
        border: 'border-emerald-500/20',
        action: 'EXECUTE',
        icon: <Zap className="text-emerald-400" size={20} fill="currentColor" />,
        confidence: 5
      };
    }
    
    if (percentage > 85 && areCrucialChecked) {
      return {
        label: 'A Setup',
        sub: 'Risk 1%',
        color: 'text-blue-400',
        bg: 'bg-blue-500/10',
        border: 'border-blue-500/20',
        action: 'EXECUTE',
        icon: <Target className="text-blue-400" size={20} />,
        confidence: 4
      };
    }
    
    if (areCrucialChecked) {
      return {
        label: 'B Setup',
        sub: 'Risk 0.5% • Optional',
        color: 'text-amber-400',
        bg: 'bg-amber-500/10',
        border: 'border-amber-500/20',
        action: 'OPTIONAL',
        icon: <ShieldQuestion className="text-amber-400" size={20} />,
        confidence: 3
      };
    }
    
    return {
      label: 'C Setup',
      sub: 'Risk 0.0% • Red Flag',
      color: 'text-red-400',
      bg: 'bg-red-500/10',
      border: 'border-red-500/20',
      action: 'AVOID',
      icon: <ShieldAlert className="text-red-400" size={20} />,
      confidence: 1
    };
  };

  const status = getSetupStatus();

  const handleAddItem = (sectionId: string) => {
    if (newItemLabel.trim()) {
      onAddItem(sectionId, newItemLabel.trim());
      setNewItemLabel('');
      setAddingTo(null);
    }
  };

  return (
    <div className="max-w-6xl mx-auto py-4 px-4">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-black tracking-tight">TRADING <span className="text-emerald-400">CHECKLIST</span></h1>
          <p className="text-zinc-500 text-sm">Verify edge • Manage risk • Execute</p>
        </div>
        <button 
          onClick={onReset}
          className="px-4 py-2 text-xs font-black text-zinc-500 hover:text-red-400 transition-colors border border-white/5 rounded-lg hover:border-red-400/20"
        >
          RESET ALL
        </button>
      </div>

      <AnimatePresence>
        {status && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className={cn(
              "mb-8 p-6 rounded-2xl border flex flex-col md:flex-row items-center justify-between gap-4 transition-all duration-500",
              status.bg,
              status.border
            )}
          >
            <div className="flex items-center gap-4">
              <div className={cn(
                "w-12 h-12 rounded-xl flex items-center justify-center shadow-lg",
                status.bg
              )}>
                {status.icon}
              </div>
              <div>
                <h2 className={cn("text-2xl font-black tracking-tighter uppercase", status.color)}>
                  {status.label}
                </h2>
                <p className="text-zinc-400 text-xs font-bold uppercase tracking-widest">
                  {status.sub}
                </p>
              </div>
            </div>
            
            <div className="flex items-center gap-6">
              <div className="text-right hidden md:block">
                <p className="text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-1">Confidence Meter</p>
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <div 
                      key={i} 
                      className={cn(
                        "w-6 h-1.5 rounded-full transition-all duration-500",
                        i <= status.confidence
                          ? (status.label === 'C Setup' ? 'bg-red-500' : 
                             status.label === 'B Setup' ? 'bg-amber-500' : 
                             status.label === 'A Setup' ? 'bg-blue-500' : 
                             'bg-emerald-500')
                          : 'bg-zinc-800'
                      )}
                    />
                  ))}
                </div>
              </div>
              
              <div className={cn(
                "px-6 py-3 rounded-xl font-black text-sm tracking-widest uppercase shadow-xl transition-colors duration-500",
                status.label === 'C Setup' ? 'bg-red-500 text-white' : 
                status.label === 'B Setup' ? 'bg-amber-500 text-brand-dark' : 
                status.label === 'A Setup' ? 'bg-blue-500 text-white' :
                'bg-emerald-500 text-brand-dark'
              )}>
                {status.action}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {!isCoreFull && (
        <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center gap-3">
          <AlertCircle size={18} className="text-red-400" />
          <p className="text-xs font-bold text-red-400 uppercase tracking-wider">
            Complete Core Rules to unlock Setup Checklists
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {sections.map((section, sIdx) => {
          const checkedCount = section.items.filter(i => i.checked).length;
          const totalCount = section.items.length;
          const isFull = checkedCount === totalCount && totalCount > 0;
          const isAPlus = section.type === 'A+';
          const isCore = section.type === 'Core';
          const isDisabled = !isCore && !isCoreFull;

          return (
            <motion.div
              key={section.id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: sIdx * 0.05 }}
              className={cn(
                "glass-card flex flex-col h-full transition-all duration-300",
                isFull ? (isAPlus ? "ring-2 ring-emerald-500/50 bg-emerald-500/[0.02]" : "ring-1 ring-emerald-500/30 bg-emerald-500/[0.01]") : "border-white/5",
                isDisabled && "border-red-500/20 bg-red-500/[0.01] opacity-60 grayscale-[0.5]"
              )}
            >
              <div className="p-4 border-b border-white/5 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className={cn(
                    "w-2 h-2 rounded-full",
                    isFull ? "bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.6)]" : "bg-zinc-700",
                    isDisabled && "bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.4)]"
                  )} />
                  <h3 className={cn(
                    "font-bold text-sm tracking-tight uppercase",
                    isDisabled ? "text-red-400/70" : "text-white"
                  )}>{section.title}</h3>
                </div>
                <div className="flex items-center gap-2">
                  {section.risk && (
                    <span className={cn(
                      "text-[10px] font-black px-2 py-0.5 rounded-md",
                      isDisabled ? "bg-red-500/10 text-red-400/50" : "bg-emerald-400/10 text-emerald-400/80"
                    )}>
                      {section.risk}
                    </span>
                  )}
                  {!isDisabled && (
                    <button 
                      onClick={() => setAddingTo(addingTo === section.id ? null : section.id)}
                      className="p-1 text-zinc-500 hover:text-emerald-400 transition-colors"
                    >
                      <Plus size={14} />
                    </button>
                  )}
                </div>
              </div>

              {isFull && !isDisabled && (
                <motion.div 
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={cn(
                    "px-4 py-1.5 flex items-center justify-center gap-2 border-b border-white/5",
                    isAPlus ? "bg-emerald-500 text-brand-dark" : "bg-emerald-500/10 text-emerald-400"
                  )}
                >
                  <Zap size={12} fill="currentColor" />
                  <span className="text-[9px] font-black tracking-[0.2em] uppercase">
                    {isAPlus ? "Ready • Exceptional" : `${section.type} Setup Valid`}
                  </span>
                </motion.div>
              )}

              <div className="flex-1 p-1 overflow-y-auto max-h-[300px] no-scrollbar">
                <AnimatePresence>
                  {addingTo === section.id && !isDisabled && (
                    <motion.div 
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="p-2"
                    >
                      <div className="flex gap-2">
                        <input 
                          autoFocus
                          type="text"
                          value={newItemLabel}
                          onChange={(e) => setNewItemLabel(e.target.value)}
                          onKeyDown={(e) => e.key === 'Enter' && handleAddItem(section.id)}
                          placeholder="New rule..."
                          className="flex-1 bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-emerald-500/50"
                        />
                        <button 
                          onClick={() => handleAddItem(section.id)}
                          className="px-3 py-2 bg-emerald-500 text-brand-dark rounded-lg text-xs font-bold"
                        >
                          ADD
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="space-y-0.5">
                  {section.items.map((item) => (
                    <div
                      key={item.id}
                      className={cn(
                        "group flex items-center gap-3 p-3 rounded-lg transition-colors",
                        !isDisabled && "hover:bg-white/[0.03]"
                      )}
                    >
                      <button
                        disabled={isDisabled}
                        onClick={() => onToggle(section.id, item.id)}
                        className={cn(
                          "flex-1 flex items-center gap-3 text-left",
                          isDisabled && "cursor-not-allowed"
                        )}
                      >
                        <div className={cn(
                          "w-4 h-4 rounded border flex items-center justify-center transition-all",
                          item.checked 
                            ? "bg-emerald-500 border-emerald-500" 
                            : isDisabled ? "border-red-500/20" : "border-zinc-700"
                        )}>
                          {item.checked && <Check size={10} className="text-brand-dark stroke-[4]" />}
                        </div>
                        <span className={cn(
                          "text-xs font-medium transition-colors",
                          item.checked ? "text-white" : isDisabled ? "text-red-900/40" : "text-zinc-500"
                        )}>
                          {item.label}
                        </span>
                      </button>
                      {!isDisabled && (
                        <button 
                          onClick={() => onDeleteItem(section.id, item.id)}
                          className="opacity-0 group-hover:opacity-100 p-1 text-zinc-700 hover:text-red-400 transition-all"
                        >
                          <Trash2 size={12} />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-3 border-t border-white/5 bg-white/[0.01] flex items-center justify-between">
                <div className="flex-1 h-1 bg-zinc-800 rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${(checkedCount / totalCount) * 100}%` }}
                    className={cn(
                      "h-full transition-all duration-500",
                      isDisabled ? "bg-red-500/30" : "bg-emerald-500"
                    )}
                  />
                </div>
                <span className={cn(
                  "ml-3 text-[10px] font-black",
                  isDisabled ? "text-red-900/50" : "text-zinc-600"
                )}>
                  {checkedCount}/{totalCount}
                </span>
              </div>
            </motion.div>
          );
        })}
      </div>

      <div className="mt-8 p-4 rounded-2xl bg-white/[0.02] border border-white/5 flex items-center gap-4">
        <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center">
          <AlertCircle size={20} className="text-emerald-400" />
        </div>
        <div>
          <h4 className="font-bold text-xs uppercase tracking-widest text-emerald-400">Pro Tip</h4>
          <p className="text-zinc-500 text-[11px]">If it's not an A+ setup, you're just gambling. Wait for alignment.</p>
        </div>
      </div>
    </div>
  );
};
