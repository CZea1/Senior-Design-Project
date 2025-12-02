import { FormEvent, useEffect, useState } from 'react'
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';

//CSS files
import './css/App.css'

//custom HTML types
import Button from './Button'

// Image assets
import flightPath from './assets/flightPath.jpg'
import cropHealth from './assets/cropHealth.jpg'
import flightData from './assets/flightData.jpg'
import cropPicture1 from './assets/cropPicture1.jpg'
import androidLogo from './assets/android.webp'

// API functions
import api from './functions/APIRequests.ts';

function App() {
  return (
    <div className='routing'>
    <BrowserRouter> {
    <>
    {/* Nav bar */}
    <nav>
      <Link to="/">Home</Link> |{" "}
      <Link to="/login">Login</Link> |{" "}
      <Link to="/flightPath">Flight Path</Link> |{" "}
      <Link to="/cropHealth">Crop Health</Link> |{" "}
      <Link to="/flightData">Flight Data</Link> |{" "}
      <Link to="/cropPictures">Crop Pictures</Link>
    </nav>

    {/* Nav routes */}
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/login" element={<Login />} />
      <Route path="/flightPath" element={<FlightPath />} />
      <Route path="/cropHealth" element={<CropHealth />} />
      <Route path="/flightData" element={<FlightData />} />
      <Route path="/cropPictures" element={<CropPictures />} />
    </Routes>
    </>
    } </BrowserRouter>
    </div>
  );
}

export default App;

function HomePage() {
  return (
    <>
    <img src={androidLogo} className="androidLogo" alt="Android logo" />

    <h2>The Bot did not think about his motors turning on before he tried turning them on. Don't be like The Bot</h2>

    <h1> <strong>AgDrone Control Panel </strong></h1>

    <span className="frontPageDataContainer">
      <Link to="/flightPath">
        <img src={flightPath} className="flightPath" alt="Flight Path" />
      </Link>

      <Link to="/cropHealth">
        <img src={cropHealth} className="cropHealth" alt="Crop Health Warnings" />
      </Link>
    </span>

    <span className="frontPageDataContainer">
      <Link to="/cropPictures">
        <img src={cropPicture1} id="cropPicture" alt="Crop Pictures" />
      </Link>

      <Link to="/flightData">
        <img src={flightData} className="flightData" alt="Flight Data" />
      </Link>
    </span>

    <div style={{marginBottom: "40px"}}></div>
    </>
  );
}

function Login() {
  return (
    <>
    <h1>Login page</h1>
    <form method="POST" onSubmit={submitUsernamePassword}>
      <div className="usernamePassword" style={{marginBottom: "4px"}}>
      <label>
        <input name="username" placeholder="Username" />
        <br></br>
        <input type="password" name="password" placeholder="Password" />
        <br></br>
      </label>
      </div>

      <Button size="medium" onClick={() => {}}>
        Submit
      </Button>

    </form>
    </>
  );

  function submitUsernamePassword(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
  }
}

function FlightPath() {
  return (
    <>
    <h1>Flight Path Page</h1>
    </>
  );
}

type CropIssue = {
  id: number;
  field: string;
  type: 'Weed' | 'Disease' | 'Stress' | 'Nutrient';
  severity: 'Low' | 'Medium' | 'High';
  areaAffectedAcres: number;
  detectedAt: string; // readable for now
};

type FieldSummary = {
  id: string;
  name: string;
  healthScore: number; // 0–100
  totalAcres: number;
  stressedAcres: number;
  lastScan: string;
};

