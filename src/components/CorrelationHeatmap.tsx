import React, { useMemo } from 'react';
import { Loader2, AlertTriangle, Info, TrendingUp } from 'lucide-react';
import { useBacktestStore } from '../store/useBacktestStore';
import { getCorrelationMatrix } from '../services/api';
import { CorrelationCell, RedundantPair } from '../types';

const getColorForValue = (value: number): string => {
  if (value >= 0.9) return 'bg-emerald-600';
  if (value >= 0.7) return 'bg-emerald-500';
  if (value >= 0.5) return 'bg-emerald-400';
  if (value >= 0.3) return 'bg-emerald-300/70';
  if (value >= 0.1) return 'bg-emerald-200/50';
  if (value > -0.1) return 'bg-slate-200/30';
  if (value > -0.3) return 'bg-rose-200/50';
  if (value > -0.5) return 'bg-rose-300/70';
  if (value > -0.7) return 'bg-rose-400';
  if (value > -0.9) return 'bg-rose-500';
  return 'bg-rose-600';
};

const getTextColorForValue = (value: number): string => {
  if (Math.abs(value) >= 0.7) return 'text-white';
  return 'text-slate-800';
};

const RedundantPairRow: React.FC<{ pair: RedundantPair; index: number }> = ({ pair, index }) => {
  const levelColor = pair.level === '极高' ? 'text-rose-400 bg-rose-500/20' : 'text-amber-400 bg-amber-500/20';
  
  return (
    <div className="flex items-center justify-between py-2 px-3 bg-slate-800/50 rounded-lg border border-slate-700/50">
      <div className="flex items-center gap-3">
        <span className="text-xs text-slate-500 w-6">{index + 1}</span>
        <span className="text-xs font-medium text-slate-200">{pair.indicator1}</span>
        <span className="text-slate-500 text-xs">↔</span>
        <span className="text-xs font-medium text-slate-200">{pair.indicator2}</span>
      </div>
      <div className="flex items-center gap-3">
        <span className="font-mono text-xs text-slate-300">
          {pair.correlation >= 0 ? '+' : ''}{pair.correlation.toFixed(4)}
        </span>
        <span className={`px-2 py-0.5 rounded text-xs font-medium ${levelColor}`}>
          {pair.level}
        </span>
      </div>
    </div>
  );
};

