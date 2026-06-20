import React from 'react';
import { X, GripVertical } from 'lucide-react';
import { useBacktestStore } from '../store/useBacktestStore';
import { INDICATORS } from '../constants/indicators';
import { Condition } from '../types';

interface ConditionCardProps {
  type: 'buy' | 'sell';
  condition: Condition;
  index: number;
  showOperator: boolean;
}

export const ConditionCard: React.FC<ConditionCardProps> = ({
  type,
  condition,
  index,
  showOperator,
}) => {
  const { removeCondition, updateCondition } = useBacktestStore();
  
  const indicator = INDICATORS.find((i) => i.id === condition.indicator);
  
  if (!indicator) return null;

  const handleRemove = () => {
    removeCondition(type, condition.id);
  };

  const handleOperatorChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    updateCondition(type, condition.id, { operator: e.target.value });
  };

  const handleValueChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    updateCondition(type, condition.id, { value: parseFloat(e.target.value) || 0 });
  };

  const handlePeriodChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    updateCondition(type, condition.id, { period: parseInt(e.target.value) || 20 });
  };

  const isPatternType = indicator.valueLabel === '';

  return (
    <div className="group bg-slate-700/50 rounded-lg p-3 border border-slate-600/50 hover:border-slate-500/50 transition-all duration-200 animate-[slideIn_0.3s_ease-out]">
      <div className="flex items-start gap-2">
        {showOperator && index > 0 && (
          <div className="text-xs text-slate-500 font-medium mt-2">AND</div>
        )}
        {!showOperator && index > 0 && (
          <div className="text-xs text-slate-500 font-medium mt-2">OR</div>
        )}
        
        <div className="flex-1">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <GripVertical size={14} className="text-slate-600" />
              <span className="text-sm font-medium text-slate-200">{indicator.name}</span>
            </div>
            <button
              onClick={handleRemove}
              className="p-1 hover:bg-slate-600 rounded transition-colors opacity-0 group-hover:opacity-100"
            >
              <X size={14} className="text-slate-400" />
            </button>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <select
              value={condition.operator}
              onChange={handleOperatorChange}
              className="bg-slate-800 text-slate-300 text-xs rounded px-2 py-1.5 border border-slate-600 focus:outline-none focus:border-blue-500"
            >
              {indicator.operators.map((op) => (
                <option key={op.id} value={op.id}>
                  {op.symbol} {op.label}
                </option>
              ))}
            </select>

            {!isPatternType && (
              <div className="flex items-center gap-2">
                {indicator.valueLabel && (
                  <span className="text-xs text-slate-500">{indicator.valueLabel}</span>
                )}
                <input
                  type="number"
                  value={condition.value}
                  onChange={handleValueChange}
                  min={indicator.valueMin}
                  max={indicator.valueMax}
                  step={indicator.valueStep || 1}
                  className="w-24 bg-slate-800 text-slate-300 text-xs rounded px-2 py-1.5 border border-slate-600 focus:outline-none focus:border-blue-500"
                />
              </div>
            )}

            {indicator.hasPeriod && (
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-500">周期</span>
                <input
                  type="number"
                  value={condition.period || indicator.defaultPeriod || 20}
                  onChange={handlePeriodChange}
                  min={5}
                  max={120}
                  step={1}
                  className="w-16 bg-slate-800 text-slate-300 text-xs rounded px-2 py-1.5 border border-slate-600 focus:outline-none focus:border-blue-500"
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