function CropHealth() {
  // -MOCK DATA- (replace with API or model later)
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

  const healthData = [
    { date: "Week 1", ndvi: 0.45, health: 65 },
    { date: "Week 2", ndvi: 0.52, health: 72 },
    { date: "Week 3", ndvi: 0.61, health: 78 },
    { date: "Week 4", ndvi: 0.68, health: 82 },
    { date: "Week 5", ndvi: 0.75, health: 88 },
    { date: "Week 6", ndvi: 0.78, health: 92 },
  ];

  // -STATE-
  const [selectedFieldId, setSelectedFieldId] = useState<string>('field-1');
  const [severityFilter, setSeverityFilter] = useState<'All' | 'Low' | 'Medium' | 'High'>('All');
  const [viewMode, setViewMode] = useState<'overview' | 'table'>('overview');

  const selectedField = mockFields.find((f) => f.id === selectedFieldId)!;

  const filteredIssues = mockIssues.filter((issue) => {
    const matchesField = issue.field === selectedField.name;
    const matchesSeverity = severityFilter === 'All' || issue.severity === severityFilter;
    return matchesField && matchesSeverity;
  });

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'High': return 'bg-red-100 text-red-800 border-red-300';
      case 'Medium': return 'bg-yellow-100 text-yellow-800 border-yellow-300';
      case 'Low': return 'bg-green-100 text-green-800 border-green-300';
      default: return 'bg-gray-100 text-gray-800 border-gray-300';
    }
  };

  const getHealthScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  return (
    <div style={{ padding: '20px', width: '100%', minHeight: '100vh', backgroundColor: '#f9fafb', boxSizing: 'border-box' }}>      
    {/* Header */}
      <div style={{ 
        backgroundColor: 'white', 
        padding: '24px', 
        borderRadius: '12px', 
        marginBottom: '20px',
        boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
      }}>
        <h1 style={{ margin: '0 0 8px 0', color: '#111827' }}>Crop Health Dashboard</h1>
        <p style={{ margin: '0 0 20px 0', color: '#6b7280' }}>
          Overview of vegetation stress, disease and weed pressure for each field.
        </p>

        <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', alignItems: 'center' }}>
          <label style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <span style={{ fontSize: '14px', color: '#374151' }}>Field</span>
            <select
              value={selectedFieldId}
              onChange={(e) => setSelectedFieldId(e.target.value)}
              style={{
                padding: '8px 12px',
                borderRadius: '6px',
                border: '1px solid #d1d5db',
                backgroundColor: 'white',
                fontSize: '14px'
              }}
            >
              {mockFields.map((field) => (
                <option key={field.id} value={field.id}>
                  {field.name}
                </option>
              ))}
            </select>
          </label>

          <label style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <span style={{ fontSize: '14px', color: '#374151' }}>Severity Filter</span>
            <select
              value={severityFilter}
              onChange={(e) => setSeverityFilter(e.target.value as any)}
              style={{
                padding: '8px 12px',
                borderRadius: '6px',
                border: '1px solid #d1d5db',
                backgroundColor: 'white',
                fontSize: '14px'
              }}
            >
              <option value="All">All Severities</option>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>
          </label>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <span style={{ fontSize: '14px', color: '#374151' }}>View Mode</span>
            <div style={{ display: 'flex', gap: '0', borderRadius: '6px', overflow: 'hidden', border: '1px solid #d1d5db' }}>
              <button
                type="button"
                onClick={() => setViewMode('overview')}
                style={{
                  padding: '8px 16px',
                  border: 'none',
                  backgroundColor: viewMode === 'overview' ? '#10b981' : 'white',
                  color: viewMode === 'overview' ? 'white' : '#374151',
                  cursor: 'pointer',
                  fontSize: '14px',
                  borderRight: '1px solid #d1d5db'
                }}
              >
                Overview
              </button>
              <button
                type="button"
                onClick={() => setViewMode('table')}
                style={{
                  padding: '8px 16px',
                  border: 'none',
                  backgroundColor: viewMode === 'table' ? '#10b981' : 'white',
                  color: viewMode === 'table' ? 'white' : '#374151',
                  cursor: 'pointer',
                  fontSize: '14px'
                }}
              >
                Table
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      <div style={{ 
        display: 'grid', 
        gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', 
        gap: '16px',
        marginBottom: '20px'
      }}>
        <div style={{ 
          backgroundColor: 'white', 
          padding: '20px', 
          borderRadius: '12px',
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
        }}>
          <h3 style={{ margin: '0 0 12px 0', fontSize: '14px', color: '#6b7280' }}>Health Score</h3>
          <p style={{ 
            margin: '0 0 4px 0', 
            fontSize: '36px', 
            fontWeight: 'bold',
            color: selectedField.healthScore >= 80 ? '#10b981' : selectedField.healthScore >= 60 ? '#f59e0b' : '#ef4444'
          }}>
            {selectedField.healthScore}
          </p>
          <p style={{ margin: '0', fontSize: '12px', color: '#9ca3af' }}>0–100 (higher is better)</p>
        </div>

        <div style={{ 
          backgroundColor: 'white', 
          padding: '20px', 
          borderRadius: '12px',
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
        }}>
          <h3 style={{ margin: '0 0 12px 0', fontSize: '14px', color: '#6b7280' }}>Stressed Area</h3>
          <p style={{ margin: '0 0 4px 0', fontSize: '36px', fontWeight: 'bold', color: '#111827' }}>
            {selectedField.stressedAcres} <span style={{ fontSize: '18px', color: '#6b7280' }}>/ {selectedField.totalAcres} ac</span>
          </p>
          <p style={{ margin: '0', fontSize: '12px', color: '#9ca3af' }}>
            {Math.round((selectedField.stressedAcres / selectedField.totalAcres) * 100)}% of field
          </p>
        </div>

        <div style={{ 
          backgroundColor: 'white', 
          padding: '20px', 
          borderRadius: '12px',
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
        }}>
          <h3 style={{ margin: '0 0 12px 0', fontSize: '14px', color: '#6b7280' }}>Active Issues</h3>
          <p style={{ margin: '0 0 4px 0', fontSize: '36px', fontWeight: 'bold', color: '#111827' }}>
            {filteredIssues.length}
          </p>
          <p style={{ margin: '0', fontSize: '12px', color: '#9ca3af' }}>After filters</p>
        </div>

        <div style={{ 
          backgroundColor: 'white', 
          padding: '20px', 
          borderRadius: '12px',
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
        }}>
          <h3 style={{ margin: '0 0 12px 0', fontSize: '14px', color: '#6b7280' }}>Last Scan</h3>
          <p style={{ margin: '0 0 4px 0', fontSize: '20px', fontWeight: 'bold', color: '#111827' }}>
            {selectedField.lastScan}
          </p>
          <p style={{ margin: '0', fontSize: '12px', color: '#9ca3af' }}>From last drone flight</p>
        </div>
      </div>

      {/* Main Content */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>
        {/* Map Panel */}
        <div style={{ 
          backgroundColor: 'white', 
          padding: '24px', 
          borderRadius: '12px',
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
        }}>
          <h2 style={{ margin: '0 0 16px 0', color: '#111827' }}>Field Heatmap</h2>
          <div style={{ 
            backgroundColor: '#f3f4f6', 
            borderRadius: '8px', 
            padding: '40px', 
            textAlign: 'center',
            minHeight: '300px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <div>
              <p style={{ color: '#6b7280', margin: '0 0 12px 0' }}>
                NDVI / vegetation index heatmap will appear here
              </p>
              <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', marginTop: '16px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <div style={{ width: '20px', height: '20px', backgroundColor: '#ef4444', borderRadius: '4px' }}></div>
                  <span style={{ fontSize: '12px', color: '#6b7280' }}>Stressed</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <div style={{ width: '20px', height: '20px', backgroundColor: '#f59e0b', borderRadius: '4px' }}></div>
                  <span style={{ fontSize: '12px', color: '#6b7280' }}>Moderate</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <div style={{ width: '20px', height: '20px', backgroundColor: '#10b981', borderRadius: '4px' }}></div>
                  <span style={{ fontSize: '12px', color: '#6b7280' }}>Healthy</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Issues Panel */}
        <div style={{ 
          backgroundColor: 'white', 
          padding: '24px', 
          borderRadius: '12px',
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
        }}>
          <h2 style={{ margin: '0 0 16px 0', color: '#111827' }}>Detected Issues</h2>

          {filteredIssues.length === 0 ? (
            <p style={{ color: '#9ca3af', textAlign: 'center', padding: '40px 0' }}>
              No issues matching current filters.
            </p>
          ) : viewMode === 'table' ? (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ borderBottom: '2px solid #e5e7eb' }}>
                    <th style={{ padding: '12px 8px', textAlign: 'left', color: '#6b7280', fontSize: '14px' }}>Type</th>
                    <th style={{ padding: '12px 8px', textAlign: 'left', color: '#6b7280', fontSize: '14px' }}>Severity</th>
                    <th style={{ padding: '12px 8px', textAlign: 'left', color: '#6b7280', fontSize: '14px' }}>Area (ac)</th>
                    <th style={{ padding: '12px 8px', textAlign: 'left', color: '#6b7280', fontSize: '14px' }}>Detected</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredIssues.map((issue) => (
                    <tr key={issue.id} style={{ borderBottom: '1px solid #e5e7eb' }}>
                      <td style={{ padding: '12px 8px', color: '#111827' }}>{issue.type}</td>
                      <td style={{ padding: '12px 8px' }}>
                        <span style={{
                          padding: '4px 12px',
                          borderRadius: '12px',
                          fontSize: '12px',
                          fontWeight: '500',
                          backgroundColor: issue.severity === 'High' ? '#fee2e2' : issue.severity === 'Medium' ? '#fef3c7' : '#d1fae5',
                          color: issue.severity === 'High' ? '#991b1b' : issue.severity === 'Medium' ? '#92400e' : '#065f46'
                        }}>
                          {issue.severity}
                        </span>
                      </td>
                      <td style={{ padding: '12px 8px', color: '#111827' }}>{issue.areaAffectedAcres.toFixed(1)}</td>
                      <td style={{ padding: '12px 8px', color: '#6b7280', fontSize: '14px' }}>{issue.detectedAt}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {filteredIssues.map((issue) => (
                <div key={issue.id} style={{
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px',
                  padding: '16px',
                  backgroundColor: '#fafafa'
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                    <span style={{ fontWeight: '600', color: '#111827' }}>{issue.type}</span>
                    <span style={{
                      padding: '4px 12px',
                      borderRadius: '12px',
                      fontSize: '12px',
                      fontWeight: '500',
                      backgroundColor: issue.severity === 'High' ? '#fee2e2' : issue.severity === 'Medium' ? '#fef3c7' : '#d1fae5',
                      color: issue.severity === 'High' ? '#991b1b' : issue.severity === 'Medium' ? '#92400e' : '#065f46'
                    }}>
                      {issue.severity}
                    </span>
                  </div>
                  <p style={{ margin: '4px 0', fontSize: '14px', color: '#6b7280' }}>
                    Area affected: <strong style={{ color: '#111827' }}>{issue.areaAffectedAcres.toFixed(1)} ac</strong>
                  </p>
                  <p style={{ margin: '4px 0', fontSize: '14px', color: '#6b7280' }}>
                    Detected: {issue.detectedAt}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Health Trend */}
      <div style={{ 
        backgroundColor: 'white', 
        padding: '24px', 
        borderRadius: '12px',
        boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
      }}>
        <h2 style={{ margin: '0 0 8px 0', color: '#111827' }}>Health Trend</h2>
        <p style={{ margin: '0 0 16px 0', color: '#6b7280', fontSize: '14px' }}>
          Historical health score progression for {selectedField.name}
        </p>
        <div style={{ 
          backgroundColor: '#f9fafb', 
          borderRadius: '8px', 
          padding: '40px', 
          textAlign: 'center',
          minHeight: '200px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}>
          <p style={{ color: '#6b7280' }}>
            Chart will display health score trends from previous flights
          </p>
        </div>
      </div>
    </div>
  );
}

function FlightData() {
  const [flightDataState, setFlightDataState] = useState<any>();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    let mounted = true;
    api.GETTestEntry()
      .then((data) => {
        if (mounted) setFlightDataState(data);
      })
      .catch((err) => {
        if (mounted) setError(String(err));
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, []);
  return (
  <>
    <h1>Flight Data Page</h1>

    <div className='flightData'>
      <h2>Flight 1</h2>
      {loading && <p>Loading...</p>}
      {!loading && error && <p>Error: {error}</p>}
      {!loading && !error && flightDataState && <p>{ flightDataState }</p>}
    </div>
    </>
  );
}

function CropPictures() {
  return (
    <>
    <h1>Crop Pictures Page</h1>
    </>
  );
}