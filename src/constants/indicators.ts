import { Indicator, Operator } from '../types';

export const OPERATORS: Operator[] = [
  { id: 'gt', label: '大于', symbol: '>' },
  { id: 'lt', label: '小于', symbol: '<' },
  { id: 'gte', label: '大于等于', symbol: '≥' },
  { id: 'lte', label: '小于等于', symbol: '≤' },
  { id: 'cross_above', label: '上穿', symbol: '↑' },
  { id: 'cross_below', label: '下穿', symbol: '↓' },
];

export const COMPARE_OPERATORS: Operator[] = [
  { id: 'gt', label: '大于', symbol: '>' },
  { id: 'lt', label: '小于', symbol: '<' },
  { id: 'gte', label: '大于等于', symbol: '≥' },
  { id: 'lte', label: '小于等于', symbol: '≤' },
];

export const INDICATORS: Indicator[] = [
  {
    id: 'rsi6',
    name: 'RSI(6)',
    category: 'oscillator',
    description: '6日相对强弱指标，反映市场超买超卖状态',
    defaultOperator: 'lt',
    defaultValue: 30,
    operators: OPERATORS,
    valueLabel: '阈值',
    valueMin: 0,
    valueMax: 100,
    valueStep: 1,
  },
  {
    id: 'rsi12',
    name: 'RSI(12)',
    category: 'oscillator',
    description: '12日相对强弱指标',
    defaultOperator: 'lt',
    defaultValue: 30,
    operators: OPERATORS,
    valueLabel: '阈值',
    valueMin: 0,
    valueMax: 100,
    valueStep: 1,
  },
  {
    id: 'rsi14',
    name: 'RSI(14)',
    category: 'oscillator',
    description: '14日相对强弱指标，标准参数',
    defaultOperator: 'lt',
    defaultValue: 30,
    operators: OPERATORS,
    valueLabel: '阈值',
    valueMin: 0,
    valueMax: 100,
    valueStep: 1,
  },
  {
    id: 'rsi24',
    name: 'RSI(24)',
    category: 'oscillator',
    description: '24日相对强弱指标，偏中长期',
    defaultOperator: 'lt',
    defaultValue: 30,
    operators: OPERATORS,
    valueLabel: '阈值',
    valueMin: 0,
    valueMax: 100,
    valueStep: 1,
  },
  {
    id: 'macd_dif',
    name: 'MACD-DIF',
    category: 'trend',
    description: 'MACD差离值，12日EMA与26日EMA的差',
    defaultOperator: 'gt',
    defaultValue: 0,
    operators: OPERATORS,
    valueLabel: '阈值',
    valueStep: 0.01,
  },
  {
    id: 'macd_dea',
    name: 'MACD-DEA',
    category: 'trend',
    description: 'MACD讯号线，DIF的9日EMA',
    defaultOperator: 'gt',
    defaultValue: 0,
    operators: OPERATORS,
    valueLabel: '阈值',
    valueStep: 0.01,
  },
  {
    id: 'macd_hist',
    name: 'MACD柱状',
    category: 'trend',
    description: 'MACD柱状图，(DIF-DEA)*2',
    defaultOperator: 'gt',
    defaultValue: 0,
    operators: OPERATORS,
    valueLabel: '阈值',
    valueStep: 0.01,
  },
  {
    id: 'macd_golden_cross',
    name: 'MACD金叉',
    category: 'pattern',
    description: 'DIF上穿DEA，看涨信号',
    defaultOperator: 'eq',
    defaultValue: 1,
    operators: [{ id: 'eq', label: '触发', symbol: '=' }],
    valueLabel: '',
  },
  {
    id: 'macd_death_cross',
    name: 'MACD死叉',
    category: 'pattern',
    description: 'DIF下穿DEA，看跌信号',
    defaultOperator: 'eq',
    defaultValue: 1,
    operators: [{ id: 'eq', label: '触发', symbol: '=' }],
    valueLabel: '',
  },
  {
    id: 'kdj_k',
    name: 'KDJ-K',
    category: 'oscillator',
    description: 'KDJ指标的K值，快线',
    defaultOperator: 'lt',
    defaultValue: 20,
    operators: OPERATORS,
    valueLabel: '阈值',
    valueMin: 0,
    valueMax: 100,
    valueStep: 1,
  },
  {
    id: 'kdj_d',
    name: 'KDJ-D',
    category: 'oscillator',
    description: 'KDJ指标的D值，慢线',
    defaultOperator: 'lt',
    defaultValue: 20,
    operators: OPERATORS,
    valueLabel: '阈值',
    valueMin: 0,
    valueMax: 100,
    valueStep: 1,
  },
  {
    id: 'kdj_j',
    name: 'KDJ-J',
    category: 'oscillator',
    description: 'KDJ指标的J值，敏感线',
    defaultOperator: 'lt',
    defaultValue: 0,
    operators: OPERATORS,
    valueLabel: '阈值',
    valueMin: -20,
    valueMax: 120,
    valueStep: 1,
  },
  {
    id: 'sma5',
    name: 'SMA(5)',
    category: 'trend',
    description: '5日简单移动平均线',
    defaultOperator: 'gt',
    defaultValue: 0,
    operators: COMPARE_OPERATORS,
    valueLabel: '价格',
    valueStep: 0.01,
  },
  {
    id: 'sma10',
    name: 'SMA(10)',
    category: 'trend',
    description: '10日简单移动平均线',
    defaultOperator: 'gt',
    defaultValue: 0,
    operators: COMPARE_OPERATORS,
    valueLabel: '价格',
    valueStep: 0.01,
  },
  {
    id: 'sma20',
    name: 'SMA(20)',
    category: 'trend',
    description: '20日简单移动平均线',
    defaultOperator: 'gt',
    defaultValue: 0,
    operators: COMPARE_OPERATORS,
    valueLabel: '价格',
    valueStep: 0.01,
  },
  {
    id: 'sma60',
    name: 'SMA(60)',
    category: 'trend',
    description: '60日简单移动平均线，生命线',
    defaultOperator: 'gt',
    defaultValue: 0,
    operators: COMPARE_OPERATORS,
    valueLabel: '价格',
    valueStep: 0.01,
  },
  {
    id: 'ema5',
    name: 'EMA(5)',
    category: 'trend',
    description: '5日指数移动平均线',
    defaultOperator: 'gt',
    defaultValue: 0,
    operators: COMPARE_OPERATORS,
    valueLabel: '价格',
    valueStep: 0.01,
  },
  {
    id: 'ema10',
    name: 'EMA(10)',
    category: 'trend',
    description: '10日指数移动平均线',
    defaultOperator: 'gt',
    defaultValue: 0,
    operators: COMPARE_OPERATORS,
    valueLabel: '价格',
    valueStep: 0.01,
  },
  {
    id: 'ema20',
    name: 'EMA(20)',
    category: 'trend',
    description: '20日指数移动平均线',
    defaultOperator: 'gt',
    defaultValue: 0,
    operators: COMPARE_OPERATORS,
    valueLabel: '价格',
    valueStep: 0.01,
  },
  {
    id: 'boll_upper',
    name: '布林带上轨',
    category: 'trend',
    description: '布林带upper = 中轨 + 2*标准差',
    defaultOperator: 'lt',
    defaultValue: 0,
    operators: COMPARE_OPERATORS,
    valueLabel: '价格',
    valueStep: 0.01,
  },
  {
    id: 'boll_mid',
    name: '布林带中轨',
    category: 'trend',
    description: '布林带middle = 20日SMA',
    defaultOperator: 'gt',
    defaultValue: 0,
    operators: COMPARE_OPERATORS,
    valueLabel: '价格',
    valueStep: 0.01,
  },
  {
    id: 'boll_lower',
    name: '布林带下轨',
    category: 'trend',
    description: '布林带lower = 中轨 - 2*标准差',
    defaultOperator: 'gt',
    defaultValue: 0,
    operators: COMPARE_OPERATORS,
    valueLabel: '价格',
    valueStep: 0.01,
  },
  {
    id: 'price_above_sma',
    name: '价格上穿均线',
    category: 'pattern',
    description: '收盘价从下向上穿越均线',
    defaultOperator: 'eq',
    defaultValue: 1,
    operators: [{ id: 'eq', label: '触发', symbol: '=' }],
    hasPeriod: true,
    defaultPeriod: 20,
    valueLabel: '',
  },
  {
    id: 'price_below_sma',
    name: '价格下穿均线',
    category: 'pattern',
    description: '收盘价从上向下跌破均线',
    defaultOperator: 'eq',
    defaultValue: 1,
    operators: [{ id: 'eq', label: '触发', symbol: '=' }],
    hasPeriod: true,
    defaultPeriod: 20,
    valueLabel: '',
  },
  {
    id: 'close',
    name: '收盘价',
    category: 'trend',
    description: '当日收盘价',
    defaultOperator: 'gt',
    defaultValue: 0,
    operators: COMPARE_OPERATORS,
    valueLabel: '价格',
    valueStep: 0.01,
  },
  {
    id: 'volume',
    name: '成交量',
    category: 'volume',
    description: '当日成交量',
    defaultOperator: 'gt',
    defaultValue: 0,
    operators: COMPARE_OPERATORS,
    valueLabel: '成交量',
    valueStep: 1,
  },
];

