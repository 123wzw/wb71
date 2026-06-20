from flask import Flask, request, jsonify, send_from_directory, send_file
from flask_cors import CORS
from backtest_engine import execute_backtest
from correlation_matrix import calculate_correlation_matrix
from report_generator import generate_pdf_report
import os
import io
import json
import pandas as pd

app = Flask(__name__, static_folder='frontend/dist', static_url_path='')
CORS(app)


@app.route('/api/backtest', methods=['POST'])
def backtest():
    try:
        if 'file' not in request.files:
            return jsonify({'error': '未找到上传的文件'}), 400
        
        file = request.files['file']
        if file.filename == '':
            return jsonify({'error': '未选择文件'}), 400
        
        strategy_str = request.form.get('strategy')
        if not strategy_str:
            return jsonify({'error': '未提供策略参数'}), 400
        
        import json
        strategy = json.loads(strategy_str)
        
        csv_data = file.read().decode('utf-8')
        
        result = execute_backtest(csv_data, strategy)
        
        return jsonify({
            'success': True,
            'data': result
        })
        
    except ValueError as e:
        return jsonify({'error': str(e)}), 400
    except Exception as e:
        return jsonify({'error': f'服务器错误: {str(e)}'}), 500


@app.route('/api/health', methods=['GET'])
def health():
    return jsonify({'status': 'ok'})


@app.route('/api/correlation', methods=['POST'])
def correlation():
    try:
        if 'file' not in request.files:
            return jsonify({'error': '未找到上传的文件'}), 400
        
        file = request.files['file']
        if file.filename == '':
            return jsonify({'error': '未选择文件'}), 400
        
        csv_data = file.read().decode('utf-8')
        result = calculate_correlation_matrix(csv_data)
        
        return jsonify({
            'success': True,
            'data': result
        })
        
    except ValueError as e:
        return jsonify({'error': str(e)}), 400
    except Exception as e:
        return jsonify({'error': f'服务器错误: {str(e)}'}), 500


@app.route('/api/download-report', methods=['POST'])
def download_report():
    try:
        if 'file' not in request.files:
            return jsonify({'error': '未找到上传的文件'}), 400
        
        file = request.files['file']
        if file.filename == '':
            return jsonify({'error': '未选择文件'}), 400
        
        strategy_str = request.form.get('strategy')
        if not strategy_str:
            return jsonify({'error': '未提供策略参数'}), 400
        
        strategy = json.loads(strategy_str)
        csv_data = file.read().decode('utf-8')
        
        backtest_result = execute_backtest(csv_data, strategy)
        
        corr_result = None
        try:
            corr_result = calculate_correlation_matrix(csv_data)
        except:
            pass
        
        pdf_buf = generate_pdf_report(csv_data, strategy, backtest_result, corr_result)
        
        filename = f"backtest_report_{pd.Timestamp.now().strftime('%Y%m%d_%H%M%S')}.pdf"
        
        return send_file(
            pdf_buf,
            as_attachment=True,
            download_name=filename,
            mimetype='application/pdf'
        )
        
    except ValueError as e:
        return jsonify({'error': str(e)}), 400
    except Exception as e:
        return jsonify({'error': f'服务器错误: {str(e)}'}), 500


@app.route('/')
def index():
    return send_from_directory(app.static_folder, 'index.html')


if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True)
