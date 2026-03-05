import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Menu } from 'lucide-react';
import { IntroAnimation } from './components/IntroAnimation';
import { Sidebar } from './components/Sidebar';
import { Checklist } from './components/Checklist';
import { JournalCalendar } from './components/JournalCalendar';
import { JournalEntry } from './components/JournalEntry';
import { Settings } from './components/Settings';
import { INITIAL_CHECKLIST } from './constants';
import { ChecklistSection, TradeEntry } from './types';

export default function App() {
  const [showIntro, setShowIntro] = useState(true);
  const [activeTab, setActiveTab] = useState<'checklist' | 'calendar' | 'journal' | 'settings'>('checklist');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  
  // State for Checklist
  const [checklist, setChecklist] = useState<ChecklistSection[]>(() => {
    const saved = localStorage.getItem('prop_trader_checklist');
    if (!saved) return INITIAL_CHECKLIST;
    try {
      const parsed = JSON.parse(saved) as ChecklistSection[];
      // Filter out removed sections (A, B, C)
      return parsed.filter(section => section.type === 'Core' || section.type === 'A+');
    } catch (e) {
      return INITIAL_CHECKLIST;
    }
  });

  // Calculate Setup Status for Journaling
  const getSetupStatus = () => {
    const aPlusSection = checklist.find(s => s.type === 'A+');
    if (!aPlusSection || aPlusSection.items.length === 0) return null;
    
    const allItems = aPlusSection.items;
    const checkedItems = allItems.filter(i => i.checked);
    const percentage = (checkedItems.length / allItems.length) * 100;
    
    const crucialIds = ['clear-structure', 'htf-alignment', 'bos'];
    const areCrucialChecked = crucialIds.every(id => 
      allItems.find(item => item.id === id)?.checked
    );
    
    if (percentage === 100) {
      return { label: 'A+ Setup', sub: 'Risk 2%', color: 'text-emerald-400' };
    }
    if (percentage > 85 && areCrucialChecked) {
      return { label: 'A Setup', sub: 'Risk 1%', color: 'text-blue-400' };
    }
    if (areCrucialChecked) {
      return { label: 'B Setup', sub: 'Risk 0.5% • Optional', color: 'text-amber-400' };
    }
    return { label: 'C Setup', sub: 'Risk 0.0% • Red Flag', color: 'text-red-400' };
  };

  const setupStatus = getSetupStatus();

  // Backup functionality
  const exportData = () => {
    const data = {
      checklist,
      trades,
      exportedAt: new Date().toISOString()
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `PropTrader-Backup-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const importData = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = JSON.parse(event.target?.result as string);
        if (data.checklist && data.trades) {
          if (confirm('Importing data will overwrite your current journal and checklist. Proceed?')) {
            setChecklist(data.checklist);
            setTrades(data.trades);
          }
        }
      } catch (err) {
        alert('Invalid backup file.');
      }
    };
    reader.readAsText(file);
  };

  // State for Trades
  const [trades, setTrades] = useState<TradeEntry[]>(() => {
    const saved = localStorage.getItem('prop_trader_trades');
    return saved ? JSON.parse(saved) : [];
  });

  // Persistence
  useEffect(() => {
    localStorage.setItem('prop_trader_checklist', JSON.stringify(checklist));
  }, [checklist]);

  useEffect(() => {
    localStorage.setItem('prop_trader_trades', JSON.stringify(trades));
  }, [trades]);

  const toggleChecklistItem = (sectionId: string, itemId: string) => {
    setChecklist(prev => prev.map(section => {
      if (section.id === sectionId) {
        return {
          ...section,
          items: section.items.map(item => 
            item.id === itemId ? { ...item, checked: !item.checked } : item
          )
        };
      }
      return section;
    }));
  };

  const addChecklistItem = (sectionId: string, label: string) => {
    setChecklist(prev => prev.map(section => {
      if (section.id === sectionId) {
        return {
          ...section,
          items: [...section.items, { id: Math.random().toString(36).substr(2, 9), label, checked: false }]
        };
      }
      return section;
    }));
  };

  const deleteChecklistItem = (sectionId: string, itemId: string) => {
    setChecklist(prev => prev.map(section => {
      if (section.id === sectionId) {
        return {
          ...section,
          items: section.items.filter(item => item.id !== itemId)
        };
      }
      return section;
    }));
  };

  const resetChecklist = () => {
    setChecklist(INITIAL_CHECKLIST.map(s => ({
      ...s,
      items: s.items.map(i => ({ ...i, checked: false }))
    })));
  };

  const addTrade = (trade: TradeEntry) => {
    setTrades(prev => [...prev, trade]);
  };

  const deleteTrade = (id: string) => {
    setTrades(prev => prev.filter(t => t.id !== id));
  };

  const resetTrades = () => {
    setTrades([]);
  };

  return (
    <div className="min-h-screen bg-brand-dark text-white selection:bg-emerald-500/30">
      <AnimatePresence>
        {showIntro && (
          <IntroAnimation onComplete={() => setShowIntro(false)} />
        )}
      </AnimatePresence>

      {!showIntro && (
        <div className="flex min-h-screen">
          <Sidebar 
            activeTab={activeTab} 
            setActiveTab={setActiveTab} 
            isOpen={isSidebarOpen}
            setIsOpen={setIsSidebarOpen}
            onExport={exportData}
            onImport={importData}
          />

          <main className="flex-1 lg:ml-64 min-h-screen relative">
            {/* Header for Mobile */}
            <header className="lg:hidden flex items-center justify-between p-4 sticky top-0 bg-brand-dark/80 backdrop-blur-md z-30 border-b border-brand-border">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-gradient-to-br from-emerald-400 to-cyan-500 rounded-lg flex items-center justify-center rotate-3">
                  <span className="text-brand-dark font-bold text-sm">PT</span>
                </div>
                <span className="font-black tracking-tight">PROP<span className="text-emerald-400">TRADER</span></span>
              </div>
              <button 
                onClick={() => setIsSidebarOpen(true)}
                className="p-2 text-zinc-400 hover:text-white"
              >
                <Menu size={24} />
              </button>
            </header>

            <div className="p-4 md:p-8">
              <AnimatePresence mode="wait">
                {activeTab === 'checklist' ? (
                  <motion.div
                    key="checklist"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.3 }}
                  >
                    <Checklist 
                      sections={checklist} 
                      onToggle={toggleChecklistItem} 
                      onReset={resetChecklist}
                      onAddItem={addChecklistItem}
                      onDeleteItem={deleteChecklistItem}
                    />
                  </motion.div>
                ) : activeTab === 'calendar' ? (
                  <motion.div
                    key="calendar"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.3 }}
                  >
                    <JournalCalendar 
                      trades={trades} 
                      onAddTrade={addTrade} 
                      onDeleteTrade={deleteTrade}
                      onResetTrades={resetTrades}
                    />
                  </motion.div>
                ) : activeTab === 'journal' ? (
                  <motion.div
                    key="journal"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.3 }}
                  >
                    <JournalEntry setupStatus={setupStatus} />
                  </motion.div>
                ) : (
                  <motion.div
                    key="settings"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.3 }}
                  >
                    <Settings />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </main>
        </div>
      )}
    </div>
  );
}
