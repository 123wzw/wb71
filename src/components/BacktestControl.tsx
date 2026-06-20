import React, { useCallback } from 'react';
import { Play, AlertCircle } from 'lucide-react';
import { useBacktestStore } from '../store/useBacktestStore';
import { runBacktest } from '../services/api';

export const BacktestControl: React.FC = () => {
  const {
    csvFile,
    buyConditions,
    sellConditions,
    isRunning,
    getStrategy,
    setIsRunning,
    setResult,
    setError,
  } = useBacktestStore();

  const canRun = csvFile && buyConditions.length > 0 && sellConditions.length > 0 && !isRunning;

  const handleRunBacktest = useCallback(async () => {
    if (!canRun) return;

    setIsRunning(true);
    setError(null);
    setResult(null);

    try {
      const strategy = getStrategy();
      const result = await runBacktest(csvFile!, strategy);
      setResult(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : '回测失败');
    } finally {
      setIsRunning(false);
    }
  }, [canRun, csvFile, getStrategy, setIsRunning, setResult, setError]);

  return (
    <div className="bg-slate-800/50 rounded-xl p-5 border border-slate-700/50 backdrop-blur-sm">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          {!canRun && (
          <div className="flex items-center gap-2 text-amber-400 text-xs">
            <AlertCircle size={16} />
            <span>
              {!csvFile && '请上传数据文件'}
              {csvFile && buyConditions.length === 0 && '请添加买入条件'}
              {csvFile && buyConditions.length > 0 && sellConditions.length === 0 && '请添加卖出条件'}
            </span>
          </div>
        )}
        {canRun && (
          <div className="text-emerald-400 text-xs flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            准备就绪
          </div>
        )}
        </div>

        <button
          onClick={handleRunBacktest}
          disabled={!canRun}
          className={`px-6 py-2.5 rounded-lg text-sm font-medium flex items-center gap-2 transition-all duration-300
            ${canRun
              ? 'bg-gradient-to-r from-blue-500 to-purple-500 text-white hover:from-blue-600 hover:to-purple-600 hover:shadow-lg hover:shadow-blue-500/25 active:scale-[0.98]'
              : 'bg-slate-700 text-slate-500 cursor-not-allowed'
            }`}
        >
          <Play size={16} />
          运行回测
        </button>
      </div>
    </div>
  );
};
