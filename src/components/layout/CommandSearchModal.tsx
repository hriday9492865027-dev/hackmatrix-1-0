'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Search, X, Users, BookOpen, Layers, DoorOpen, ArrowRight } from 'lucide-react';
import { useAppStore } from '@/lib/store/useAppStore';
import { SearchResultItem } from '@/lib/types';

interface CommandSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function CommandSearchModal({ isOpen, onClose }: CommandSearchModalProps) {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const { globalSearch } = useAppStore();
  const [results, setResults] = useState<SearchResultItem[]>([]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        isOpen ? onClose() : null;
      }
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (query.trim()) {
      setResults(globalSearch(query));
    } else {
      setResults([]);
    }
  }, [query, globalSearch]);

  if (!isOpen) return null;

  const handleSelect = (item: SearchResultItem) => {
    onClose();
    router.push(item.url);
  };

  const typeIcons = {
    Faculty: Users,
    Subject: BookOpen,
    Section: Layers,
    Room: DoorOpen,
    Timetable: BookOpen,
    Absence: BookOpen,
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-start justify-center pt-24 px-4 animate-in fade-in duration-200">
      <div className="w-full max-w-xl glass-panel rounded-2xl border border-slate-700/80 shadow-2xl overflow-hidden flex flex-col">
        {/* Input header */}
        <div className="p-4 border-b border-slate-800 flex items-center gap-3">
          <Search className="w-5 h-5 text-indigo-400 shrink-0" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search faculty, subjects, sections, classrooms..."
            className="w-full bg-transparent text-slate-100 text-sm focus:outline-none placeholder:text-slate-500 font-medium"
          />
          <button
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-slate-200"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Results list */}
        <div className="max-h-96 overflow-y-auto p-2 space-y-1">
          {query.trim() && results.length === 0 && (
            <div className="p-8 text-center text-slate-500 text-sm">
              No matching entity found for "{query}".
            </div>
          )}

          {!query.trim() && (
            <div className="p-6 text-center text-xs text-slate-500 space-y-2">
              <p>Type to search across AcadOptima database:</p>
              <div className="flex justify-center gap-2 font-mono">
                <span className="px-2 py-1 bg-slate-900 rounded border border-slate-800">"Dr. Kumar"</span>
                <span className="px-2 py-1 bg-slate-900 rounded border border-slate-800">"DBMS"</span>
                <span className="px-2 py-1 bg-slate-900 rounded border border-slate-800">"CSE-3E"</span>
              </div>
            </div>
          )}

          {results.map((item) => {
            const Icon = typeIcons[item.type] || BookOpen;
            return (
              <button
                key={item.id}
                onClick={() => handleSelect(item)}
                className="w-full text-left p-3 rounded-xl hover:bg-slate-800/80 transition-colors flex items-center justify-between group border border-transparent hover:border-indigo-500/20"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                    <Icon className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-slate-200 group-hover:text-indigo-300">
                      {item.title}
                    </div>
                    <div className="text-[11px] text-slate-400">{item.subtitle}</div>
                  </div>
                </div>

                <ArrowRight className="w-4 h-4 text-slate-600 group-hover:text-indigo-400 transition-transform group-hover:translate-x-1" />
              </button>
            );
          })}
        </div>

        {/* Footer */}
        <div className="p-2.5 bg-slate-900/60 border-t border-slate-800 text-[11px] text-slate-500 flex items-center justify-between px-4 font-mono">
          <span>Navigate with Arrow keys</span>
          <span>Press ESC to exit</span>
        </div>
      </div>
    </div>
  );
}
