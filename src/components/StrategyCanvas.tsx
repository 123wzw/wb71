import React, { useCallback } from 'react';
import { useDrop } from 'react-dnd';
import { TrendingUp, TrendingDown, Settings, RotateCcw, Wand2 } from 'lucide-react';
import { useBacktestStore } from '../store/useBacktestStore';
import { ConditionCard } from './ConditionCard';
import { DragItem } from '../types';

interface DropZoneProps {
  type: 'buy' | 'sell';
}

const DropZone: React.FC<DropZoneProps> = ({ type }) => {
  const {
    buyConditions,
    sellConditions,
    buyLogic,
    sellLogic,
    addCondition,
    setBuyLogic,
    setSellLogic,
    loadDefaultStrategy,
  } = useBacktestStore();

  const conditions = type === 'buy' ? buyConditions : sellConditions;
  const logic = type === 'buy' ? buyLogic : sellLogic;
  const setLogic = type === 'buy' ? setBuyLogic : setSellLogic;

  const [{ isOver, canDrop }, drop] = useDrop(
    () => ({
      accept: 'INDICATOR',
      drop: (item: DragItem) => {
        addCondition(type, item.indicator);
      },
      collect: (monitor) => ({
        isOver: monitor.isOver(),
        canDrop: monitor.canDrop(),
      }),
    }),
    [type, addCondition]
  );

  const isBuy = type === 'buy';
  const Icon = isBuy ? TrendingUp : TrendingDown;
  const title = isBuy ? '买入条件' : '卖出条件';
  const accentColor = isBuy ? 'emerald' : 'rose';

  return (
    <div className="flex-1 flex flex-col min-h-0">
      <div className="flex items-center justify-between mb-3">
        <h4 className={`text-sm font-semibold flex items-center gap-2 text-${accentColor}-400`}>
          <Icon size={16} />
          {title}
        </h4>
        
        <div className="flex items-center gap-2">
          <select
            value={logic}
            onChange={(e) => setLogic(e.target.value as 'all' | 'any')}
            className="bg-slate-700/50 text-slate-300 text-xs rounded px-2 py-1 border border-slate-600/50 focus:outline-none focus:border-blue-500"
          >
            <option value="all">全部满足 (AND)</option>
            <option value="any">任一满足 (OR)</option>
          </select>
        </div>
      </div>

      <div
        ref={drop}
        className={`flex-1 rounded-lg border-2 border-dashed p-4 transition-all duration-200 min-h-[200px] overflow-y-auto
          ${isOver
            ? `border-${accentColor}-500 bg-${accentColor}-500/10`
            : canDrop
              ? 'border-slate-600 bg-slate-700/30'
              : 'border-slate-700/50 bg-slate-800/30'
          }`}
      >
        {conditions.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-slate-500">
            <Icon size={32} className="mb-2 opacity-50" />
            <p className="text-sm">拖拽指标到此处</p>
            <p className="text-xs mt-1">添加{title}</p>
          </div>
        ) : (
          <div className="space-y-3">
            {conditions.map((condition, index) => (
              <ConditionCard
                key={condition.id}
                type={type}
                condition={condition}
                index={index}
                showOperator={logic === 'all'}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export const StrategyCanvas: React.FC = () => {
  const { initialCash, commission, setInitialCash, setCommission, loadDefaultStrategy, resetAll } = useBacktestStore();

  const handleReset = useCallback(() => {
    if (confirm('确定要重置所有设置吗？')) {
      resetAll();
    }
  }, [resetAll]);

  return (
    <div className="bg-slate-800/50 rounded-xl p-5 border border-slate-700/50 backdrop-blur-sm flex flex-col h-full">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
          <Settings size={18} className="text-amber-400" />
          策略构建
        </h3>
        <div className="flex items-center gap-2">
          <button
            onClick={loadDefaultStrategy}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs bg-purple-500/20 text-purple-300 rounded-lg hover:bg-purple-500/30 transition-colors"
          >
            <Wand2 size={14} />
            加载示例策略
          </button>
          <button
            onClick={handleReset}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs bg-slate-700/50 text-slate-400 rounded-lg hover:bg-slate-700 transition-colors"
          >
            <RotateCcw size={14} />
            重置
          </button>
        </div>
      </div>

      <div className="flex gap-4 flex-1 min-h-0 mb-4">
        <DropZone type="buy" />
        <DropZone type="sell" />
      </div>

      <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-700/50">
        <div>
          <label className="text-xs text-slate-400 mb-1.5 block">初始资金</label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 text-sm">¥</span>
            <input
              type="number"
              value={initialCash}
              onChange={(e) => setInitialCash(parseFloat(e.target.value) || 100000)}
              min={10000}
              step={10000}
              className="w-full bg-slate-700/50 text-slate-200 text-sm rounded-lg pl-8 pr-3 py-2 border border-slate-600/50 focus:outline-none focus:border-blue-500"
            />
          </div>
        </div>
        <div>
          <label className="text-xs text-slate-400 mb-1.5 block">手续费率 (%)</label>
          <input
            type="number"
            value={commission * 100}
            onChange={(e) => setCommission((parseFloat(e.target.value) || 0) / 100)}
            min={0}
            max={1}
            step={0.01}
            className="w-full bg-slate-700/50 text-slate-200 text-sm rounded-lg px-3 py-2 border border-slate-600/50 focus:outline-none focus:border-blue-500"
          />
        </div>
      </div>
    </div>
  );
};
