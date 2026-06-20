import React, { useCallback, useRef } from 'react';
import { Upload, FileText, Download, X, CheckCircle } from 'lucide-react';
import { useBacktestStore } from '../store/useBacktestStore';
import { SAMPLE_CSV } from '../constants/indicators';

export const FileUpload: React.FC = () => {
  const { csvFile, csvFileName, csvPreview, setCsvFile, setCsvPreview } = useBacktestStore();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = useCallback((file: File) => {
    if (!file.name.endsWith('.csv')) {
      alert('请上传CSV格式的文件');
      return;
    }

    setCsvFile(file);

    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      const lines = text.split('\n').slice(0, 6);
      setCsvPreview(lines);
    };
    reader.readAsText(file);
  }, [setCsvFile, setCsvPreview]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      handleFileChange(files[0]);
    }
  }, [handleFileChange]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      handleFileChange(files[0]);
    }
  }, [handleFileChange]);

  const handleClear = useCallback(() => {
    setCsvFile(null);
    setCsvPreview([]);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }, [setCsvFile, setCsvPreview]);

  const handleDownloadSample = useCallback(() => {
    const blob = new Blob([SAMPLE_CSV], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'sample_stock_data.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, []);

  return (
    <div className="bg-slate-800/50 rounded-xl p-5 border border-slate-700/50 backdrop-blur-sm">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
          <FileText size={18} className="text-blue-400" />
          数据上传
        </h3>
        <button
          onClick={handleDownloadSample}
          className="text-xs text-blue-400 hover:text-blue-300 flex items-center gap-1 transition-colors"
        >
          <Download size={14} />
          示例数据
        </button>
      </div>

      {!csvFile ? (
        <div
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onClick={() => fileInputRef.current?.click()}
          className="border-2 border-dashed border-slate-600 hover:border-blue-500 rounded-lg p-8 text-center cursor-pointer transition-all duration-300 hover:bg-slate-700/30 group"
        >
          <Upload
            size={36}
            className="mx-auto mb-3 text-slate-500 group-hover:text-blue-400 transition-colors"
          />
          <p className="text-slate-400 text-sm mb-1">拖拽CSV文件到此处</p>
          <p className="text-slate-500 text-xs">或点击选择文件</p>
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv"
            onChange={handleInputChange}
            className="hidden"
          />
        </div>
      ) : (
        <div className="space-y-3">
          <div className="flex items-center justify-between bg-slate-700/50 rounded-lg p-3">
            <div className="flex items-center gap-3">
              <CheckCircle size={20} className="text-emerald-400" />
              <div>
                <p className="text-sm text-slate-200 font-medium">{csvFileName}</p>
                <p className="text-xs text-slate-500">
                  {(csvFile.size / 1024).toFixed(1)} KB
                </p>
              </div>
            </div>
            <button
              onClick={handleClear}
              className="p-1.5 hover:bg-slate-600 rounded-md transition-colors"
            >
              <X size={16} className="text-slate-400" />
            </button>
          </div>

          {csvPreview.length > 0 && (
            <div className="bg-slate-900/50 rounded-lg p-3 overflow-x-auto">
              <p className="text-xs text-slate-500 mb-2">数据预览（前5行）</p>
              <div className="font-mono text-xs text-slate-400 space-y-1">
                {csvPreview.map((line, index) => (
                  <div key={index} className="whitespace-nowrap">
                    {line}
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="text-xs text-slate-500 bg-slate-700/30 rounded-lg p-3">
            <p className="font-medium text-slate-400 mb-1">CSV格式要求：</p>
            <p>必需列：date, open, high, low, close</p>
            <p>可选列：volume</p>
            <p>日期格式：YYYY-MM-DD</p>
          </div>
        </div>
      )}
    </div>
  );
};
