import pandas as pd
import numpy as np
from indicators import calculate_all_indicators
from backtest_engine import detect_suspended_days, fill_suspended_data


INDICATOR_COLUMNS = [
    'close', 'sma5', 'sma10', 'sma20', 'sma60',
    'ema5', 'ema10', 'ema20',
    'dif', 'dea', 'macd_hist',
    'rsi6', 'rsi12', 'rsi14', 'rsi24',
    'k', 'd', 'j',
    'boll_upper', 'boll_mid', 'boll_lower'
]

COLUMN_LABELS = {
    'close': '收盘价',
    'sma5': 'SMA5',
    'sma10': 'SMA10',
    'sma20': 'SMA20',
    'sma60': 'SMA60',
    'ema5': 'EMA5',
    'ema10': 'EMA10',
    'ema20': 'EMA20',
    'dif': 'MACD-DIF',
    'dea': 'MACD-DEA',
    'macd_hist': 'MACD柱',
    'rsi6': 'RSI6',
    'rsi12': 'RSI12',
    'rsi14': 'RSI14',
    'rsi24': 'RSI24',
    'k': 'KDJ-K',
    'd': 'KDJ-D',
    'j': 'KDJ-J',
    'boll_upper': '布林上轨',
    'boll_mid': '布林中轨',
    'boll_lower': '布林下轨'
}

COLUMN_CATEGORIES = {
    'close': '价格',
    'sma5': '均线', 'sma10': '均线', 'sma20': '均线', 'sma60': '均线',
    'ema5': '均线', 'ema10': '均线', 'ema20': '均线',
    'dif': 'MACD', 'dea': 'MACD', 'macd_hist': 'MACD',
    'rsi6': 'RSI', 'rsi12': 'RSI', 'rsi14': 'RSI', 'rsi24': 'RSI',
    'k': 'KDJ', 'd': 'KDJ', 'j': 'KDJ',
    'boll_upper': '布林带', 'boll_mid': '布林带', 'boll_lower': '布林带'
}


def calculate_correlation_matrix(csv_data):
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
    
    valid_data = df[~df['is_suspended']].copy()
    
    available_cols = [col for col in INDICATOR_COLUMNS if col in valid_data.columns]
    clean_data = valid_data[available_cols].dropna()
    
    if len(clean_data) < 10:
        raise ValueError("有效数据点不足，无法计算相关性矩阵")
    
    corr_matrix = clean_data.corr()
    
    labels = [COLUMN_LABELS.get(col, col) for col in corr_matrix.columns]
    categories = [COLUMN_CATEGORIES.get(col, '其他') for col in corr_matrix.columns]
    
    matrix_data = []
    for i in range(len(corr_matrix)):
        for j in range(len(corr_matrix)):
            value = round(float(corr_matrix.iloc[i, j]), 4)
            matrix_data.append({
                'x': i,
                'y': j,
                'value': value,
                'x_label': labels[i],
                'y_label': labels[j],
                'x_category': categories[i],
                'y_category': categories[j]
            })
    
    redundant_pairs = []
    for i in range(len(corr_matrix.columns)):
        for j in range(i + 1, len(corr_matrix.columns)):
            corr_value = abs(float(corr_matrix.iloc[i, j]))
            if corr_value >= 0.9:
                redundant_pairs.append({
                    'indicator1': labels[i],
                    'indicator2': labels[j],
                    'correlation': round(float(corr_matrix.iloc[i, j]), 4),
                    'level': '极高' if corr_value >= 0.95 else '高'
                })
    
    redundant_pairs.sort(key=lambda x: abs(x['correlation']), reverse=True)
    
    return {
        'labels': labels,
        'categories': categories,
        'matrix': matrix_data,
        'size': len(corr_matrix),
        'redundant_pairs': redundant_pairs,
        'total_data_points': len(clean_data),
        'valid_trading_days': len(valid_data),
        'suspended_days': int(df['is_suspended'].sum())
    }
