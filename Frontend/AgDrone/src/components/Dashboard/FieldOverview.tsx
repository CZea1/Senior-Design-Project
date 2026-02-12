import { Link } from 'react-router';

type Field = {
  id: string;
  name: string;
  acres: number;
  healthScore: number;
  stressedAcres: number;
  lastScan: string;
  trend: 'up' | 'down' | 'stable';
};

type FieldOverviewProps = {
  fields: Field[];
};

export function FieldOverview({ fields }: FieldOverviewProps) {
  return (
    <div className="bg-white p-6 rounded-lg border border-gray-200">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold text-gray-900 m-0">Field Overview</h2>
        <Link to="/cropHealth" className="text-sm text-green-600 hover:text-green-700 no-underline">
          Manage Fields →
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {fields.map((field) => (
          <Link
            key={field.id}
            to="/cropHealth"
            className="block bg-gray-50 p-4 rounded-lg border border-gray-200 no-underline transition-all hover:shadow-md hover:-translate-y-0.5"
          >
            <div className="flex justify-between items-start mb-3">
              <div>
                <h3 className="text-base font-semibold text-gray-900 m-0 mb-1">{field.name}</h3>
                <p className="text-sm text-gray-600 m-0">{field.acres} acres</p>
              </div>
              <div className="text-2xl">
                {field.trend === 'up' ? '📈' : field.trend === 'down' ? '📉' : '➡️'}
              </div>
            </div>

            <div className="mb-3">
              <div className="flex justify-between items-center mb-1">
                <span className="text-sm text-gray-600">Health Score</span>
                <span 
                  className="text-lg font-bold"
                  style={{ 
                    color: field.healthScore >= 80 ? '#10b981' : field.healthScore >= 60 ? '#f59e0b' : '#ef4444'
                  }}
                >
                  {field.healthScore}
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="h-2 rounded-full transition-all"
                  style={{
                    width: `${field.healthScore}%`,
                    backgroundColor: field.healthScore >= 80 ? '#10b981' : field.healthScore >= 60 ? '#f59e0b' : '#ef4444'
                  }}
                ></div>
              </div>
            </div>

            <div className="flex justify-between text-xs text-gray-600">
              <span>Stressed: {field.stressedAcres} ac</span>
              <span>Last scan: {field.lastScan}</span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
