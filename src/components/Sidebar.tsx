import React from 'react';
import { CheckSquare, Calendar, Download, Upload, ShieldCheck, BookOpen, Settings as SettingsIcon } from 'lucide-react';
import { cn } from '../types';

interface SidebarProps {
  activeTab: 'checklist' | 'calendar' | 'journal' | 'settings';
  setActiveTab: (tab: 'checklist' | 'calendar' | 'journal' | 'settings') => void;
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  onExport: () => void;
  onImport: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ 
  activeTab, 
  setActiveTab, 
  isOpen, 
  setIsOpen,
  onExport,
  onImport
}) => {
  const navItems = [
    { id: 'checklist', label: 'Checklist', icon: CheckSquare },
    { id: 'journal', label: 'Journaling', icon: BookOpen },
    { id: 'calendar', label: 'Performance', icon: Calendar },
    { id: 'settings', label: 'Settings', icon: SettingsIcon },
  ];

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/60 z-40 lg:hidden backdrop-blur-sm"
          onClick={() => setIsOpen(false)}
        />
      )}

      <aside className={cn(
        "fixed top-0 left-0 h-full w-64 bg-brand-surface border-r border-brand-border z-50 transition-transform duration-300 lg:translate-x-0",
        isOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="p-6 flex flex-col h-full">
          <div className="flex items-center gap-3 mb-12">
            <div className="w-10 h-10 bg-gradient-to-br from-emerald-400 to-cyan-500 rounded-xl flex items-center justify-center rotate-3 shadow-lg shadow-emerald-500/10">
              <span className="text-brand-dark font-bold text-lg">PT</span>
            </div>
            <h2 className="font-black text-xl tracking-tight">PROP<span className="text-emerald-400">TRADER</span></h2>
          </div>

          <nav className="flex-1 space-y-2">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id as any);
                  setIsOpen(false);
                }}
                className={cn(
                  "w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group",
                  activeTab === item.id 
                    ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" 
                    : "text-zinc-400 hover:text-white hover:bg-white/5"
                )}
              >
                <item.icon size={20} className={cn(
                  "transition-transform group-hover:scale-110",
                  activeTab === item.id ? "text-emerald-400" : "text-zinc-500"
                )} />
                <span className="font-medium">{item.label}</span>
              </button>
            ))}
          </nav>

          <div className="pt-6 border-t border-brand-border space-y-4">
            <div className="space-y-2">
              <button 
                onClick={onExport}
                className="w-full flex items-center gap-3 px-4 py-2 text-xs font-bold text-zinc-400 hover:text-white hover:bg-white/5 rounded-lg transition-all"
              >
                <Download size={14} />
                BACKUP DATA
              </button>
              <label className="w-full flex items-center gap-3 px-4 py-2 text-xs font-bold text-zinc-400 hover:text-white hover:bg-white/5 rounded-lg transition-all cursor-pointer">
                <Upload size={14} />
                RESTORE DATA
                <input type="file" accept=".json" onChange={onImport} className="hidden" />
              </label>
            </div>

            <div className="p-4 bg-emerald-500/5 rounded-2xl border border-emerald-500/10">
              <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-black mb-2 flex items-center gap-2">
                <ShieldCheck size={12} className="text-emerald-500" />
                Auto-Save Active
              </p>
              <p className="text-[11px] font-medium text-emerald-400/80 leading-tight">
                All data is stored locally on your device.
              </p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};
