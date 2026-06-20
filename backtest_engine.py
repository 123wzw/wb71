import pandas as pd
import numpy as np
from indicators import calculate_all_indicators


def detect_suspended_days(data, volume_threshold=100):
    """
    检测停牌日
    停牌判定标准：
    1. 成交量为0或低于阈值
    2. 最高价 == 最低价 == 开盘价 == 收盘价（价格无波动）
    """
    is_suspended = pd.Series(False, index=data.index)
    
    if 'volume' in data.columns:
        volume_condition = data['volume'].fillna(0) <= volume_threshold
    else:
        volume_condition = pd.Series(False, index=data.index)
    
    price_condition = (
        (data['open'] == data['close']) &
        (data['high'] == data['low']) &
        (data['open'] == data['high'])
    )
    
    is_suspended = volume_condition | price_condition
    
    return is_suspended


def fill_suspended_data(data, is_suspended):
    """
    填充停牌日数据：使用前一个交易日的数据向前填充
    停牌日的OHLC和成交量都使用前值
    """
    filled_data = data.copy()
    
    for col in ['open', 'high', 'low', 'close', 'volume']:
        if col in filled_data.columns:
            filled_data.loc[is_suspended, col] = np.nan
            filled_data[col] = filled_data[col].ffill()
    
    return filled_data


def parse_condition(condition, row, prev_row=None):
    indicator = condition.get('indicator')
    operator = condition.get('operator')
    value = float(condition.get('value', 0))
    
    indicator_map = {
        'rsi6': 'rsi6',
        'rsi12': 'rsi12',
        'rsi14': 'rsi14',
        'rsi24': 'rsi24',
        'sma5': 'sma5',
        'sma10': 'sma10',
        'sma20': 'sma20',
        'sma60': 'sma60',
        'ema5': 'ema5',
        'ema10': 'ema10',
        'ema20': 'ema20',
        'macd_dif': 'dif',
        'macd_dea': 'dea',
        'macd_hist': 'macd_hist',
        'kdj_k': 'k',
        'kdj_d': 'd',
        'kdj_j': 'j',
        'boll_upper': 'boll_upper',
        'boll_mid': 'boll_mid',
        'boll_lower': 'boll_lower',
        'close': 'close',
        'open': 'open',
        'high': 'high',
        'low': 'low',
        'volume': 'volume'
    }
    
    if indicator == 'macd_golden_cross':
        return row.get('macd_golden_cross', False)
    elif indicator == 'macd_death_cross':
        return row.get('macd_death_cross', False)
    elif indicator == 'price_above_sma':
        period = int(condition.get('period', 20))
        sma_col = f'sma{period}'
        return row['close'] > row.get(sma_col, 0)
    elif indicator == 'price_below_sma':
        period = int(condition.get('period', 20))
        sma_col = f'sma{period}'
        return row['close'] < row.get(sma_col, 0)
    
    col_name = indicator_map.get(indicator)
    if col_name is None or pd.isna(row.get(col_name)):
        return False
    
    current_value = row[col_name]
    
    ops = {
        'gt': current_value > value,
        'lt': current_value < value,
        'gte': current_value >= value,
        'lte': current_value <= value,
        'eq': abs(current_value - value) < 0.0001,
        'cross_above': prev_row is not None and 
                       prev_row.get(col_name, current_value) <= value and 
                       current_value > value,
        'cross_below': prev_row is not None and 
                       prev_row.get(col_name, current_value) >= value and 
                       current_value < value
    }
    
    return ops.get(operator, False)


def evaluate_strategy(data, strategy):
    buy_conditions = strategy.get('buy_conditions', [])
    sell_conditions = strategy.get('sell_conditions', [])
    buy_logic = strategy.get('buy_logic', 'all')
    sell_logic = strategy.get('sell_logic', 'any')
    
    signals = pd.Series(0, index=data.index, dtype=int)
    
    is_suspended = data.get('is_suspended', pd.Series(False, index=data.index))
    
    for i in range(len(data)):
        if is_suspended.iloc[i]:
            signals.iloc[i] = 0
            continue
        
        row = data.iloc[i]
        
        prev_idx = i - 1
        while prev_idx >= 0 and is_suspended.iloc[prev_idx]:
            prev_idx -= 1
        prev_row = data.iloc[prev_idx] if prev_idx >= 0 else None
        
        buy_results = []
        for cond in buy_conditions:
            buy_results.append(parse_condition(cond, row, prev_row))
        
        sell_results = []
        for cond in sell_conditions:
            sell_results.append(parse_condition(cond, row, prev_row))
        
        if buy_logic == 'all':
            buy_signal = all(buy_results) if buy_results else False
        else:
            buy_signal = any(buy_results) if buy_results else False
        
        if sell_logic == 'all':
            sell_signal = all(sell_results) if sell_results else False
        else:
            sell_signal = any(sell_results) if sell_results else False
        
        if sell_signal:
            signals.iloc[i] = -1
        elif buy_signal:
            signals.iloc[i] = 1
    
    return signals


