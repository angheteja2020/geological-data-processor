import React, { useState } from 'react';
import * as XLSX from 'xlsx';
import Papa from 'papaparse';
import { Upload, Download, FileSpreadsheet, CheckCircle2 } from 'lucide-react';

export default function GeologicalDataProcessor() {
  const [file, setFile] = useState(null);
  const [processedData, setProcessedData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleFileUpload = async (event) => {
    const uploadedFile = event.target.files[0];
    if (!uploadedFile) return;

    setFile(uploadedFile);
    setError('');
    setLoading(true);

    try {
      const data = await uploadedFile.arrayBuffer();
      const workbook = XLSX.read(data, { type: 'array' });
      const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
      const jsonData = XLSX.utils.sheet_to_json(firstSheet);

      if (jsonData.length === 0) {
        throw new Error('The file is empty');
      }

      // Verificar que existan las columnas necesarias
      const firstRow = jsonData[0];
      const hasRequiredColumns = 
        ('Dip' in firstRow || 'dip' in firstRow) &&
        ('Dip Direction' in firstRow || 'Dip direction' in firstRow || 'dip direction' in firstRow) &&
        ('Type' in firstRow || 'type' in firstRow);

      if (!hasRequiredColumns) {
        throw new Error('The file must contain the columns: Dip, Dip Direction, Type');
      }

      // Normalizar nombres de columnas
      const normalizedData = jsonData.map(row => {
        const normalized = {};
        Object.keys(row).forEach(key => {
          const lowerKey = key.toLowerCase().trim();
          if (lowerKey === 'dip') {
            normalized.Dip = row[key];
          } else if (lowerKey === 'dip direction') {
            normalized['Dip Direction'] = row[key];
          } else if (lowerKey === 'type') {
            normalized.Type = row[key];
          }
        });
        return normalized;
      });

      // Ordenar por Type (A-Z)
      const sortedData = normalizedData.sort((a, b) => {
        const typeA = (a.Type || '').toString().toLowerCase();
        const typeB = (b.Type || '').toString().toLowerCase();
        return typeA.localeCompare(typeB);
      });

      // Separar por tipo
      const beddingData = sortedData
        .filter(row => (row.Type || '').toString().toLowerCase() === 'bedding')
        .map(row => ({ Dip: row.Dip, 'Dip Direction': row['Dip Direction'] }));

      const faultData = sortedData
        .filter(row => (row.Type || '').toString().toLowerCase() === 'fault')
        .map(row => ({ Dip: row.Dip, 'Dip Direction': row['Dip Direction'] }));

      const jointData = sortedData
        .filter(row => (row.Type || '').toString().toLowerCase() === 'joint')
        .map(row => ({ Dip: row.Dip, 'Dip Direction': row['Dip Direction'] }));

      setProcessedData({
        bedding: beddingData,
        fault: faultData,
        joint: jointData,
        counts: {
          bedding: beddingData.length,
          fault: faultData.length,
          joint: jointData.length
        }
      });
    } catch (err) {
      setError(err.message || 'Error processing file');
    } finally {
      setLoading(false);
    }
  };

  const downloadCSV = (data, filename) => {
    const csv = Papa.unparse(data, {
      header: false
    });
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const downloadAll = () => {
    if (!processedData) return;
    
    if (processedData.bedding.length > 0) {
      downloadCSV(processedData.bedding, 'bedding.csv');
    }
    if (processedData.fault.length > 0) {
      downloadCSV(processedData.fault, 'fault.csv');
    }
    if (processedData.joint.length > 0) {
      downloadCSV(processedData.joint, 'joint.csv');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-8">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">
            Geological Data Processor
          </h1>
          <p className="text-slate-300">
            Upload your Excel file and generate separate CSV files by type
          </p>
        </div>

        <div className="bg-white rounded-lg shadow-xl p-8 mb-6">
          <div className="border-2 border-dashed border-slate-300 rounded-lg p-8 text-center hover:border-blue-500 transition-colors">
            <input
              type="file"
              accept=".xlsx,.xls"
              onChange={handleFileUpload}
              className="hidden"
              id="file-upload"
            />
            <label
              htmlFor="file-upload"
              className="cursor-pointer flex flex-col items-center"
            >
              <Upload className="w-16 h-16 text-slate-400 mb-4" />
              <span className="text-lg font-semibold text-slate-700 mb-2">
                {file ? file.name : 'Select a .xlsx file'}
              </span>
              <span className="text-sm text-slate-500">
                Click to upload your Excel file
              </span>
            </label>
          </div>

          {error && (
            <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-red-700 text-sm">{error}</p>
            </div>
          )}

          {loading && (
            <div className="mt-4 text-center">
              <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-blue-500 border-t-transparent"></div>
              <p className="text-slate-600 mt-2">Processing file...</p>
            </div>
          )}
        </div>

        {processedData && (
          <div className="bg-white rounded-lg shadow-xl p-8">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-slate-800 flex items-center">
                <CheckCircle2 className="w-6 h-6 text-green-500 mr-2" />
                Processed Data
              </h2>
              <button
                onClick={downloadAll}
                className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-semibold transition-colors"
              >
                <Download className="w-5 h-5" />
                Download All
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-6 rounded-lg border border-blue-200">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-semibold text-blue-900">Bedding</h3>
                  <FileSpreadsheet className="w-5 h-5 text-blue-600" />
                </div>
                <p className="text-3xl font-bold text-blue-700">
                  {processedData.counts.bedding}
                </p>
                <p className="text-sm text-blue-600 mt-1">records</p>
              </div>

              <div className="bg-gradient-to-br from-red-50 to-red-100 p-6 rounded-lg border border-red-200">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-semibold text-red-900">Fault</h3>
                  <FileSpreadsheet className="w-5 h-5 text-red-600" />
                </div>
                <p className="text-3xl font-bold text-red-700">
                  {processedData.counts.fault}
                </p>
                <p className="text-sm text-red-600 mt-1">records</p>
              </div>

              <div className="bg-gradient-to-br from-green-50 to-green-100 p-6 rounded-lg border border-green-200">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-semibold text-green-900">Joint</h3>
                  <FileSpreadsheet className="w-5 h-5 text-green-600" />
                </div>
                <p className="text-3xl font-bold text-green-700">
                  {processedData.counts.joint}
                </p>
                <p className="text-sm text-green-600 mt-1">records</p>
              </div>
            </div>

            <div className="space-y-3">
              <button
                onClick={() => downloadCSV(processedData.bedding, 'bedding.csv')}
                disabled={processedData.counts.bedding === 0}
                className="w-full flex items-center justify-between bg-blue-50 hover:bg-blue-100 disabled:bg-gray-100 disabled:cursor-not-allowed text-blue-900 disabled:text-gray-400 p-4 rounded-lg transition-colors"
              >
                <span className="font-medium">bedding.csv</span>
                <Download className="w-5 h-5" />
              </button>

              <button
                onClick={() => downloadCSV(processedData.fault, 'fault.csv')}
                disabled={processedData.counts.fault === 0}
                className="w-full flex items-center justify-between bg-red-50 hover:bg-red-100 disabled:bg-gray-100 disabled:cursor-not-allowed text-red-900 disabled:text-gray-400 p-4 rounded-lg transition-colors"
              >
                <span className="font-medium">fault.csv</span>
                <Download className="w-5 h-5" />
              </button>

              <button
                onClick={() => downloadCSV(processedData.joint, 'joint.csv')}
                disabled={processedData.counts.joint === 0}
                className="w-full flex items-center justify-between bg-green-50 hover:bg-green-100 disabled:bg-gray-100 disabled:cursor-not-allowed text-green-900 disabled:text-gray-400 p-4 rounded-lg transition-colors"
              >
                <span className="font-medium">joint.csv</span>
                <Download className="w-5 h-5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}