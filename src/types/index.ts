export interface Condition {
  id: string;
  indicator: string;
  operator: string;
  value: number;
  period?: number;
}

export interface Strategy {
  buy_conditions: Condition[];
  sell_conditions: Condition[];
  buy_logic: 'all' | 'any';
  sell_logic: 'all' | 'any';
  initial_cash: number;
  commission: number;
}

export interface Trade {
  date: string;
  type: 'buy' | 'sell';
  price: number;
  shares: number;
  value: number;
  profit_pct?: number;
  hold_days?: number;
}

export interface Metrics {
  total_return: number;
  annual_return: number;
  benchmark_return: number;
  excess_return: number;
  sharpe_ratio: number;
  max_drawdown: number;
  total_trades: number;
  win_rate: number;
  avg_win: number;
  avg_loss: number;
  profit_factor: number;
  max_consecutive_wins: number;
  max_consecutive_losses: number;
  avg_hold_days: number;
  initial_cash: number;
  final_value: number;
  total_days: number;
  suspended_days: number;
  valid_trading_days: number;
}

export interface CorrelationCell {
  x: number;
  y: number;
  value: number;
  x_label: string;
  y_label: string;
  x_category: string;
  y_category: string;
}

export interface RedundantPair {
  indicator1: string;
  indicator2: string;
  correlation: number;
  level: string;
}

export interface CorrelationResult {
  labels: string[];
  categories: string[];
  matrix: CorrelationCell[];
  size: number;
  redundant_pairs: RedundantPair[];
  total_data_points: number;
  valid_trading_days: number;
  suspended_days: number;
}

export interface BacktestResult {
  dates: string[];
  portfolio_values: number[];
  benchmark_values: number[];
  trades: Trade[];
  metrics: Metrics;
}

export interface Indicator {
  id: string;
  name: string;
  category: 'trend' | 'oscillator' | 'volume' | 'pattern';
  description: string;
  defaultOperator: string;
  defaultValue: number;
  operators: Operator[];
  hasPeriod?: boolean;
  defaultPeriod?: number;
  valueLabel?: string;
  valueMin?: number;
  valueMax?: number;
  valueStep?: number;
}

export interface Operator {
  id: string;
  label: string;
  symbol: string;
}

export interface DragItem {
  type: string;
  indicator: Indicator;
}

export type DropTarget = 'buy' | 'sell';
