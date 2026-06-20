import warnings
warnings.filterwarnings('error', category=FutureWarning)

import pandas as pd
import numpy as np
from backtest_engine import execute_backtest

test_csv = """date,open,high,low,close,volume
2023-01-03,100.00,102.50,99.80,102.30,12500000
2023-01-04,102.30,103.80,101.50,103.20,14200000
2023-01-05,103.20,103.20,103.20,103.20,0
2023-01-06,103.20,103.20,103.20,103.20,0
2023-01-09,103.20,106.00,104.20,105.50,16200000
2023-01-10,105.50,107.20,105.00,106.80,17800000
2023-01-11,106.80,108.50,106.50,107.60,18500000
2023-01-12,107.60,109.20,107.20,108.40,19200000
2023-01-13,108.40,108.40,108.40,108.40,0
2023-01-16,108.40,110.50,108.20,109.80,20100000
2023-01-17,109.80,111.20,109.50,110.50,21500000
2023-01-18,110.50,112.00,110.00,111.20,22800000
2023-01-19,111.20,112.80,110.80,111.80,23500000
2023-01-20,111.80,111.80,111.80,111.80,50
2023-01-23,111.80,114.20,112.00,113.40,25100000
"""

strategy = {
    'buy_conditions': [
        {'id': '1', 'indicator': 'rsi14', 'operator': 'lt', 'value': 50}
    ],
    'sell_conditions': [
        {'id': '2', 'indicator': 'rsi14', 'operator': 'gt', 'value': 70}
    ],
    'buy_logic': 'any',
    'sell_logic': 'any',
    'initial_cash': 100000,
    'commission': 0.001
}

result = execute_backtest(test_csv, strategy)
metrics = result['metrics']

print('SUCCESS: No FutureWarning warnings!')
print('=' * 50)
print(f'停牌天数: {metrics["suspended_days"]}')
print(f'有效交易日: {metrics["valid_trading_days"]}')
print(f'总收益率: {metrics["total_return"]}%')
print(f'年化收益率: {metrics["annual_return"]}%')
print('=' * 50)
print('All tests passed!')
