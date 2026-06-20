import { create } from 'zustand';
import { Condition, BacktestResult, Indicator, Strategy, CorrelationResult } from '../types';
import { INDICATORS } from '../constants/indicators';

interface BacktestState {
  csvFile: File | null;
  csvFileName: string;
  csvPreview: string[];
  buyConditions: Condition[];
  sellConditions: Condition[];
  buyLogic: 'all' | 'any';
  sellLogic: 'all' | 'any';
  initialCash: number;
  commission: number;
  isRunning: boolean;
  result: BacktestResult | null;
  error: string | null;
  activeCategory: string;
  correlationResult: CorrelationResult | null;
  isCalculatingCorrelation: boolean;
  isGeneratingReport: boolean;
  activeTab: 'result' | 'correlation';
  
  setCsvFile: (file: File | null) => void;
  setCsvPreview: (preview: string[]) => void;
  addCondition: (type: 'buy' | 'sell', indicator: Indicator) => void;
  removeCondition: (type: 'buy' | 'sell', id: string) => void;
  updateCondition: (type: 'buy' | 'sell', id: string, updates: Partial<Condition>) => void;
  setBuyLogic: (logic: 'all' | 'any') => void;
  setSellLogic: (logic: 'all' | 'any') => void;
  setInitialCash: (cash: number) => void;
  setCommission: (commission: number) => void;
  setIsRunning: (running: boolean) => void;
  setResult: (result: BacktestResult | null) => void;
  setError: (error: string | null) => void;
  setActiveCategory: (category: string) => void;
  setCorrelationResult: (result: CorrelationResult | null) => void;
  setIsCalculatingCorrelation: (val: boolean) => void;
  setIsGeneratingReport: (val: boolean) => void;
  setActiveTab: (tab: 'result' | 'correlation') => void;
  getStrategy: () => Strategy;
  resetAll: () => void;
  loadDefaultStrategy: () => void;
}

const generateId = () => Math.random().toString(36).substring(2, 9);

export const useBacktestStore = create<BacktestState>((set, get) => ({
  csvFile: null,
  csvFileName: '',
  csvPreview: [],
  buyConditions: [],
  sellConditions: [],
  buyLogic: 'all',
  sellLogic: 'any',
  initialCash: 100000,
  commission: 0.001,
  isRunning: false,
  result: null,
  error: null,
  activeCategory: 'all',
  correlationResult: null,
  isCalculatingCorrelation: false,
  isGeneratingReport: false,
  activeTab: 'result',

  setCsvFile: (file) => set({ csvFile: file, csvFileName: file?.name || '' }),
  setCsvPreview: (preview) => set({ csvPreview: preview }),

  addCondition: (type, indicator) => {
    const condition: Condition = {
      id: generateId(),
      indicator: indicator.id,
      operator: indicator.defaultOperator,
      value: indicator.defaultValue,
      ...(indicator.hasPeriod && { period: indicator.defaultPeriod || 20 }),
    };

    set((state) => ({
      [type === 'buy' ? 'buyConditions' : 'sellConditions']: [
        ...state[type === 'buy' ? 'buyConditions' : 'sellConditions'],
        condition,
      ],
    }));
  },

  removeCondition: (type, id) => {
    set((state) => ({
      [type === 'buy' ? 'buyConditions' : 'sellConditions']: state[
        type === 'buy' ? 'buyConditions' : 'sellConditions'
      ].filter((c) => c.id !== id),
    }));
  },

  updateCondition: (type, id, updates) => {
    set((state) => ({
      [type === 'buy' ? 'buyConditions' : 'sellConditions']: state[
        type === 'buy' ? 'buyConditions' : 'sellConditions'
      ].map((c) => (c.id === id ? { ...c, ...updates } : c)),
    }));
  },

  setBuyLogic: (logic) => set({ buyLogic: logic }),
  setSellLogic: (logic) => set({ sellLogic: logic }),
  setInitialCash: (cash) => set({ initialCash: cash }),
  setCommission: (commission) => set({ commission }),
  setIsRunning: (running) => set({ isRunning: running }),
  setResult: (result) => set({ result }),
  setError: (error) => set({ error }),
  setActiveCategory: (category) => set({ activeCategory: category }),
  setCorrelationResult: (result) => set({ correlationResult: result }),
  setIsCalculatingCorrelation: (val) => set({ isCalculatingCorrelation: val }),
  setIsGeneratingReport: (val) => set({ isGeneratingReport: val }),
  setActiveTab: (tab) => set({ activeTab: tab }),

  getStrategy: () => {
    const state = get();
    return {
      buy_conditions: state.buyConditions,
      sell_conditions: state.sellConditions,
      buy_logic: state.buyLogic,
      sell_logic: state.sellLogic,
      initial_cash: state.initialCash,
      commission: state.commission,
    };
  },

  resetAll: () => {
    set({
      csvFile: null,
      csvFileName: '',
      csvPreview: [],
      buyConditions: [],
      sellConditions: [],
      buyLogic: 'all',
      sellLogic: 'any',
      initialCash: 100000,
      commission: 0.001,
      isRunning: false,
      result: null,
      error: null,
      correlationResult: null,
    });
  },

  loadDefaultStrategy: () => {
    const rsiIndicator = INDICATORS.find((i) => i.id === 'rsi14');
    const macdIndicator = INDICATORS.find((i) => i.id === 'macd_golden_cross');
    const rsiSellIndicator = INDICATORS.find((i) => i.id === 'rsi14');
    const macdSellIndicator = INDICATORS.find((i) => i.id === 'macd_death_cross');

    const buyConditions: Condition[] = [];
    const sellConditions: Condition[] = [];

    if (rsiIndicator) {
      buyConditions.push({
        id: generateId(),
        indicator: rsiIndicator.id,
        operator: 'lt',
        value: 30,
      });
    }

    if (macdIndicator) {
      buyConditions.push({
        id: generateId(),
        indicator: macdIndicator.id,
        operator: 'eq',
        value: 1,
      });
    }

    if (rsiSellIndicator) {
      sellConditions.push({
        id: generateId(),
        indicator: rsiSellIndicator.id,
        operator: 'gt',
        value: 70,
      });
    }

    if (macdSellIndicator) {
      sellConditions.push({
        id: generateId(),
        indicator: macdSellIndicator.id,
        operator: 'eq',
        value: 1,
      });
    }

    set({
      buyConditions,
      sellConditions,
      buyLogic: 'all',
      sellLogic: 'any',
    });
  },
}));
