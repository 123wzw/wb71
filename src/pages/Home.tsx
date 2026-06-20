import React from 'react';
import { DndProvider } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import { FileUpload } from '../components/FileUpload';
import { IndicatorLibrary } from '../components/IndicatorLibrary';
import { StrategyCanvas } from '../components/StrategyCanvas';
import { ResultPanel } from '../components/ResultPanel';
import { BacktestControl } from '../components/BacktestControl';
import { CorrelationHeatmap } from '../components/CorrelationHeatmap';
import { useBacktestStore } from '../store/useBacktestStore';
import { BarChart3, Trophy, TrendingUp } from 'lucide-react';

const Home: React.FC = () => {
  const { activeTab, setActiveTab } = useBacktestStore();

  return (
    <DndProvider backend={HTML5Backend}>
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-slate-100">
        <div className="fixed inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-blue-900/20 via-transparent to-transparent pointer-events-none" />
        
        <header className="relative z-10 border-b border-slate-800/50 backdrop-blur-xl bg-slate-900/50">
          <div className="max-w-[1800px] mx-auto px-6 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shadow-lg shadow-blue-500/25">
                  <BarChart3 size={22} className="text-white" />
                </div>
                <div>
                  <h1 className="text-lg font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                    量化回测平台
                  </h1>
                  <p className="text-xs text-slate-500">Quantitative Backtesting Platform</p>
                </div>
              </div>
              <div className="flex items-center gap-4 text-xs text-slate-500">
                <span className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  系统运行中
                </span>
              </div>
            </div>
          </div>
        </header>

        <main className="relative z-10 max-w-[1800px] mx-auto px-6 py-6">
          <div className="grid grid-cols-12 gap-6 h-[calc(100vh-140px)]">
            <div className="col-span-3 flex flex-col gap-6 min-h-0">
              <FileUpload />
              <div className="flex-1 min-h-0">
                <IndicatorLibrary />
              </div>
            </div>

            <div className="col-span-5 flex flex-col gap-6 min-h-0">
              <div className="flex-1 min-h-0">
                <StrategyCanvas />
              </div>
              <BacktestControl />
            </div>

            <div className="col-span-4 min-h-0 flex flex-col">
              <div className="flex items-center gap-1 mb-3 bg-slate-800/50 rounded-lg p-1 border border-slate-700/50">
                <button
                  onClick={() => setActiveTab('result')}
                  className={`flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-md text-xs font-medium transition-all ${
                    activeTab === 'result'
                      ? 'bg-gradient-to-r from-blue-500/20 to-purple-500/20 text-white border border-blue-500/30'
                      : 'text-slate-500 hover:text-slate-300 hover:bg-slate-700/30'
                  }`}
                >
                  <Trophy size={14} />
                  回测结果
                </button>
                <button
                  onClick={() => setActiveTab('correlation')}
                  className={`flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-md text-xs font-medium transition-all ${
                    activeTab === 'correlation'
                      ? 'bg-gradient-to-r from-purple-500/20 to-pink-500/20 text-white border border-purple-500/30'
                      : 'text-slate-500 hover:text-slate-300 hover:bg-slate-700/30'
                  }`}
                >
                  <TrendingUp size={14} />
                  因子相关性
                </button>
              </div>
              <div className="flex-1 min-h-0">
                {activeTab === 'result' ? <ResultPanel /> : <CorrelationHeatmap />}
              </div>
            </div>
          </div>
        </main>

        <style>{`
          @keyframes slideIn {
            from {
              opacity: 0;
              transform: translateY(-10px);
            }
            to {
              opacity: 1;
              transform: translateY(0);
            }
          }
          
          .scrollbar-thin::-webkit-scrollbar {
            width: 6px;
          }
          
          .scrollbar-thin::-webkit-scrollbar-track {
            background: transparent;
          }
          
          .scrollbar-thin::-webkit-scrollbar-thumb {
            background: #475569;
            border-radius: 3px;
          }
          
          .scrollbar-thin::-webkit-scrollbar-thumb:hover {
            background: #64748B;
          }
        `}</style>
      </div>
    </DndProvider>
  );
};

export default Home;
