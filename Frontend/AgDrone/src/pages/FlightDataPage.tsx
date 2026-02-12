import { useState } from "react"; //no need to work on this page until API integration is ready

export function FlightDataPage() {
  const [flightDataState, setFlightDataState] =
    useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);

  // API call would go here when APIRequests.ts is available
  // useEffect(() => {
  //   let mounted = true;
  //   api.GETTestEntry()
  //     .then((data) => {
  //       if (mounted) setFlightDataState(data);
  //     })
  //     .catch((err) => {
  //       if (mounted) setError(String(err));
  //     })
  //     .finally(() => {
  //       if (mounted) setLoading(false);
  //     });
  //   return () => {
  //     mounted = false;
  //   };
  // }, []);

  return (
    <div className="flex-grow bg-gray-50 min-h-screen p-6">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">
          Flight Data Page
        </h1>

        <div className="bg-white p-6 rounded-lg border border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">
            Flight 1
          </h2>
          {loading && (
            <p className="text-gray-600">Loading...</p>
          )}
          {!loading && error && (
            <p className="text-red-600">Error: {error}</p>
          )}
          {!loading && !error && flightDataState && (
            <pre className="bg-gray-50 p-4 rounded text-sm overflow-auto">
              {JSON.stringify(flightDataState, null, 2)}
            </pre>
          )}
          {!loading && !error && !flightDataState && (
            <p className="text-gray-600">
              No flight data available. API integration pending.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}