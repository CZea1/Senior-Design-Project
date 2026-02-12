type HealthTrendData = {
  week: string;
  score: number;
};

type HealthTrendChartProps = {
  data: HealthTrendData[];
  selectedTimeRange: '7d' | '30d' | '90d';
  onTimeRangeChange: (range: '7d' | '30d' | '90d') => void;
};

export function HealthTrendChart({ data, selectedTimeRange, onTimeRangeChange }: HealthTrendChartProps) {
  return (
    <div className="bg-white p-6 rounded-lg border border-gray-200 mt-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-semibold text-gray-900 m-0">Overall Health Trend</h2>
        <div className="flex gap-2">
          {(['7d', '30d', '90d'] as const).map(range => (
            <button
              key={range}
              onClick={() => onTimeRangeChange(range)}
              className={`px-3 py-1 text-sm rounded transition-colors ${
                selectedTimeRange === range
                  ? 'bg-green-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {range === '7d' ? '7 Days' : range === '30d' ? '30 Days' : '90 Days'}
            </button>
          ))}
        </div>
      </div>

      <div className="flex items-end justify-around gap-4 h-48">
        {data.map((item, idx) => (
          <div key={idx} className="flex flex-col items-center gap-2 flex-1">
            <div 
              className="w-full bg-green-500 rounded-t flex items-center justify-center text-white font-semibold transition-all hover:bg-green-600"
              style={{ height: `${(item.score / 100) * 160}px` }}
            >
              {item.score}
            </div>
            <div className="text-sm text-gray-600">{item.week}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
