import { Strategy, BacktestResult, CorrelationResult } from '../types';

const API_BASE_URL = '/api';

export const runBacktest = async (
  file: File,
  strategy: Strategy
): Promise<BacktestResult> => {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('strategy', JSON.stringify(strategy));

  const response = await fetch(`${API_BASE_URL}/backtest`, {
    method: 'POST',
    body: formData,
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || '回测失败');
  }

  if (!data.success) {
    throw new Error(data.error || '回测失败');
  }

  return data.data;
};

export const getCorrelationMatrix = async (
  file: File
): Promise<CorrelationResult> => {
  const formData = new FormData();
  formData.append('file', file);

  const response = await fetch(`${API_BASE_URL}/correlation`, {
    method: 'POST',
    body: formData,
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || '相关性计算失败');
  }

  if (!data.success) {
    throw new Error(data.error || '相关性计算失败');
  }

  return data.data;
};

export const downloadReport = async (
  file: File,
  strategy: Strategy
): Promise<void> => {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('strategy', JSON.stringify(strategy));

  const response = await fetch(`${API_BASE_URL}/download-report`, {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ error: '报告生成失败' }));
    throw new Error(errorData.error || '报告生成失败');
  }

  const blob = await response.blob();
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  const filename = response.headers.get('Content-Disposition')?.match(/filename="?([^"]+)"?/)?.[1] || 'backtest_report.pdf';
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.URL.revokeObjectURL(url);
};

export const checkHealth = async (): Promise<boolean> => {
  try {
    const response = await fetch(`${API_BASE_URL}/health`);
    return response.ok;
  } catch {
    return false;
  }
};
