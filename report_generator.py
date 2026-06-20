import pandas as pd
import numpy as np
import io
import base64
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
import matplotlib.font_manager as fm
from matplotlib import rcParams
from reportlab.lib.pagesizes import A4
from reportlab.lib.units import mm, cm
from reportlab.lib import colors
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.enums import TA_CENTER, TA_LEFT, TA_RIGHT
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle,
    Image, PageBreak, HRFlowable
)
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont

from backtest_engine import execute_backtest
from correlation_matrix import calculate_correlation_matrix
from correlation_matrix import COLUMN_LABELS


def setup_chinese_font():
    try:
        available_fonts = [f.name for f in fm.fontManager.ttflist]
        chinese_fonts = ['Microsoft YaHei', 'SimHei', 'SimSun', 'Noto Sans CJK SC', 'WenQuanYi Micro Hei']
        for font in chinese_fonts:
            if font in available_fonts:
                rcParams['font.sans-serif'] = [font]
                rcParams['axes.unicode_minus'] = False
                return font
    except:
        pass
    rcParams['font.sans-serif'] = ['DejaVu Sans']
    rcParams['axes.unicode_minus'] = False
    return None

setup_chinese_font()


def generate_performance_chart(dates, portfolio_values, benchmark_values, figsize=(10, 5)):
    fig, ax = plt.subplots(figsize=figsize, dpi=150)
    
    ax.plot(dates, portfolio_values, label='Strategy', color='#10B981', linewidth=2)
    ax.plot(dates, benchmark_values, label='Benchmark', color='#6366F1', linewidth=2, linestyle='--')
    ax.fill_between(dates, portfolio_values, benchmark_values, alpha=0.1, color='#10B981')
    
    ax.set_xlabel('Date', fontsize=10)
    ax.set_ylabel('Portfolio Value', fontsize=10)
    ax.set_title('Portfolio vs Benchmark', fontsize=12, fontweight='bold')
    ax.legend(fontsize=9, loc='upper left')
    ax.grid(True, alpha=0.3)
    
    for label in ax.get_xticklabels():
        label.set_rotation(45)
        label.set_fontsize(8)
    
    plt.tight_layout()
    
    buf = io.BytesIO()
    fig.savefig(buf, format='png', dpi=150, bbox_inches='tight')
    plt.close(fig)
    buf.seek(0)
    return buf


def generate_drawdown_chart(dates, portfolio_values, figsize=(10, 3.5)):
    portfolio = pd.Series(portfolio_values)
    running_max = portfolio.expanding().max()
    drawdown = (portfolio - running_max) / running_max * 100
    
    fig, ax = plt.subplots(figsize=figsize, dpi=150)
    
    ax.fill_between(dates, drawdown.values, 0, color='#EF4444', alpha=0.3)
    ax.plot(dates, drawdown.values, color='#EF4444', linewidth=1.5)
    
    ax.set_xlabel('Date', fontsize=10)
    ax.set_ylabel('Drawdown (%)', fontsize=10)
    ax.set_title('Drawdown Analysis', fontsize=12, fontweight='bold')
    ax.grid(True, alpha=0.3)
    
    for label in ax.get_xticklabels():
        label.set_rotation(45)
        label.set_fontsize(8)
    
    plt.tight_layout()
    
    buf = io.BytesIO()
    fig.savefig(buf, format='png', dpi=150, bbox_inches='tight')
    plt.close(fig)
    buf.seek(0)
    return buf


def generate_correlation_heatmap(corr_result, figsize=(10, 9)):
    size = corr_result['size']
    labels = corr_result['labels']
    matrix_data = corr_result['matrix']
    
    corr = np.zeros((size, size))
    for item in matrix_data:
        corr[item['y'], item['x']] = item['value']
    
    fig, ax = plt.subplots(figsize=figsize, dpi=150)
    
    im = ax.imshow(corr, cmap='RdYlGn', vmin=-1, vmax=1, aspect='auto')
    
    ax.set_xticks(np.arange(size))
    ax.set_yticks(np.arange(size))
    ax.set_xticklabels(labels, fontsize=7, rotation=45, ha='right')
    ax.set_yticklabels(labels, fontsize=7)
    
    cbar = plt.colorbar(im, ax=ax, fraction=0.046, pad=0.04)
    cbar.ax.tick_params(labelsize=8)
    
    ax.set_title('Factor Correlation Matrix', fontsize=12, fontweight='bold', pad=15)
    
    plt.tight_layout()
    
    buf = io.BytesIO()
    fig.savefig(buf, format='png', dpi=150, bbox_inches='tight')
    plt.close(fig)
    buf.seek(0)
    return buf


