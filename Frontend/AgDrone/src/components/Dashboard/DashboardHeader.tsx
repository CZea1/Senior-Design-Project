export function DashboardHeader() {
  return (
    <div className="mb-6">
      <div className="flex justify-between items-center mb-2">
        <h1 className="text-3xl font-bold text-gray-900 m-0">AgriDrone Dashboard</h1>
        <div className="flex gap-2">
          <button className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors">
            Schedule Flight
          </button>
          <button className="px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors">
            Generate Report
          </button>
        </div>
      </div>
      <p className="text-gray-600 m-0">
        Welcome back! Here's the latest overview of your fields and drone activities.
      </p>
    </div>
  );
}