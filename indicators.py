import pandas as pd
import numpy as np


def calculate_sma(data, period, column='close'):
    return data[column].rolling(window=period).mean()


def calculate_ema(data, period, column='close'):
    return data[column].ewm(span=period, adjust=False).mean()


def calculate_macd(data, fast=12, slow=26, signal=9):
    ema_fast = calculate_ema(data, fast)
    ema_slow = calculate_ema(data, slow)
    dif = ema_fast - ema_slow
    dea = dif.ewm(span=signal, adjust=False).mean()
    macd_hist = (dif - dea) * 2
    return pd.DataFrame({
        'dif': dif,
        'dea': dea,
        'macd_hist': macd_hist
    })


def calculate_rsi(data, period=14, column='close'):
    delta = data[column].diff()
    gain = delta.where(delta > 0, 0)
    loss = -delta.where(delta < 0, 0)
    avg_gain = gain.rolling(window=period).mean()
    avg_loss = loss.rolling(window=period).mean()
    rs = avg_gain / avg_loss
    rsi = 100 - (100 / (1 + rs))
    return rsi


def calculate_kdj(data, n=9, m1=3, m2=3):
    low_min = data['low'].rolling(window=n).min()
    high_max = data['high'].rolling(window=n).max()
    rsv = (data['close'] - low_min) / (high_max - low_min) * 100
    k = rsv.ewm(com=m1 - 1, adjust=False).mean()
    d = k.ewm(com=m2 - 1, adjust=False).mean()
    j = 3 * k - 2 * d
    return pd.DataFrame({'k': k, 'd': d, 'j': j})


def calculate_boll(data, period=20, k=2, column='close'):
    mid = calculate_sma(data, period, column)
    std = data[column].rolling(window=period).std()
    upper = mid + k * std
    lower = mid - k * std
    return pd.DataFrame({'boll_mid': mid, 'boll_upper': upper, 'boll_lower': lower})


def calculate_macd_golden_cross(data):
    macd = calculate_macd(data)
    dif_prev = macd['dif'].shift(1)
    dea_prev = macd['dea'].shift(1)
    golden_cross = (macd['dif'] > macd['dea']) & (dif_prev <= dea_prev)
    death_cross = (macd['dif'] < macd['dea']) & (dif_prev >= dea_prev)
    return golden_cross, death_cross


def calculate_all_indicators(data):
    result = data.copy()
    result['sma5'] = calculate_sma(data, 5)
    result['sma10'] = calculate_sma(data, 10)
    result['sma20'] = calculate_sma(data, 20)
    result['sma60'] = calculate_sma(data, 60)
    result['ema5'] = calculate_ema(data, 5)
    result['ema10'] = calculate_ema(data, 10)
    result['ema20'] = calculate_ema(data, 20)
    macd_df = calculate_macd(data)
    result = pd.concat([result, macd_df], axis=1)
    result['rsi6'] = calculate_rsi(data, 6)
    result['rsi12'] = calculate_rsi(data, 12)
    result['rsi14'] = calculate_rsi(data, 14)
    result['rsi24'] = calculate_rsi(data, 24)
    kdj_df = calculate_kdj(data)
    result = pd.concat([result, kdj_df], axis=1)
    boll_df = calculate_boll(data)
    result = pd.concat([result, boll_df], axis=1)
    golden_cross, death_cross = calculate_macd_golden_cross(data)
    result['macd_golden_cross'] = golden_cross
    result['macd_death_cross'] = death_cross
    return result