def register_chinese_font_pdf():
    font_paths = [
        r'C:\Windows\Fonts\msyh.ttc',
        r'C:\Windows\Fonts\simhei.ttf',
        r'C:\Windows\Fonts\simsun.ttc',
        '/usr/share/fonts/truetype/wqy/wqy-microhei.ttc',
        '/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc',
    ]
    
    for path in font_paths:
        try:
            import os
            if os.path.exists(path):
                pdfmetrics.registerFont(TTFont('ChineseFont', path))
                return True
        except:
            continue
    return False


def describe_strategy(strategy):
    buy_conds = strategy.get('buy_conditions', [])
    sell_conds = strategy.get('sell_conditions', [])
    buy_logic = 'AND' if strategy.get('buy_logic', 'all') == 'all' else 'OR'
    sell_logic = 'AND' if strategy.get('sell_logic', 'any') == 'all' else 'OR'
    
    buy_desc = f"买入条件 ({buy_logic}): "
    for i, cond in enumerate(buy_conds):
        indicator = COLUMN_LABELS.get(cond['indicator'], cond['indicator'])
        op_map = {'gt': '>', 'lt': '<', 'gte': '>=', 'lte': '<=', 'eq': '=', 'cross_above': '上穿', 'cross_below': '下穿'}
        op = op_map.get(cond['operator'], cond['operator'])
        desc = f"{indicator} {op} {cond['value']}"
        if cond.get('period'):
            desc += f" (period={cond['period']})"
        buy_desc += desc
        if i < len(buy_conds) - 1:
            buy_desc += " / "
    
    sell_desc = f"卖出条件 ({sell_logic}): "
    for i, cond in enumerate(sell_conds):
        indicator = COLUMN_LABELS.get(cond['indicator'], cond['indicator'])
        op_map = {'gt': '>', 'lt': '<', 'gte': '>=', 'lte': '<=', 'eq': '=', 'cross_above': '上穿', 'cross_below': '下穿'}
        op = op_map.get(cond['operator'], cond['operator'])
        desc = f"{indicator} {op} {cond['value']}"
        if cond.get('period'):
            desc += f" (period={cond['period']})"
        sell_desc += desc
        if i < len(sell_conds) - 1:
            sell_desc += " / "
    
    return buy_desc, sell_desc


