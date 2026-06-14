import React, { useState } from 'react';
import { AlertTriangle, Clock, Search, Stethoscope, Activity, FileText } from 'lucide-react';
import Markdown from 'react-markdown';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

type Mode = 'critica' | 'programada';

export default function App() {
  const [mode, setMode] = useState<Mode>('critica');
  const [query, setQuery] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    setIsSubmitting(true);
    setResult(null);
    setError(null);

    try {
      const response = await fetch('/api/consult', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query, mode }),
      });

      if (!response.ok) {
        throw new Error('Erro ao consultar o Co-piloto.');
      }

      const data = await response.json();
      setResult(data.result);
    } catch (err: any) {
      setError(err.message || 'Houve um erro.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col md:flex-row text-slate-200">
      {/* Sidebar Navigation */}
      <div className="w-full md:w-64 bg-slate-900 border-r border-slate-800 flex flex-col items-center py-6 px-4 shrink-0">
        <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center mb-4 shadow-lg shadow-blue-900/50">
          <Stethoscope className="w-8 h-8 text-white" />
        </div>
        <h1 className="text-xl font-display font-bold text-center mb-8 bg-gradient-to-br from-blue-300 to-emerald-300 bg-clip-text text-transparent">
          SACYL Co-piloto
        </h1>

        <div className="w-full space-y-2 flex-grow">
          <button
            type="button"
            onClick={() => setMode('critica')}
            className={cn(
              "w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-200",
              mode === 'critica'
                ? "bg-red-500/10 text-red-400 border border-red-500/20 shadow-inner"
                : "hover:bg-slate-800 text-slate-400 hover:text-slate-200 border border-transparent"
            )}
          >
            <AlertTriangle className="w-5 h-5 shrink-0" />
            <span className="font-medium text-sm text-left">Consulta Crítica<br/><span className="font-normal text-xs opacity-80">Guardia</span></span>
          </button>
          
          <button
            type="button"
            onClick={() => setMode('programada')}
            className={cn(
              "w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-200",
              mode === 'programada'
                ? "bg-blue-500/10 text-blue-400 border border-blue-500/20 shadow-inner"
                : "hover:bg-slate-800 text-slate-400 hover:text-slate-200 border border-transparent"
            )}
          >
            <Clock className="w-5 h-5 shrink-0" />
            <span className="font-medium text-sm text-left">Consulta Programada<br/><span className="font-normal text-xs opacity-80">Cronicidad</span></span>
          </button>
        </div>
        
        <div className="mt-8 text-xs text-slate-600 text-center space-y-1">
          <p>Motor de indexação local</p>
          <p>SQLite FTS5-simulated</p>
          <p>Zero-Latência Offline-First</p>
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-1 flex flex-col max-h-screen overflow-hidden">
        <header className="px-8 py-5 border-b border-slate-800 flex items-center justify-between bg-slate-900/50 shrink-0">
          <h2 className="text-xl font-display font-semibold flex items-center gap-2">
            {mode === 'critica' ? (
              <><Activity className="text-red-500 w-5 h-5"/> Urgência / Emergência</>
            ) : (
              <><FileText className="text-blue-500 w-5 h-5"/> Manejo de Crônicos</>
            )}
          </h2>
          <span className="bg-emerald-500/20 text-emerald-400 text-xs px-2.5 py-1 rounded-full font-mono border border-emerald-500/30">ONLINE</span>
        </header>

        <div className="flex-1 overflow-y-auto p-4 md:p-8 custom-scrollbar">
          <div className="max-w-4xl mx-auto w-full space-y-8">
            
            {/* Input Section */}
            <form onSubmit={handleSubmit} className="space-y-4">
              <label htmlFor="query" className="block text-sm font-medium text-slate-400">
                Motivo de Consulta / Suspeita Diagnóstica / Síntomas
              </label>
              <div className="relative group">
                <textarea
                  id="query"
                  placeholder={mode === 'critica' ? "Ex: Dor torácica opressiva, 50 anos..." : "Ex: Idoso pluripatológico, HAS, DM, insônia..."}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  disabled={isSubmitting}
                  className="w-full h-32 bg-slate-900 border border-slate-700 rounded-xl p-4 text-slate-100 placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 resize-none transition-shadow"
                />
                <button
                  type="submit"
                  disabled={isSubmitting || !query.trim()}
                  className="absolute bottom-4 right-4 bg-blue-600 hover:bg-blue-500 text-white rounded-lg px-4 py-2 text-sm font-medium flex items-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-md"
                >
                  {isSubmitting ? (
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <>
                      <span>Analisar</span>
                      <Search className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>
            </form>

            {/* Error Message */}
            {error && (
              <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-4 rounded-xl flex items-start space-x-3">
                <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
                <p className="text-sm">{error}</p>
              </div>
            )}

            {/* Results Section */}
            {result && (
              <div className="bg-slate-900 rounded-xl border border-slate-800 overflow-hidden shadow-2xl">
                <div className="bg-slate-800/50 px-6 py-3 border-b border-slate-800 flex items-center justify-between">
                  <h3 className="font-medium text-slate-300">Resposta Estruturada</h3>
                  <span className="text-xs text-slate-500 font-mono">MD-PROTOCOL-9</span>
                </div>
                <div className="p-6 md:p-8 markdown-body">
                  <Markdown>{result}</Markdown>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
