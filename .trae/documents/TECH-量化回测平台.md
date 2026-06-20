## 1. 架构设计

```mermaid
graph TD
    subgraph "前端"
        A["React + TypeScript"]
        B["Vite 构建工具"]
        C["TailwindCSS 样式"]
        D["Chart.js 图表"]
        E["react-dnd 拖拽"]
        F["状态管理 (React Hooks)"]
    end
    
    subgraph "后端"
        G["Flask API服务"]
        H["Pandas 数据处理"]
        I["NumPy 数值计算"]
        J["回测引擎"]
        K["技术指标计算"]
    end
    
    subgraph "数据流"
        L["CSV上传"] --> G
        G --> H
        H --> K
        K --> J
        J --> M["回测结果"]
        M --> A
    end
```

## 2. 技术描述
- **前端**：React@18 + TypeScript + Vite@5 + TailwindCSS@3 + Chart.js@4 + react-dnd@16
- **初始化工具**：npm create vite@latest
- **后端**：Flask@3 + flask-cors@4 + pandas@2.1 + numpy@1.26
- **数据交换**：JSON格式，FormData上传文件

## 3. 路由定义
| 路由 | 用途 |
|-------|---------|
| / | 主页面，包含所有功能模块 |
| /api/backtest | 回测API接口（POST） |
| /api/health | 健康检查接口（GET） |

## 4. API 定义

### 4.1 回测请求
```typescript
interface Condition {
  id: string;
  indicator: string;
  operator: string;
  value: number;
  period?: number;
}

interface Strategy {
  buy_conditions: Condition[];
  sell_conditions: Condition[];
  buy_logic: 'all' | 'any';
  sell_logic: 'all' | 'any';
  initial_cash: number;
  commission: number;
}

interface BacktestRequest {
  file: File;
  strategy: Strategy;
}
```

### 4.2 回测响应
```typescript
interface Trade {
  date: string;
  type: 'buy' | 'sell';
  price: number;
  shares: number;
  value: number;
  profit_pct?: number;
  hold_days?: number;
}

interface Metrics {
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
}

interface BacktestResponse {
  success: boolean;
  data: {
    dates: string[];
    portfolio_values: number[];
    benchmark_values: number[];
    trades: Trade[];
    metrics: Metrics;
  };
  error?: string;
}
```

## 5. 后端架构

```mermaid
graph TD
    A["API路由 (app.py)"] --> B["请求处理"]
    B --> C["CSV数据解析"]
    C --> D["指标计算 (indicators.py)"]
    D --> E["策略评估 (backtest_engine.py)"]
    E --> F["生成交易信号"]
    F --> G["执行回测逻辑"]
    G --> H["计算绩效指标"]
    H --> I["返回JSON结果"]
```

## 6. 数据模型

### 6.1 指标定义

```mermaid
erDiagram
    INDICATOR {
        string id "指标ID"
        string name "指标名称"
        string category "分类（趋势/震荡/成交量）"
        string description "指标说明"
        string defaultOperator "默认操作符"
        number defaultValue "默认值"
    }
    
    CONDITION {
        string id "条件ID"
        string indicatorId "关联指标"
        string operator "操作符"
        number value "阈值"
        string type "买入/卖出"
    }
    
    STRATEGY {
        Condition[] buyConditions "买入条件"
        Condition[] sellConditions "卖出条件"
        string buyLogic "买入逻辑 all/any"
        string sellLogic "卖出逻辑 all/any"
        number initialCash "初始资金"
        number commission "手续费率"
    }
```

### 6.2 CSV数据格式
CSV文件需包含以下列（不区分大小写）：
- date: 日期 (YYYY-MM-DD)
- open: 开盘价
- high: 最高价
- low: 最低价
- close: 收盘价
- volume: 成交量（可选）