def generate_pdf_report(csv_data, strategy, backtest_result, corr_result=None):
    has_chinese = register_chinese_font_pdf()
    font_name = 'ChineseFont' if has_chinese else 'Helvetica'
    
    buf = io.BytesIO()
    
    doc = SimpleDocTemplate(
        buf,
        pagesize=A4,
        leftMargin=2*cm,
        rightMargin=2*cm,
        topMargin=2*cm,
        bottomMargin=2*cm
    )
    
    styles = getSampleStyleSheet()
    
    title_style = ParagraphStyle(
        'CustomTitle',
        parent=styles['Title'],
        fontName=font_name,
        fontSize=20,
        alignment=TA_CENTER,
        spaceAfter=6,
        textColor=colors.HexColor('#1e293b')
    )
    
    subtitle_style = ParagraphStyle(
        'Subtitle',
        parent=styles['Normal'],
        fontName=font_name,
        fontSize=10,
        alignment=TA_CENTER,
        spaceAfter=20,
        textColor=colors.HexColor('#64748b')
    )
    
    h1_style = ParagraphStyle(
        'H1',
        parent=styles['Heading1'],
        fontName=font_name,
        fontSize=16,
        spaceBefore=15,
        spaceAfter=10,
        textColor=colors.HexColor('#1e40af')
    )
    
    h2_style = ParagraphStyle(
        'H2',
        parent=styles['Heading2'],
        fontName=font_name,
        fontSize=13,
        spaceBefore=12,
        spaceAfter=8,
        textColor=colors.HexColor('#1e293b')
    )
    
    normal_style = ParagraphStyle(
        'NormalCN',
        parent=styles['Normal'],
        fontName=font_name,
        fontSize=10,
        leading=16,
        alignment=TA_LEFT
    )
    
    small_style = ParagraphStyle(
        'SmallCN',
        parent=styles['Normal'],
        fontName=font_name,
        fontSize=9,
        leading=14,
        textColor=colors.HexColor('#64748b')
    )
    
    story = []
    
    title = 'Quantitative Backtesting Report' if not has_chinese else '量化策略回测报告'
    subtitle = 'Generated by Quantitative Backtesting Platform' if not has_chinese else '由量化回测平台生成'
    story.append(Paragraph(title, title_style))
    story.append(Paragraph(subtitle, subtitle_style))
    story.append(HRFlowable(width="100%", thickness=1, color=colors.HexColor('#e2e8f0')))
    story.append(Spacer(1, 10))
    
    metrics_title = 'Performance Metrics' if not has_chinese else '一、绩效指标'
    story.append(Paragraph(metrics_title, h1_style))
    
    metrics = backtest_result['metrics']
    
    metrics_data = [
        ['Metric' if not has_chinese else '指标', 'Value' if not has_chinese else '数值', 
         'Metric' if not has_chinese else '指标', 'Value' if not has_chinese else '数值'],
        ['Total Return' if not has_chinese else '总收益率', f"{metrics['total_return']:.2f}%",
         'Annual Return' if not has_chinese else '年化收益率', f"{metrics['annual_return']:.2f}%"],
        ['Benchmark Return' if not has_chinese else '基准收益率', f"{metrics['benchmark_return']:.2f}%",
         'Excess Return' if not has_chinese else '超额收益', f"{metrics['excess_return']:.2f}%"],
        ['Sharpe Ratio' if not has_chinese else '夏普比率', f"{metrics['sharpe_ratio']:.2f}",
         'Max Drawdown' if not has_chinese else '最大回撤', f"{metrics['max_drawdown']:.2f}%"],
        ['Win Rate' if not has_chinese else '胜率', f"{metrics['win_rate']:.2f}%",
         'Total Trades' if not has_chinese else '总交易次数', str(metrics['total_trades'])],
        ['Avg Win' if not has_chinese else '平均盈利', f"+{metrics['avg_win']:.2f}%",
         'Avg Loss' if not has_chinese else '平均亏损', f"{metrics['avg_loss']:.2f}%"],
        ['Profit Factor' if not has_chinese else '盈亏比', f"{metrics['profit_factor']:.2f}",
         'Avg Hold Days' if not has_chinese else '平均持仓天数', f"{metrics['avg_hold_days']:.1f}"],
        ['Max Win Streak' if not has_chinese else '最大连盈', str(metrics['max_consecutive_wins']),
         'Max Loss Streak' if not has_chinese else '最大连亏', str(metrics['max_consecutive_losses'])],
    ]
    
    if metrics.get('valid_trading_days'):
        metrics_data.append([
            'Valid Trading Days' if not has_chinese else '有效交易日', str(metrics['valid_trading_days']),
            'Suspended Days' if not has_chinese else '停牌天数', str(metrics.get('suspended_days', 0))
        ])
    
    col_widths = [4.5*cm, 4*cm, 4.5*cm, 4*cm]
    metrics_table = Table(metrics_data, colWidths=col_widths)
    metrics_table.setStyle(TableStyle([
        ('FONTNAME', (0, 0), (-1, -1), font_name),
        ('FONTSIZE', (0, 0), (-1, -1), 9),
        ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#1e40af')),
        ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
        ('ALIGN', (1, 0), (1, -1), 'RIGHT'),
        ('ALIGN', (3, 0), (3, -1), 'RIGHT'),
        ('ALIGN', (0, 0), (0, -1), 'LEFT'),
        ('ALIGN', (2, 0), (2, -1), 'LEFT'),
        ('GRID', (0, 0), (-1, -1), 0.5, colors.HexColor('#cbd5e1')),
        ('ROWBACKGROUNDS', (0, 1), (-1, -1), [colors.whitesmoke, colors.HexColor('#f8fafc')]),
        ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
        ('TOPPADDING', (0, 0), (-1, -1), 5),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 5),
        ('LEFTPADDING', (0, 0), (-1, -1), 8),
    ]))
    story.append(metrics_table)
    
    story.append(Spacer(1, 5))
    story.append(HRFlowable(width="100%", thickness=0.5, color=colors.HexColor('#e2e8f0')))
    
    chart_title = 'Performance Chart' if not has_chinese else '二、收益曲线'
    story.append(Paragraph(chart_title, h1_style))
    
    perf_buf = generate_performance_chart(
        backtest_result['dates'],
        backtest_result['portfolio_values'],
        backtest_result['benchmark_values']
    )
    perf_img = Image(perf_buf, width=17*cm, height=8.5*cm)
    story.append(perf_img)
    
    story.append(Spacer(1, 5))
    
    dd_buf = generate_drawdown_chart(
        backtest_result['dates'],
        backtest_result['portfolio_values']
    )
    dd_img = Image(dd_buf, width=17*cm, height=5.5*cm)
    story.append(dd_img)
    
    story.append(Spacer(1, 5))
    story.append(HRFlowable(width="100%", thickness=0.5, color=colors.HexColor('#e2e8f0')))
    
    strategy_title = 'Strategy Logic' if not has_chinese else '三、策略逻辑'
    story.append(Paragraph(strategy_title, h1_style))
    
    buy_desc, sell_desc = describe_strategy(strategy)
    story.append(Paragraph(f"<b>{'Buy:' if not has_chinese else '买入逻辑：'}</b>{buy_desc}", normal_style))
    story.append(Spacer(1, 5))
    story.append(Paragraph(f"<b>{'Sell:' if not has_chinese else '卖出逻辑：'}</b>{sell_desc}", normal_style))
    story.append(Spacer(1, 8))
    
    params_title = 'Parameters' if not has_chinese else '参数设置'
    story.append(Paragraph(params_title, h2_style))
    
    params_data = [
        ['Parameter' if not has_chinese else '参数', 'Value' if not has_chinese else '数值'],
        ['Initial Capital' if not has_chinese else '初始资金', f"¥{strategy.get('initial_cash', 100000):,.0f}"],
        ['Commission Rate' if not has_chinese else '手续费率', f"{strategy.get('commission', 0.001)*100:.3f}%"],
        ['Data Start' if not has_chinese else '数据起始', backtest_result['dates'][0]],
        ['Data End' if not has_chinese else '数据结束', backtest_result['dates'][-1]],
        ['Total Days' if not has_chinese else '总天数', str(len(backtest_result['dates']))],
    ]
    
    params_table = Table(params_data, colWidths=[6*cm, 8*cm])
    params_table.setStyle(TableStyle([
        ('FONTNAME', (0, 0), (-1, -1), font_name),
        ('FONTSIZE', (0, 0), (-1, -1), 9),
        ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#f1f5f9')),
        ('TEXTCOLOR', (0, 0), (-1, 0), colors.HexColor('#1e293b')),
        ('GRID', (0, 0), (-1, -1), 0.5, colors.HexColor('#cbd5e1')),
        ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
        ('TOPPADDING', (0, 0), (-1, -1), 5),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 5),
        ('LEFTPADDING', (0, 0), (-1, -1), 8),
    ]))
    story.append(params_table)
    
    if corr_result is not None:
        story.append(PageBreak())
        
        corr_title = 'Factor Correlation Analysis' if not has_chinese else '四、因子相关性分析'
        story.append(Paragraph(corr_title, h1_style))
        
        corr_buf = generate_correlation_heatmap(corr_result)
        corr_img = Image(corr_buf, width=16*cm, height=14*cm)
        story.append(corr_img)
        
        story.append(Spacer(1, 8))
        
        redundant_pairs = corr_result.get('redundant_pairs', [])
        if redundant_pairs:
            redundant_title = 'Redundant Factor Pairs (|corr| >= 0.9)' if not has_chinese else '高冗余因子对 (|相关系数| >= 0.9)'
            story.append(Paragraph(redundant_title, h2_style))
            
            red_data = [
                ['Factor 1' if not has_chinese else '因子1', 
                 'Factor 2' if not has_chinese else '因子2', 
                 'Correlation' if not has_chinese else '相关系数',
                 'Level' if not has_chinese else '冗余级别']
            ]
            for pair in redundant_pairs[:15]:
                level_color = colors.HexColor('#dc2626') if pair['level'] == '极高' else colors.HexColor('#ea580c')
                level_text = pair['level'] if has_chinese else ('Very High' if pair['level'] == '极高' else 'High')
                red_data.append([pair['indicator1'], pair['indicator2'], f"{pair['correlation']:.4f}", level_text])
            
            red_table = Table(red_data, colWidths=[4*cm, 4*cm, 3.5*cm, 3*cm])
            table_style = [
                ('FONTNAME', (0, 0), (-1, -1), font_name),
                ('FONTSIZE', (0, 0), (-1, -1), 9),
                ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#fef2f2')),
                ('GRID', (0, 0), (-1, -1), 0.5, colors.HexColor('#fecaca')),
                ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
                ('TOPPADDING', (0, 0), (-1, -1), 5),
                ('BOTTOMPADDING', (0, 0), (-1, -1), 5),
                ('LEFTPADDING', (0, 0), (-1, -1), 6),
            ]
            red_table.setStyle(TableStyle(table_style))
            story.append(red_table)
    
    story.append(PageBreak())
    
    trades_title = 'Trade Records' if not has_chinese else '五、交易记录'
    story.append(Paragraph(trades_title, h1_style))
    
    trades = backtest_result['trades']
    if trades:
        trade_data = [
            ['#' if not has_chinese else '序号',
             'Date' if not has_chinese else '日期',
             'Type' if not has_chinese else '方向',
             'Price' if not has_chinese else '价格',
             'Shares' if not has_chinese else '股数',
             'Value' if not has_chinese else '金额',
             'P&L' if not has_chinese else '盈亏']
        ]
        
        for i, trade in enumerate(trades[:50]):
            trade_type = 'Buy' if not has_chinese else '买入'
            if trade['type'] == 'sell':
                trade_type = 'Sell' if not has_chinese else '卖出'
            pnl = '-'
            if trade['type'] == 'sell' and trade.get('profit_pct') is not None:
                pnl = f"+{trade['profit_pct']:.2f}%" if trade['profit_pct'] >= 0 else f"{trade['profit_pct']:.2f}%"
            trade_data.append([
                str(i + 1),
                trade['date'],
                trade_type,
                f"{trade['price']:.2f}",
                str(trade['shares']),
                f"{trade['value']:.0f}",
                pnl
            ])
        
        if len(trades) > 50:
            more_text = '... (more trades omitted)' if not has_chinese else '...（后续交易记录省略）'
            trade_data.append(['', more_text, '', '', '', '', ''])
        
        trade_table = Table(trade_data, colWidths=[1*cm, 2.5*cm, 1.8*cm, 2*cm, 1.8*cm, 2.5*cm, 2.2*cm])
        trade_table.setStyle(TableStyle([
            ('FONTNAME', (0, 0), (-1, -1), font_name),
            ('FONTSIZE', (0, 0), (-1, -1), 8),
            ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor('#f0fdf4')),
            ('GRID', (0, 0), (-1, -1), 0.5, colors.HexColor('#bbf7d0')),
            ('ALIGN', (0, 0), (0, -1), 'CENTER'),
            ('ALIGN', (2, 0), (2, -1), 'CENTER'),
            ('ALIGN', (3, 0), (6, -1), 'RIGHT'),
            ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
            ('TOPPADDING', (0, 0), (-1, -1), 4),
            ('BOTTOMPADDING', (0, 0), (-1, -1), 4),
            ('LEFTPADDING', (0, 0), (-1, -1), 4),
        ]))
        story.append(trade_table)
    
    story.append(Spacer(1, 30))
    footer = 'This is an automated backtest report for reference only, not investment advice.' if not has_chinese else '本报告为自动化回测生成，仅供参考，不构成投资建议。'
    story.append(HRFlowable(width="100%", thickness=0.5, color=colors.HexColor('#e2e8f0')))
    story.append(Spacer(1, 5))
    story.append(Paragraph(footer, small_style))
    
    doc.build(story)
    buf.seek(0)
    return buf


def generate_pdf_report_base64(csv_data, strategy, backtest_result, corr_result=None):
    buf = generate_pdf_report(csv_data, strategy, backtest_result, corr_result)
    pdf_bytes = buf.read()
    return base64.b64encode(pdf_bytes).decode('utf-8')
