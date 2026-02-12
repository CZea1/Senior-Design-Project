type MetricsGridProps = {
  metrics: {
    totalAcres: number;
    fieldsMonitored: number;
    avgHealthScore: number;
    activeIssues: number;
    lastFlight: string;
    nextFlight: string;
  };
};

export function MetricsGrid({ metrics }: MetricsGridProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      <div className="bg-white p-5 rounded-lg border border-gray-200">
        <div className="text-sm text-gray-600 mb-2">Average Health Score</div>
        <div 
          className="text-4xl font-bold mb-1"
          style={{ color: metrics.avgHealthScore >= 80 ? '#10b981' : '#f59e0b' }}
        >
          {metrics.avgHealthScore}
        </div>
        <div className="text-sm text-gray-500">Issues requiring attention</div>
      </div>

      <div className="bg-white p-5 rounded-lg border border-gray-200">
        <div className="text-sm text-gray-600 mb-2">Total Monitored</div>
        <div className="text-4xl font-bold text-gray-900 mb-1">
          {metrics.totalAcres} <span className="text-lg text-gray-500">acres</span>
        </div>
        <div className="text-sm text-gray-500">{metrics.fieldsMonitored} fields active</div>
      </div>

      <div className="bg-white p-5 rounded-lg border border-gray-200">
        <div className="text-sm text-gray-600 mb-2">Active Issues</div>
        <div 
          className="text-4xl font-bold mb-1"
          style={{ color: metrics.activeIssues > 5 ? '#ef4444' : '#111827' }}
        >
          {metrics.activeIssues}
        </div>
        <div className="text-sm text-gray-500">Require attention</div>
      </div>

      <div className="bg-white p-5 rounded-lg border border-gray-200">
        <div className="text-sm text-gray-600 mb-2">Next Flight</div>
        <div className="text-2xl font-semibold text-gray-900 mb-1">
          {metrics.nextFlight}
        </div>
        <div className="text-sm text-gray-500">Last: {metrics.lastFlight}</div>
      </div>
    </div>
  );
}
