import React, { useMemo } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import { LineChart, Trophy, TrendingUp, TrendingDown, Target, DollarSign, Percent, Calendar, Activity, Download, Loader2 } from 'lucide-react';
import { useBacktestStore } from '../store/useBacktestStore';
import { Metrics, Trade } from '../types';
import { downloadReport } from '../services/api';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

interface MetricCardProps {
  label: string;
  value: string | number;
  icon: React.ElementType;
  trend?: 'up' | 'down' | 'neutral';
  suffix?: string;
}

const MetricCard: React.FC<MetricCardProps> = ({ label, value, icon: Icon, trend = 'neutral', suffix = '' }) => {
  const trendColors = {
    up: 'text-emerald-400',
    down: 'text-rose-400',
    neutral: 'text-slate-300',
  };

  return (
    <div className="bg-slate-800/50 rounded-lg p-3 border border-slate-700/50">
      <div className="flex items-center gap-2 text-slate-500 text-xs mb-1">
        <Icon size={14} />
        {label}
      </div>
      <div className={`text-lg font-semibold ${trendColors[trend]} font-mono`}>
        {value}{suffix}
      </div>
    </div>
  );
};

const TradeRow: React.FC<{ trade: Trade; index: number }> = ({ trade, index }) => {
  const isBuy = trade.type === 'buy';
  return (
    <tr className="border-b border-slate-700/30 hover:bg-slate-700/20">
      <td className="py-2 px-3 text-xs text-slate-400">{index + 1}</td>
      <td className="py-2 px-3 text-xs text-slate-300">{trade.date}</td>
      <td className="py-2 px-3">
        <span className={`px-2 py-0.5 rounded text-xs font-medium ${
          isBuy ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'
        }`}>
          {isBuy ? '买入' : '卖出'}
        </span>
      </td>
      <td className="py-2 px-3 text-xs text-slate-300 font-mono">{trade.price.toFixed(2)}</td>
      <td className="py-2 px-3 text-xs text-slate-300 font-mono">{trade.shares}</td>
      <td className="py-2 px-3 text-xs text-slate-300 font-mono">{trade.value.toFixed(0)}</td>
      {!isBuy && (
        <>
          <td className={`py-2 px-3 text-xs font-mono font-medium ${
            (trade.profit_pct || 0) >= 0 ? 'text-emerald-400' : 'text-rose-400'
          }`}>
            {(trade.profit_pct || 0) >= 0 ? '+' : ''}{(trade.profit_pct || 0).toFixed(2)}%
          </td>
          <td className="py-2 px-3 text-xs text-slate-400">{trade.hold_days}天</td>
        </>
      )}
    </tr>
  );
};