export const CorrelationHeatmap: React.FC = () => {
  const {
    csvFile,
    correlationResult,
    isCalculatingCorrelation,
    setCorrelationResult,
    setIsCalculatingCorrelation,
    setError,
  } = useBacktestStore();

  const handleCalculate = async () => {
    if (!csvFile) return;
    
    setIsCalculatingCorrelation(true);
    setError(null);
    setCorrelationResult(null);
    
    try {
      const result = await getCorrelationMatrix(csvFile);
      setCorrelationResult(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : '相关性计算失败');
    } finally {
      setIsCalculatingCorrelation(false);
    }
  };

  const matrixData = useMemo(() => {
    if (!correlationResult) return null;
    
    const size = correlationResult.size;
    const grid: (CorrelationCell | null)[][] = Array.from({ length: size }, () => 
      Array(size).fill(null)
    );
    
    for (const cell of correlationResult.matrix) {
      grid[cell.y][cell.x] = cell;
    }
    
    return grid;
  }, [correlationResult]);

  if (!csvFile) {
    return (
      <div className="h-full flex items-center justify-center bg-slate-800/50 rounded-xl border border-slate-700/50">
        <div className="text-center">
          <TrendingUp size={48} className="text-slate-600 mx-auto mb-4" />
          <p className="text-slate-500 text-sm">请先上传数据文件</p>
        </div>
      </div>
    );
  }

  if (isCalculatingCorrelation) {
    return (
      <div className="h-full flex items-center justify-center bg-slate-800/50 rounded-xl border border-slate-700/50">
        <div className="text-center">
          <Loader2 size={40} className="text-blue-500 mx-auto mb-4 animate-spin" />
          <p className="text-slate-400 text-sm">正在计算因子相关性...</p>
        </div>
      </div>
    );
  }

  if (!correlationResult) {
    return (
      <div className="h-full flex flex-col items-center justify-center bg-slate-800/50 rounded-xl border border-slate-700/50 gap-4">
        <div className="text-center">
          <Info size={40} className="text-slate-600 mx-auto mb-3" />
          <p className="text-slate-400 text-sm mb-1">因子相关性分析</p>
          <p className="text-slate-500 text-xs mb-4">分析技术指标之间的相关性，识别冗余因子</p>
        </div>
        <button
          onClick={handleCalculate}
          className="px-6 py-2.5 bg-gradient-to-r from-purple-500 to-blue-500 text-white rounded-lg text-sm font-medium hover:from-purple-600 hover:to-blue-600 transition-all shadow-lg shadow-purple-500/20"
        >
          计算相关性矩阵
        </button>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col bg-slate-800/50 rounded-xl border border-slate-700/50 overflow-hidden">
      <div className="flex items-center justify-between p-4 border-b border-slate-700/50">
        <div>
          <h3 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
            <TrendingUp size={16} className="text-purple-400" />
            因子相关性矩阵
          </h3>
          <p className="text-xs text-slate-500 mt-1">
            基于 {correlationResult.total_data_points} 个有效数据点计算
            {correlationResult.suspended_days > 0 && (
              <span className="text-amber-400 ml-2">
                (已排除 {correlationResult.suspended_days} 个停牌日)
              </span>
            )}
          </p>
        </div>
        <button
          onClick={handleCalculate}
          className="px-3 py-1.5 text-xs bg-slate-700/50 text-slate-400 rounded-lg hover:bg-slate-700 hover:text-slate-300 transition-colors"
        >
          重新计算
        </button>
      </div>

      <div className="flex-1 overflow-auto p-4 space-y-4">
        {matrixData && (
          <div className="bg-slate-900/50 rounded-lg p-3 overflow-auto">
            <div className="inline-block min-w-full">
              <table className="border-separate border-spacing-0.5">
                <thead>
                  <tr>
                    <th className="w-16"></th>
                    {correlationResult.labels.map((label, idx) => (
                      <th
                        key={idx}
                        className="text-xs text-slate-400 font-normal px-1 py-1 whitespace-nowrap"
                        style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)', height: 80 }}
                      >
                        {label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {matrixData.map((row, yIdx) => (
                    <tr key={yIdx}>
                      <td className="text-xs text-slate-400 px-2 py-1 whitespace-nowrap text-right">
                        {correlationResult.labels[yIdx]}
                      </td>
                      {row.map((cell, xIdx) => (
                        <td
                          key={xIdx}
                          className={`w-8 h-8 text-center text-[10px] font-mono rounded transition-all ${cell ? getColorForValue(cell.value) : 'bg-slate-800'} ${cell ? getTextColorForValue(cell.value) : 'text-slate-600'}`}
                          title={cell ? `${cell.x_label} vs ${cell.y_label}: ${cell.value.toFixed(4)}` : ''}
                        >
                          {cell && (xIdx === yIdx ? '1' : Math.abs(cell.value) >= 0.5 ? cell.value.toFixed(1) : '')}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            
            <div className="flex items-center justify-center gap-1 mt-4 text-[10px] text-slate-500">
              <span>-1.0</span>
              <div className="flex">
                {[-1, -0.8, -0.6, -0.4, -0.2, 0, 0.2, 0.4, 0.6, 0.8, 1].map((v, i) => (
                  <div key={i} className={`w-5 h-3 ${getColorForValue(v)}`} />
                ))}
              </div>
              <span>+1.0</span>
              <span className="ml-4">高负相关</span>
              <span className="ml-auto">高正相关</span>
            </div>
          </div>
        )}

        {correlationResult.redundant_pairs.length > 0 ? (
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs text-amber-400">
              <AlertTriangle size={14} />
              <span className="font-medium">
                检测到 {correlationResult.redundant_pairs.length} 组高冗余因子 (|相关系数| ≥ 0.9)
              </span>
            </div>
            <p className="text-xs text-slate-500">
              建议在策略中避免同时使用高度相关的指标，防止过拟合
            </p>
            <div className="space-y-2 max-h-60 overflow-y-auto pr-1 scrollbar-thin">
              {correlationResult.redundant_pairs.map((pair, idx) => (
                <RedundantPairRow key={idx} pair={pair} index={idx} />
              ))}
            </div>
          </div>
        ) : (
          <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-lg p-4 text-center">
            <p className="text-sm text-emerald-400">✓ 未检测到高冗余因子对</p>
            <p className="text-xs text-slate-500 mt-1">指标间相关性合理，因子多样性良好</p>
          </div>
        )}
      </div>
    </div>
  );
};