export const CATEGORY_LABELS: Record<string, string> = {
  trend: '趋势指标',
  oscillator: '震荡指标',
  volume: '成交量',
  pattern: '形态信号',
};

export const CATEGORY_COLORS: Record<string, string> = {
  trend: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  oscillator: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
  volume: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
  pattern: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
};

export const SAMPLE_CSV = `date,open,high,low,close,volume
2023-01-03,100.00,102.50,99.80,102.30,12500000
2023-01-04,102.30,103.80,101.50,103.20,14200000
2023-01-05,103.20,104.50,102.80,104.10,13800000
2023-01-06,104.10,105.20,103.50,104.80,15600000
2023-01-09,104.80,106.00,104.20,105.50,16200000
2023-01-10,105.50,107.20,105.00,106.80,17800000
2023-01-11,106.80,108.50,106.50,107.60,18500000
2023-01-12,107.60,109.20,107.20,108.40,19200000
2023-01-13,108.40,109.80,107.80,108.90,18800000
2023-01-16,108.90,110.50,108.20,109.80,20100000
2023-01-17,109.80,111.20,109.50,110.50,21500000
2023-01-18,110.50,112.00,110.00,111.20,22800000
2023-01-19,111.20,112.80,110.80,111.80,23500000
2023-01-20,111.80,113.50,111.20,112.60,24200000
2023-01-23,112.60,114.20,112.00,113.40,25100000
2023-01-24,113.40,115.00,112.80,114.20,26800000
2023-01-25,114.20,115.80,113.50,114.80,27500000
2023-01-26,114.80,116.50,114.20,115.60,28200000
2023-01-27,115.60,117.20,115.00,116.30,29100000
2023-01-30,116.30,118.00,115.80,117.20,30500000
2023-01-31,117.20,118.80,116.50,118.00,31800000
2023-02-01,118.00,119.50,117.20,118.80,32500000
2023-02-02,118.80,120.20,117.80,119.50,33200000
2023-02-03,119.50,121.00,118.50,120.20,34100000
2023-02-06,120.20,121.80,119.20,121.00,35800000
2023-02-07,121.00,122.50,120.00,121.80,36500000
2023-02-08,121.80,123.20,120.80,122.50,37200000
2023-02-09,122.50,124.00,121.50,123.20,38100000
2023-02-10,123.20,124.80,122.20,124.00,39500000
2023-02-13,124.00,125.50,123.00,124.80,40800000
2023-02-14,124.80,126.20,123.80,125.50,41500000
2023-02-15,125.50,127.00,124.50,126.20,42200000
2023-02-16,126.20,127.80,125.20,127.00,43100000
2023-02-17,127.00,128.50,126.00,127.80,44500000
2023-02-20,127.80,129.20,126.80,128.50,45800000
2023-02-21,128.50,130.00,127.50,129.20,46500000
2023-02-22,129.20,130.80,128.20,130.00,47200000
2023-02-23,130.00,131.50,129.00,130.80,48100000
2023-02-24,130.80,132.20,129.80,131.50,49500000
2023-02-27,131.50,133.00,130.50,132.20,50800000
2023-02-28,132.20,133.80,131.20,133.00,51500000
2023-03-01,133.00,134.50,132.00,133.80,52200000
2023-03-02,133.80,135.20,132.80,134.50,53100000
2023-03-03,134.50,136.00,133.50,135.20,54500000
2023-03-06,135.20,136.80,134.20,136.00,55800000
2023-03-07,136.00,137.50,135.00,136.80,56500000
2023-03-08,136.80,138.20,135.80,137.50,57200000
2023-03-09,137.50,139.00,136.50,138.20,58100000
2023-03-10,138.20,139.80,137.20,139.00,59500000
2023-03-13,139.00,140.50,138.00,139.80,60800000
2023-03-14,139.80,141.20,138.80,140.50,61500000
2023-03-15,140.50,142.00,139.50,141.20,62200000
2023-03-16,141.20,142.80,140.20,142.00,63100000
2023-03-17,142.00,143.50,141.00,142.80,64500000
2023-03-20,142.80,144.20,141.80,143.50,65800000
2023-03-21,143.50,145.00,142.50,144.20,66500000
2023-03-22,144.20,145.80,143.20,145.00,67200000
2023-03-23,145.00,146.50,144.00,145.80,68100000
2023-03-24,145.80,147.20,144.80,146.50,69500000
2023-03-27,146.50,148.00,145.50,147.20,70800000
2023-03-28,147.20,148.80,146.20,148.00,71500000
2023-03-29,148.00,149.50,147.00,148.80,72200000
2023-03-30,148.80,150.20,147.80,149.50,73100000
2023-03-31,149.50,151.00,148.50,150.20,74500000
`;
