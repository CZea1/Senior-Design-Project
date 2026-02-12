import { useState } from 'react';

type CropIssue = {
  id: number;
  field: string;
  type: 'Weed' | 'Disease' | 'Stress' | 'Nutrient';
  severity: 'Low' | 'Medium' | 'High';
  areaAffectedAcres: number;
  detectedAt: string;
};

type FieldSummary = {
  id: string;
  name: string;
  healthScore: number;
  totalAcres: number;
  stressedAcres: number;
  lastScan: string;
};

export function CropHealthPage() {
  const mockFields: FieldSummary[] = [
    {
      id: 'field-1',
      name: 'North Field',
      healthScore: 82,
      totalAcres: 45,
      stressedAcres: 6,
      lastScan: '2025-11-30 15:20',
    },
    {
      id: 'field-2',
      name: 'South Field',
      healthScore: 68,
      totalAcres: 32,
      stressedAcres: 10,
      lastScan: '2025-11-29 11:05',
    },
  ];

  const mockIssues: CropIssue[] = [
    {
      id: 1,
      field: 'North Field',
      type: 'Weed',
      severity: 'Medium',
      areaAffectedAcres: 2.3,
      detectedAt: '2025-11-30 15:10',
    },
    {
      id: 2,
      field: 'North Field',
      type: 'Stress',
      severity: 'Low',
      areaAffectedAcres: 1.1,
      detectedAt: '2025-11-30 15:05',
    },
    {
      id: 3,
      field: 'South Field',
      type: 'Disease',
      severity: 'High',
      areaAffectedAcres: 3.8,
      detectedAt: '2025-11-29 10:55',
    },
    {
      id: 4,
      field: 'South Field',
      type: 'Weed',
      severity: 'Medium',
      areaAffectedAcres: 2.0,
      detectedAt: '2025-11-29 10:52',
    },
  ];

  const [selectedFieldId, setSelectedFieldId] = useState<string>('field-1');
  const [severityFilter, setSeverityFilter] = useState<'All' | 'Low' | 'Medium' | 'High'>('All');
  const [viewMode, setViewMode] = useState<'overview' | 'table'>('overview');

  const selectedField = mockFields.find((f) => f.id === selectedFieldId)!;

  const filteredIssues = mockIssues.filter((issue) => {
    const matchesField = issue.field === selectedField.name;
    const matchesSeverity = severityFilter === 'All' || issue.severity === severityFilter;
    return matchesField && matchesSeverity;
  });

  return (
    <div className="flex-grow flex bg-gray-50 min-h-screen">
      <div className="p-5 w-full max-w-[1600px] mx-auto">
        {/* Header */}
        <div className="bg-white p-6 rounded-lg border border-gray-200 mb-5">
          <h1 className="text-3xl font-bold text-gray-900 m-0 mb-2">Crop Health Dashboard</h1>
          <p className="text-gray-600 m-0 mb-5">
            Overview of vegetation stress, disease and weed pressure for each field.
          </p>

          <div className="flex flex-wrap gap-4">
            <label className="flex flex-col gap-1">
              <span className="text-sm font-medium text-gray-700">Field</span>
              <select
                value={selectedFieldId}
                onChange={(e) => setSelectedFieldId(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg bg-white text-gray-900"
              >
                {mockFields.map((field) => (
                  <option key={field.id} value={field.id}>
                    {field.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1">
              <span className="text-sm font-medium text-gray-700">Severity Filter</span>
              <select
                value={severityFilter}
                onChange={(e) => setSeverityFilter(e.target.value as any)}
                className="px-3 py-2 border border-gray-300 rounded-lg bg-white text-gray-900"
              >
                <option value="All">All Severities</option>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
            </label>

            <div className="flex flex-col gap-1">
              <span className="text-sm font-medium text-gray-700">View Mode</span>
              <div className="flex border border-gray-300 rounded-lg overflow-hidden">
                <button
                  type="button"
                  onClick={() => setViewMode('overview')}
                  className={`px-4 py-2 text-sm border-0 ${
                    viewMode === 'overview'
                      ? 'bg-green-600 text-white'
                      : 'bg-white text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  Overview
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('table')}
                  className={`px-4 py-2 text-sm border-0 border-l border-gray-300 ${
                    viewMode === 'table'
                      ? 'bg-green-600 text-white'
                      : 'bg-white text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  Table
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-5">
          <div className="bg-white p-5 rounded-lg border border-gray-200">
            <h3 className="text-sm font-medium text-gray-600 m-0 mb-2">Health Score</h3>
            <p 
              className="text-4xl font-bold m-0 mb-1"
              style={{ 
                color: selectedField.healthScore >= 80 ? '#10b981' : selectedField.healthScore >= 60 ? '#f59e0b' : '#ef4444'
              }}
            >
              {selectedField.healthScore}
            </p>
            <p className="text-sm text-gray-500 m-0">0–100 (higher is better)</p>
          </div>

          <div className="bg-white p-5 rounded-lg border border-gray-200">
            <h3 className="text-sm font-medium text-gray-600 m-0 mb-2">Stressed Area</h3>
            <p className="text-4xl font-bold text-gray-900 m-0 mb-1">
              {selectedField.stressedAcres} <span className="text-lg text-gray-500">/ {selectedField.totalAcres} ac</span>
            </p>
            <p className="text-sm text-gray-500 m-0">
              {Math.round((selectedField.stressedAcres / selectedField.totalAcres) * 100)}% of field
            </p>
          </div>

          <div className="bg-white p-5 rounded-lg border border-gray-200">
            <h3 className="text-sm font-medium text-gray-600 m-0 mb-2">Active Issues</h3>
            <p className="text-4xl font-bold text-gray-900 m-0 mb-1">
              {filteredIssues.length}
            </p>
            <p className="text-sm text-gray-500 m-0">After filters</p>
          </div>

          <div className="bg-white p-5 rounded-lg border border-gray-200">
            <h3 className="text-sm font-medium text-gray-600 m-0 mb-2">Last Scan</h3>
            <p className="text-2xl font-semibold text-gray-900 m-0 mb-1">
              {selectedField.lastScan}
            </p>
            <p className="text-sm text-gray-500 m-0">From last drone flight</p>
          </div>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-5">
          {/* Map Panel */}
          <div className="bg-white p-6 rounded-lg border border-gray-200">
            <h2 className="text-xl font-semibold text-gray-900 m-0 mb-4">Field Heatmap</h2>
            <div className="bg-gray-100 rounded-lg p-12 flex items-center justify-center min-h-[300px]">
              <div className="text-center">
                <p className="text-gray-600 mb-4">
                  NDVI / vegetation index heatmap will appear here
                </p>
                <div className="flex justify-center gap-4">
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 rounded" style={{ backgroundColor: '#ef4444' }}></div>
                    <span className="text-sm text-gray-700">Stressed</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 rounded" style={{ backgroundColor: '#f59e0b' }}></div>
                    <span className="text-sm text-gray-700">Moderate</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 rounded" style={{ backgroundColor: '#10b981' }}></div>
                    <span className="text-sm text-gray-700">Healthy</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Issues Panel */}
          <div className="bg-white p-6 rounded-lg border border-gray-200">
            <h2 className="text-xl font-semibold text-gray-900 m-0 mb-4">Detected Issues</h2>

            {filteredIssues.length === 0 ? (
              <p className="text-center text-gray-500 py-8">
                No issues matching current filters.
              </p>
            ) : viewMode === 'table' ? (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="text-left p-3 font-medium text-gray-700">Type</th>
                      <th className="text-left p-3 font-medium text-gray-700">Severity</th>
                      <th className="text-left p-3 font-medium text-gray-700">Area (ac)</th>
                      <th className="text-left p-3 font-medium text-gray-700">Detected</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredIssues.map((issue) => (
                      <tr key={issue.id} className="border-b border-gray-100">
                        <td className="p-3 text-gray-900">{issue.type}</td>
                        <td className="p-3">
                          <span 
                            className="px-2 py-1 rounded text-xs font-medium"
                            style={{
                              backgroundColor: issue.severity === 'High' ? '#fee2e2' : issue.severity === 'Medium' ? '#fef3c7' : '#d1fae5',
                              color: issue.severity === 'High' ? '#991b1b' : issue.severity === 'Medium' ? '#92400e' : '#065f46'
                            }}
                          >
                            {issue.severity}
                          </span>
                        </td>
                        <td className="p-3 text-gray-900">{issue.areaAffectedAcres.toFixed(1)}</td>
                        <td className="p-3 text-gray-600">{issue.detectedAt}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                {filteredIssues.map((issue) => (
                  <div key={issue.id} className="border border-gray-200 rounded-lg p-3">
                    <div className="flex justify-between items-start mb-2">
                      <span className="font-medium text-gray-900">{issue.type}</span>
                      <span 
                        className="px-2 py-1 rounded text-xs font-medium"
                        style={{
                          backgroundColor: issue.severity === 'High' ? '#fee2e2' : issue.severity === 'Medium' ? '#fef3c7' : '#d1fae5',
                          color: issue.severity === 'High' ? '#991b1b' : issue.severity === 'Medium' ? '#92400e' : '#065f46'
                        }}
                      >
                        {issue.severity}
                      </span>
                    </div>
                    <p className="text-sm text-gray-700 m-0 mb-1">
                      Area affected: <strong>{issue.areaAffectedAcres.toFixed(1)} ac</strong>
                    </p>
                    <p className="text-sm text-gray-600 m-0">
                      Detected: {issue.detectedAt}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Health Trend */}
        <div className="bg-white p-6 rounded-lg border border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900 m-0 mb-2">Health Trend</h2>
          <p className="text-gray-600 mb-4">
            Historical health score progression for {selectedField.name}
          </p>
          <div className="bg-gray-100 rounded-lg p-12 text-center text-gray-600">
            <p>Chart will display health score trends from previous flights</p>
          </div>
        </div>
      </div>
    </div>
  );
}