export const ResultPanel: React.FC = () => {
  const { 
    result, 
    isRunning, 
    error,
    csvFile,
    isGeneratingReport,
    setIsGeneratingReport,
    setError,
    getStrategy,
  } = useBacktestStore();

  const handleDownloadReport = async () => {
    if (!result || !csvFile) return;
    
    setIsGeneratingReport(true);
    try {
      const strategy = getStrategy();
      await downloadReport(csvFile, strategy);
    } catch (err) {
        setError(err instanceof Error ? err.message : '报告生成失败');
    } finally {
      setIsGeneratingReport(false);
    }
  };

  const chartData = useMemo(() => {
    if (!result) return null;

    return {
      labels: result.dates,
      datasets: [
        {
          label: '策略净值',
          data: result.portfolio_values,
          borderColor: '#10B981',
          backgroundColor: 'rgba(16, 185, 129, 0.1)',
          fill: true,
          tension: 0.4,
          pointRadius: 0,
          pointHoverRadius: 4,
          borderWidth: 2,
        },
        {
          label: '基准收益',
          data: result.benchmark_values,
          borderColor: '#6366F1',
          backgroundColor: 'rgba(99, 102, 241, 0.1)',
          fill: false,
          tension: 0.4,
          pointRadius: 0,
          pointHoverRadius: 4,
          borderWidth: 2,
          borderDash: [5, 5],
        },
      ],
    };
  }, [result]);

  const chartOptions = useMemo(() => ({
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      mode: 'index' as const,
      intersect: false,
    },
    plugins: {
      legend: {
        position: 'top' as const,
        labels: {
          color: '#94A3B8',
          usePointStyle: true,
          padding: 15,
          font: { size: 11 },
        },
      },
      tooltip: {
        backgroundColor: 'rgba(15, 23, 42, 0.95)',
        titleColor: '#F1F5F9',
        bodyColor: '#CBD5E1',
        borderColor: '#334155',
        borderWidth: 1,
        padding: 10,
        callbacks: {
          label: function(context: any) {
            const value = context.parsed.y;
            return `${context.dataset.label}: ¥${value.toFixed(2)}`;
          },
        },
      },
    },
    scales: {
      x: {
        grid: { color: 'rgba(71, 85, 105, 0.3)' },
        ticks: { color: '#64748B', maxTicksLimit: 8 },
      },
      y: {
        grid: { color: 'rgba(71, 85, 105, 0.3)' },
        ticks: {
          color: '#64748B',
          callback: function(value: any) {
            return '¥' + (value / 10000) + '万';
          },
        },
      },
    },
  }), []);

  if (isRunning) {
    return (
      <div className="bg-slate-800/50 rounded-xl p-5 border border-slate-700/50 backdrop-blur-sm h-full flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-2 border-blue-500 border-t-transparent mx-auto mb-4"></div>
          <p className="text-slate-400 text-sm">正在执行回测...</p>
          <p className="text-slate-500 text-xs mt-1">正在计算技术指标和交易信号</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-slate-800/50 rounded-xl p-5 border border-rose-500/30 backdrop-blur-sm h-full flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 rounded-full bg-rose-500/20 flex items-center justify-center mx-auto mb-4">
            <TrendingDown size={24} className="text-rose-400" />
          </div>
          <p className="text-rose-400 text-sm font-medium">回测失败</p>
          <p className="text-slate-500 text-xs mt-1">{error}</p>
        </div>
      </div>
    );
  }

  if (!result) {
    return (
      <div className="bg-slate-800/50 rounded-xl p-5 border border-slate-700/50 backdrop-blur-sm h-full flex items-center justify-center">
        <div className="text-center">
          <LineChart size={48} className="text-slate-600 mx-auto mb-4" />
          <p className="text-slate-500 text-sm">暂无回测结果</p>
          <p className="text-slate-600 text-xs mt-1">配置策略后点击运行回测</p>
        </div>
      </div>
    );
  }

  const metrics: Metrics = result.metrics;
  const sellTrades = result.trades.filter((t) => t.type === 'sell');

  return (
    <div className="bg-slate-800/50 rounded-xl p-5 border border-slate-700/50 backdrop-blur-sm h-full flex flex-col overflow-hidden">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
          <Trophy size={18} className="text-amber-400" />
          回测结果
        </h3>
        <button
          onClick={handleDownloadReport}
          disabled={isGeneratingReport || !result}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-purple-500 to-blue-500 text-white rounded-lg text-xs font-medium hover:from-purple-600 hover:to-blue-600 transition-all shadow-lg shadow-purple-500/20 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isGeneratingReport ? (
            <Loader2 size={14} className="animate-spin" />
          ) : (
            <Download size={14} />
          )}
          {isGeneratingReport ? '生成中...' : '导出PDF报告'}
        </button>
      </div>

      <div className="flex-1 overflow-y-auto space-y-4 pr-1">
        <div className="h-64 bg-slate-900/50 rounded-lg p-3">
          {chartData && <Line data={chartData} options={chartOptions} />}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <MetricCard
            label="总收益率"
            value={`${metrics.total_return >= 0 ? '+' : ''}${metrics.total_return}`}
            icon={Percent}
            trend={metrics.total_return >= 0 ? 'up' : 'down'}
            suffix="%"
          />
          <MetricCard
            label="年化收益率"
            value={`${metrics.annual_return >= 0 ? '+' : ''}${metrics.annual_return}`}
            icon={TrendingUp}
            trend={metrics.annual_return >= 0 ? 'up' : 'down'}
            suffix="%"
          />
          <MetricCard
            label="基准收益率"
            value={`${metrics.benchmark_return >= 0 ? '+' : ''}${metrics.benchmark_return}`}
            icon={Activity}
            trend={metrics.benchmark_return >= 0 ? 'up' : 'down'}
            suffix="%"
          />
          <MetricCard
            label="超额收益"
            value={`${metrics.excess_return >= 0 ? '+' : ''}${metrics.excess_return}`}
            icon={Target}
            trend={metrics.excess_return >= 0 ? 'up' : 'down'}
            suffix="%"
          />
          <MetricCard
            label="夏普比率"
            value={metrics.sharpe_ratio}
            icon={Trophy}
            trend={metrics.sharpe_ratio > 1 ? 'up' : 'neutral'}
          />
          <MetricCard
            label="最大回撤"
            value={metrics.max_drawdown}
            icon={TrendingDown}
            trend="down"
            suffix="%"
          />
          <MetricCard
            label="胜率"
            value={metrics.win_rate}
            icon={Target}
            trend={metrics.win_rate > 50 ? 'up' : 'neutral'}
            suffix="%"
          />
          <MetricCard
            label="总交易次数"
            value={metrics.total_trades}
            icon={Calendar}
          />
          <MetricCard
            label="平均盈利"
            value={`+${metrics.avg_win}`}
            icon={TrendingUp}
            trend="up"
            suffix="%"
          />
          <MetricCard
            label="平均亏损"
            value={metrics.avg_loss}
            icon={TrendingDown}
            trend="down"
            suffix="%"
          />
          <MetricCard
            label="盈亏比"
            value={metrics.profit_factor}
            icon={DollarSign}
            trend={metrics.profit_factor > 1 ? 'up' : 'neutral'}
          />
          <MetricCard
            label="平均持仓"
            value={metrics.avg_hold_days}
            icon={Calendar}
            suffix="天"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="bg-slate-800/50 rounded-lg p-3 border border-slate-700/50">
            <div className="flex items-center gap-2 text-slate-500 text-xs mb-1">
              <Trophy size={14} />
              最大连盈
            </div>
            <div className="text-lg font-semibold text-emerald-400 font-mono">
              {metrics.max_consecutive_wins}次
            </div>
          </div>
          <div className="bg-slate-800/50 rounded-lg p-3 border border-slate-700/50">
            <div className="flex items-center gap-2 text-slate-500 text-xs mb-1">
              <TrendingDown size={14} />
              最大连亏
            </div>
            <div className="text-lg font-semibold text-rose-400 font-mono">
              {metrics.max_consecutive_losses}次
            </div>
          </div>
        </div>

        <div className="bg-slate-900/50 rounded-lg p-3 border border-amber-500/20">
          <h4 className="text-xs font-medium text-amber-400 mb-2 flex items-center gap-2">
            <Calendar size={14} />
            交易日统计
          </h4>
          <div className="grid grid-cols-3 gap-2">
            <div className="text-center">
              <div className="text-xs text-slate-500">总天数</div>
              <div className="text-sm font-semibold text-slate-300 font-mono">{metrics.total_days || '-'}</div>
            </div>
            <div className="text-center">
              <div className="text-xs text-slate-500">停牌天数</div>
              <div className="text-sm font-semibold text-amber-400 font-mono">{metrics.suspended_days || 0}</div>
            </div>
            <div className="text-center">
              <div className="text-xs text-slate-500">有效交易日</div>
              <div className="text-sm font-semibold text-emerald-400 font-mono">{metrics.valid_trading_days || '-'}</div>
            </div>
          </div>
          {metrics.suspended_days && metrics.suspended_days > 0 && (
            <div className="mt-2 text-xs text-amber-400/80 bg-amber-500/10 rounded px-2 py-1">
              检测到 {metrics.suspended_days} 个停牌日，已自动跳过信号计算
            </div>
          )}
        </div>

        <div className="bg-slate-900/50 rounded-lg p-3 border border-slate-700/30">
          <div className="flex items-center justify-between mb-2">
            <h4 className="text-xs font-medium text-slate-400">交易记录</h4>
            <span className="text-xs text-slate-500">共 {result.trades.length} 笔</span>
          </div>
          <div className="overflow-x-auto max-h-48 overflow-y-auto">
            <table className="w-full text-left">
              <thead className="text-xs text-slate-500 sticky top-0 bg-slate-900/95">
                <tr>
                  <th className="py-2 px-3 font-medium">#</th>
                  <th className="py-2 px-3 font-medium">日期</th>
                  <th className="py-2 px-3 font-medium">方向</th>
                  <th className="py-2 px-3 font-medium">价格</th>
                  <th className="py-2 px-3 font-medium">股数</th>
                  <th className="py-2 px-3 font-medium">金额</th>
                  {sellTrades.length > 0 && (
                    <>
                      <th className="py-2 px-3 font-medium">盈亏</th>
                      <th className="py-2 px-3 font-medium">持仓</th>
                    </>
                  )}
                </tr>
              </thead>
              <tbody>
                {result.trades.slice(-20).reverse().map((trade, index) => (
                  <TradeRow key={index} trade={trade} index={result.trades.length - 1 - index} />
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
