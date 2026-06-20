import React from 'react';
import { useDrag } from 'react-dnd';
import { TrendingUp, Activity, BarChart3, Zap } from 'lucide-react';
import { useBacktestStore } from '../store/useBacktestStore';
import { INDICATORS, CATEGORY_LABELS, CATEGORY_COLORS } from '../constants/indicators';
import { Indicator } from '../types';

const IndicatorCard: React.FC<{ indicator: Indicator }> = ({ indicator }) => {
  const [{ isDragging }, drag] = useDrag(() => ({
    type: 'INDICATOR',
    item: { indicator },
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
  }), [indicator]);

  const colorClass = CATEGORY_COLORS[indicator.category];

  return (
    <div
      ref={drag}
      className={`p-3 rounded-lg border cursor-grab active:cursor-grabbing transition-all duration-200 
        ${colorClass} hover:scale-[1.02] hover:shadow-lg
        ${isDragging ? 'opacity-50 scale-95' : 'opacity-100'}`}
    >
      <div className="font-medium text-sm">{indicator.name}</div>
      <div className="text-xs opacity-70 mt-1 leading-relaxed">
        {indicator.description}
      </div>
    </div>
  );
};

export const IndicatorLibrary: React.FC = () => {
  const { activeCategory, setActiveCategory } = useBacktestStore();

  const categories = [
    { id: 'all', label: '全部', icon: Zap },
    { id: 'trend', label: '趋势', icon: TrendingUp },
    { id: 'oscillator', label: '震荡', icon: Activity },
    { id: 'volume', label: '成交量', icon: BarChart3 },
  ];

  const filteredIndicators = activeCategory === 'all'
    ? INDICATORS
    : INDICATORS.filter((i) => i.category === activeCategory);

  return (
    <div className="bg-slate-800/50 rounded-xl p-5 border border-slate-700/50 backdrop-blur-sm h-full flex flex-col">
      <h3 className="text-sm font-semibold text-slate-200 flex items-center gap-2 mb-4">
        <TrendingUp size={18} className="text-purple-400" />
        指标库
      </h3>

      <div className="flex flex-wrap gap-2 mb-4">
        {categories.map((cat) => {
          const Icon = cat.icon;
          return (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-all duration-200
                ${activeCategory === cat.id
                  ? 'bg-purple-500/30 text-purple-300 border border-purple-500/50'
                  : 'bg-slate-700/50 text-slate-400 hover:bg-slate-700 hover:text-slate-300 border border-transparent'
                }`}
            >
              <Icon size={14} />
              {cat.label}
            </button>
          );
        })}
      </div>

      <div className="flex-1 overflow-y-auto space-y-2 pr-1 scrollbar-thin scrollbar-thumb-slate-600">
        {Object.entries(CATEGORY_LABELS).map(([category, label]) => {
          const categoryIndicators = filteredIndicators.filter((i) => i.category === category);
          if (categoryIndicators.length === 0) return null;

          return (
            <div key={category}>
              {activeCategory === 'all' && (
                <div className="text-xs text-slate-500 px-1 py-2">{label}</div>
              )}
              <div className="space-y-2">
                {categoryIndicators.map((indicator) => (
                  <IndicatorCard key={indicator.id} indicator={indicator} />
                ))}
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-4 pt-4 border-t border-slate-700/50 text-xs text-slate-500">
        <p>拖拽指标到右侧买入/卖出区域</p>
      </div>
    </div>
  );
};