def run_backtest(data, signals, initial_cash=100000, commission=0.001):
    cash = initial_cash
    position = 0
    portfolio_value = []
    trades = []
    entry_price = 0
    entry_date = None
    
    is_suspended = data.get('is_suspended', pd.Series(False, index=data.index))
    
    for i in range(len(data)):
        date = data.index[i]
        price = data['close'].iloc[i]
        signal = signals.iloc[i]
        suspended = is_suspended.iloc[i]
        
        if not suspended:
            if signal == 1 and position == 0:
                shares = int(cash / price / 100) * 100
                cost = shares * price
                commission_fee = cost * commission
                total_cost = cost + commission_fee
                if total_cost <= cash and shares > 0:
                    cash -= total_cost
                    position = shares
                    entry_price = price
                    entry_date = date
                    trades.append({
                        'date': date.strftime('%Y-%m-%d'),
                        'type': 'buy',
                        'price': price,
                        'shares': shares,
                        'value': total_cost
                    })
            elif signal == -1 and position > 0:
                revenue = position * price
                commission_fee = revenue * commission
                net_revenue = revenue - commission_fee
                cash += net_revenue
                profit_pct = (price - entry_price) / entry_price * 100
                trades.append({
                    'date': date.strftime('%Y-%m-%d'),
                    'type': 'sell',
                    'price': price,
                    'shares': position,
                    'value': net_revenue,
                    'profit_pct': profit_pct,
                    'hold_days': (date - entry_date).days
                })
                position = 0
                entry_price = 0
                entry_date = None
        
        current_value = cash + position * price
        portfolio_value.append(current_value)
    
    if position > 0 and len(data) > 0:
        last_idx = len(data) - 1
        while last_idx >= 0 and is_suspended.iloc[last_idx]:
            last_idx -= 1
        
        if last_idx >= 0:
            last_price = data['close'].iloc[last_idx]
            last_date = data.index[last_idx]
            revenue = position * last_price
            commission_fee = revenue * commission
            net_revenue = revenue - commission_fee
            cash += net_revenue
            if entry_date:
                profit_pct = (last_price - entry_price) / entry_price * 100
                trades.append({
                    'date': last_date.strftime('%Y-%m-%d'),
                    'type': 'sell',
                    'price': last_price,
                    'shares': position,
                    'value': net_revenue,
                    'profit_pct': profit_pct,
                    'hold_days': (last_date - entry_date).days
                })
        position = 0
    
    portfolio_series = pd.Series(portfolio_value, index=data.index)
    
    metrics = calculate_performance_metrics(portfolio_series, data['close'], trades, initial_cash, is_suspended)
    
    return {
        'portfolio': portfolio_series,
        'trades': trades,
        'metrics': metrics
    }


def calculate_performance_metrics(portfolio, prices, trades, initial_cash, is_suspended=None):
    if is_suspended is None:
        is_suspended = pd.Series(False, index=portfolio.index)
    
    valid_indices = ~is_suspended
    valid_portfolio = portfolio[valid_indices]
    valid_prices = prices[valid_indices]
    
    if len(valid_portfolio) == 0:
        valid_portfolio = portfolio
        valid_prices = prices
    
    returns = valid_portfolio.pct_change().dropna()
    total_return = (portfolio.iloc[-1] - initial_cash) / initial_cash * 100
    
    trading_days = len(valid_portfolio)
    annual_return = ((portfolio.iloc[-1] / initial_cash) ** (252 / trading_days) - 1) * 100 if trading_days > 0 else 0
    
    if len(returns) > 0 and returns.std() > 0:
        sharpe_ratio = np.sqrt(252) * returns.mean() / returns.std()
    else:
        sharpe_ratio = 0
    
    running_max = portfolio.expanding().max()
    drawdown = (portfolio - running_max) / running_max * 100
    max_drawdown = drawdown.min()
    
    buy_trades = [t for t in trades if t['type'] == 'buy']
    sell_trades = [t for t in trades if t['type'] == 'sell']
    win_trades = [t for t in sell_trades if t.get('profit_pct', 0) > 0]
    loss_trades = [t for t in sell_trades if t.get('profit_pct', 0) <= 0]
    
    total_trades = len(sell_trades)
    win_rate = (len(win_trades) / total_trades * 100) if total_trades > 0 else 0
    avg_win = np.mean([t['profit_pct'] for t in win_trades]) if win_trades else 0
    avg_loss = np.mean([t['profit_pct'] for t in loss_trades]) if loss_trades else 0
    profit_factor = (sum([t['profit_pct'] for t in win_trades]) / 
                     abs(sum([t['profit_pct'] for t in loss_trades]))) if loss_trades and sum([t['profit_pct'] for t in loss_trades]) != 0 else 0
    
    if len(valid_prices) > 0:
        benchmark_return = (valid_prices.iloc[-1] - valid_prices.iloc[0]) / valid_prices.iloc[0] * 100
    else:
        benchmark_return = 0
    excess_return = total_return - benchmark_return
    
    max_consecutive_wins = 0
    max_consecutive_losses = 0
    current_wins = 0
    current_losses = 0
    for t in sell_trades:
        if t.get('profit_pct', 0) > 0:
            current_wins += 1
            current_losses = 0
            max_consecutive_wins = max(max_consecutive_wins, current_wins)
        else:
            current_losses += 1
            current_wins = 0
            max_consecutive_losses = max(max_consecutive_losses, current_losses)
    
    avg_hold_days = np.mean([t.get('hold_days', 0) for t in sell_trades]) if sell_trades else 0
    
    suspended_count = int(is_suspended.sum()) if is_suspended is not None else 0
    total_days = len(portfolio)
    valid_trading_days = total_days - suspended_count
    
    return {
        'total_return': round(total_return, 2),
        'annual_return': round(annual_return, 2),
        'benchmark_return': round(benchmark_return, 2),
        'excess_return': round(excess_return, 2),
        'sharpe_ratio': round(sharpe_ratio, 2),
        'max_drawdown': round(max_drawdown, 2),
        'total_trades': total_trades,
        'win_rate': round(win_rate, 2),
        'avg_win': round(avg_win, 2),
        'avg_loss': round(avg_loss, 2),
        'profit_factor': round(profit_factor, 2),
        'max_consecutive_wins': max_consecutive_wins,
        'max_consecutive_losses': max_consecutive_losses,
        'avg_hold_days': round(avg_hold_days, 1),
        'initial_cash': initial_cash,
        'final_value': round(portfolio.iloc[-1], 2),
        'total_days': total_days,
        'suspended_days': suspended_count,
        'valid_trading_days': valid_trading_days
    }


def execute_backtest(csv_data, strategy):
    df = pd.read_csv(pd.io.common.StringIO(csv_data))
    df.columns = df.columns.str.lower()
    
    required_cols = ['date', 'open', 'high', 'low', 'close']
    for col in required_cols:
        if col not in df.columns:
            raise ValueError(f"CSV缺少必要列: {col}")
    
    df['date'] = pd.to_datetime(df['date'])
    df = df.sort_values('date')
    df = df.set_index('date')
    
    for col in ['open', 'high', 'low', 'close']:
        df[col] = pd.to_numeric(df[col], errors='coerce')
    
    if 'volume' not in df.columns:
        df['volume'] = 0
    else:
        df['volume'] = pd.to_numeric(df['volume'], errors='coerce').fillna(0)
    
    df = df.dropna(subset=['open', 'high', 'low', 'close'])
    
    df['is_suspended'] = detect_suspended_days(df)
    
    df = fill_suspended_data(df, df['is_suspended'])
    
    df = calculate_all_indicators(df)
    
    indicator_cols = df.columns.difference(['is_suspended', 'open', 'high', 'low', 'close', 'volume'])
    for col in indicator_cols:
        if df[col].dtype != bool:
            df.loc[df['is_suspended'], col] = np.nan
    
    for col in df.columns.difference(['is_suspended']):
        if df[col].dtype != bool:
            df[col] = df[col].ffill()
    
    signals = evaluate_strategy(df, strategy)
    
    initial_cash = strategy.get('initial_cash', 100000)
    commission = strategy.get('commission', 0.001)
    
    result = run_backtest(df, signals, initial_cash, commission)
    
    portfolio = result['portfolio']
    dates = portfolio.index.strftime('%Y-%m-%d').tolist()
    values = portfolio.tolist()
    benchmark_values = (df['close'] / df['close'].iloc[0] * initial_cash).tolist()
    
    return {
        'dates': dates,
        'portfolio_values': values,
        'benchmark_values': benchmark_values,
        'trades': result['trades'],
        'metrics': result['metrics']
    }
