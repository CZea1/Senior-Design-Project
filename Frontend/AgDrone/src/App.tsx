import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom';
import {signIn} from './functions/authentication.ts';

//CSS files
import './css/App.css'

// Image assets
// import flightPath from './assets/flightPath.jpg'
// import cropHealth from './assets/cropHealth.jpg'
// import flightData from './assets/flightData.jpg'
// import cropPicture1 from './assets/cropPicture1.jpg'
// import androidLogo from './assets/android.webp'

// API functions
import api from './functions/APIRequests.ts';
import Carousel from './fancy_animations/carousel.tsx';

function App() {
  return (
    <div className='routing'>
          {/* Nav bar */}
          <nav>
            <Link to="/">Home</Link> |{" "}
            <Link to="/flightPath">Flight Path</Link> |{" "}
            <Link to="/cropHealth">Crop Health</Link> |{" "}
            <Link to="/flightData">Flight Data</Link> |{" "}
            <Link to="/cropPictures">Crop Pictures</Link>
            <br />
            <Link to="/login">Login</Link>
          </nav>
    </div>
  );
}

export default App;

export function HomePage() {

  const [selectedTimeRange, setSelectedTimeRange] = useState<'7d' | '30d' | '90d'>('30d');

  // Mock data - replace with API calls later
  const overallMetrics = {
    totalAcres: 120,
    fieldsMonitored: 4,
    avgHealthScore: 78,
    activeIssues: 7,
    lastFlight: '2025-11-30',
    nextFlight: '2025-12-03'
  };

   const criticalAlerts = [
    { id: 1, field: 'South Field', type: 'Disease', severity: 'High', message: 'Fungal infection detected in 3.8 acres', time: '2 hours ago' },
    { id: 2, field: 'East Field', type: 'Irrigation', severity: 'Medium', message: 'Water stress detected in northeast corner', time: '5 hours ago' },
    { id: 3, field: 'North Field', type: 'Pest', severity: 'Medium', message: 'Increased insect activity observed', time: '1 day ago' },
  ];

  const fieldSummaries = [
    { id: 'field-1', name: 'North Field', acres: 45, healthScore: 82, stressedAcres: 6, lastScan: '11/30', trend: 'up' },
    { id: 'field-2', name: 'South Field', acres: 32, healthScore: 68, stressedAcres: 10, lastScan: '11/29', trend: 'down' },
    { id: 'field-3', name: 'East Field', acres: 28, healthScore: 85, stressedAcres: 3, lastScan: '11/30', trend: 'up' },
    { id: 'field-4', name: 'West Field', acres: 15, healthScore: 91, stressedAcres: 1, lastScan: '11/30', trend: 'stable' },
  ];

  const recentActivity = [
    { id: 1, type: 'flight', message: 'Drone flight completed over North Field', time: '2025-11-30 15:20', icon: '✈️' },
    { id: 2, type: 'alert', message: 'High severity disease detected in South Field', time: '2025-11-30 14:45', icon: '⚠️' },
    { id: 3, type: 'flight', message: 'Drone flight completed over East Field', time: '2025-11-29 11:05', icon: '📊' },
    { id: 4, type: 'report', message: 'Weekly health report generated', time: '2025-11-29 10:30', icon: '✈️' },
    { id: 5, type: 'system', message: 'Drone maintenance scheduled', time: '2025-11-28 16:15', icon: '🔧' },
  ]

  const recommendations = [
    { id: 1, priority: 'High', action: 'Apply fungicide to South Field affected areas', field: 'South Field' },
    { id: 2, priority: 'Medium', action: 'Increase irrigation system in East Field northease zone', field: 'East Field' },
    { id: 3, priority: 'Low', action: 'Monitor pest activity in North Field', field: 'North Field' },
  ];

  const weatherData = {
    current: { temp: 72, condition: 'Partially Cloudy', humidity: 45, windSpeed: 8 },
    forecast: [
      { day: 'Mon', high: 75, low: 55, condition: 'Sunny', windspeed: 8 },
      { day: 'Tue', high: 78, low: 57, condition: 'Partially Cloudy', windspeed: 10 },
      { day: 'Wed', high: 80, low: 60, condition: 'Rain', windspeed: 12 },
      { day: 'Thu', high: 77, low: 58, condition: 'Sunny', windspeed: 7 },
      { day: 'Fri', high: 74, low: 54, condition: 'Cloudy', windspeed: 9 },
    ]
  };

  const healthTrendData = [
    { week: 'Week 1', score: 65 },
    { week: 'Week 2', score: 72 },
    { week: 'Week 3', score: 78 },
    { week: 'Week 4', score: 78 },
  ];

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'High': return { bg: '#fee2e2', color: '#991b1b', border: '#fca5a5' };
      case 'Medium': return { bg: '#fef3c7', color: '#92400e', border: '#fcd34d' };
      case 'Low': return { bg: '#d1fae5', color: '#065f46', border: '#6ee7b7' };
      default: return { bg: '#f3f4f6', color: '#374151', border: '#d1d5db' };
    }
  };

  const upcomingTasks = [
    { 
      id: 1, 
      task: 'Apply fungicide treatment', 
      field: 'South Field', 
      date: '2025-12-05', 
      time: '08:00 AM',
      type: 'Treatment',
      status: 'Scheduled'
    },
    { 
      id: 2, 
      task: 'Drone flight inspection', 
      field: 'North Field', 
      date: '2025-12-03', 
      time: '10:30 AM',
      type: 'Flight',
      status: 'Scheduled'
    },
    { 
      id: 3, 
      task: 'Irrigation system maintenance', 
      field: 'East Field', 
      date: '2025-12-04', 
      time: '02:00 PM',
      type: 'Maintenance',
      status: 'Pending'
    },
    { 
      id: 4, 
      task: 'Soil sampling', 
      field: 'West Field', 
      date: '2025-12-07', 
      time: '09:00 AM',
      type: 'Inspection',
      status: 'Scheduled'
    },
    { 
      id: 5, 
      task: 'Fertilizer application', 
      field: 'North Field', 
      date: '2025-12-06', 
      time: '11:00 AM',
      type: 'Treatment',
      status: 'Scheduled'
    },
  ];
  
  const getTaskTypeColor = (type: string) => {
  switch (type) {
    case 'Treatment': return { bg: '#dbeafe', icon: '💊', color: '#1e40af' };
    case 'Flight': return { bg: '#e0e7ff', icon: '✈️', color: '#4338ca' };
    case 'Maintenance': return { bg: '#fef3c7', icon: '🔧', color: '#92400e' };
    case 'Inspection': return { bg: '#d1fae5', icon: '🔍', color: '#065f46' };
    default: return { bg: '#f3f4f6', icon: '📋', color: '#374151' };
  }
};
  
  return (
  <div style={{ flexGrow: 1, display: 'flex', flexDirection: 'column' }}> {/* <-- NEW WRAPPER */}
    <div style ={{
      width: "100%",  
      backgroundColor: "#f9fafb", 
      padding: "20px", 
      boxSizing: "border-box"}}>
      <div style={{ maxWidth: '1600px', margin: '0 auto'}}>

        {/*Header*/}
        <div style={{ marginBottom: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <h1 style={{ margin: 0, color: '#111827' }}>AgriDrone Dashboard</h1>
            <div style={{display:'flex', gap:'8px'}}>
              <button style={{
                padding: '10px 20px',
                backgroundColor: '#10b981',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
                fontWeight: '500'
              }}>
                Schedule Flight
              </button>
              <button style={{
                padding: '10px 20px',
                backgroundColor: 'white',
                color: '#374151',
                border: '1px solid #d1d5db',
                borderRadius: '8px',
                cursor: 'pointer',
                fontWeight: '500'
              }}>
                Generate Report
              </button>
            </div>
        </div>
      <p style={{ margin: '0', color: '#6b7280' }}>Welcome back! Here's the latest overview of your fields and drone activities.</p>
      </div>

      {/* Overview Metrics */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: '16px',
        marginBottom: '24px'
      }}>
        <div style={{
          backgroundColor: 'white',
          padding: '20px',
          borderRadius: '12px',
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
        }}>
          <div style={{ fontSize: '14px', color: '#6b7280', marginBottom: '8px' }}>Average Health Score</div>
          <div style={{ fontSize: '32px', fontWeight: 'bold', color: overallMetrics.avgHealthScore >= 80 ? '#10b981' : '#f59e0b', marginBottom: '4px' }}>
            {overallMetrics.avgHealthScore}
            </div>
            <div style={{ fontSize: '12px', color: '#9ca3af' }}>Issues requiring attention</div>
            </div>

            <div style={{ 
              backgroundColor: 'white',
              padding: '20px',
              borderRadius: '12px',
              boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
              }}>
          <div style={{ fontSize: '14px', color: '#6b7280', marginBottom: '8px' }}>Total Monitored</div>
          <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#111827', marginBottom: '4px' }}>
            {overallMetrics.totalAcres} <span style={{ fontSize: '16px', color: '#6b7280' }}>acres</span>
        </div>
        <div style={{ fontSize: '12px', color: '#9ca3af' }}>{overallMetrics.fieldsMonitored} fields active</div>
      </div>
      <div style={{
            backgroundColor: 'white',
            padding: '20px',
            borderRadius: '12px',
            boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
          }}>
            <div style={{ fontSize: '14px', color: '#6b7280', marginBottom: '8px' }}>Active Issues</div>
            <div style={{ fontSize: '32px', fontWeight: 'bold', color: overallMetrics.activeIssues > 5 ? '#ef4444' : '#111827', marginBottom: '4px' }}>
              {overallMetrics.activeIssues}
            </div>
            <div style={{ fontSize: '12px', color: '#9ca3af' }}>Require attention</div>
          </div>

          <div style={{
            backgroundColor: 'white',
            padding: '20px',
            borderRadius: '12px',
            boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
          }}>
            <div style={{ fontSize: '14px', color: '#6b7280', marginBottom: '8px' }}>Next Flight</div>
            <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#111827', marginBottom: '4px' }}>
              {overallMetrics.nextFlight}
            </div>
            <div style={{ fontSize: '12px', color: '#9ca3af' }}>Last: {overallMetrics.lastFlight}</div>
          </div>
        </div>

    {/* Main Content Grid */}
    <div style={{display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '20px', marginBottom: '20px'}}>
      
      {/* Left Column */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      
        {/* Critical Alerts */}
        <div style={{ 
          backgroundColor: 'white', 
          padding: '24px',
          borderRadius: '12px',
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h2 style={{ margin: 0, color: '#111827' }}>Critical Alerts</h2>
            <Link to="/cropHealth" style={{ fontSize: '14px', color: '#10b981', textDecoration: 'none' }}>View All →</Link>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {criticalAlerts.map(alert => {
              const severityStyle = getSeverityColor(alert.severity);
              return (
                <div key={alert.id} style={{ 
                    padding: '16px',
                    border: `1px solid ${severityStyle.border}`,
                    borderRadius: '8px',
                    backgroundColor: severityStyle.bg,
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'start'
                  }}>
                  <div style={{flex: 1}}>
                    <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginBottom: '4px' }}>
                      <span style={{fontWeight: '600', color: '#111827'}}>{alert.field}</span>
                      <span style={{
                        padding: '2px 8px',
                        borderRadius: '4px',
                        fontSize: '11px',
                        fontWeight: '500',
                        backgroundColor: 'white',
                        color: severityStyle.color,
                      }}>
                        {alert.severity}
                      </span>
                      </div>
                      <p style={{ margin: '4px 0', fontSize: '14px', color: '#374151' }}>{alert.message}</p>
                      <p style={{ margin: '4px 0', fontSize: '12px', color: '#6b7280' }}>{alert.time}</p>
                      </div>
                      <button style={{
                        padding: '6px 12px',
                        backgroundColor: 'white',
                        border: `1px solid #d1d5db`,
                        borderRadius: '6px',
                        cursor: 'pointer',
                        fontSize: '13px',
                        color: '#374151' 
                      }}>
                        View
                      </button>
                    </div>
                    );
                  })}
                </div>
              </div>

           {/* Field Summary Cards */}
            <div style={{
              backgroundColor: 'white',
              padding: '24px',
              borderRadius: '12px',
              boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                <h2 style={{ margin: 0, color: '#111827' }}>Field Overview</h2>
                <Link to="/cropHealth" style={{ fontSize: '14px', color: '#10b981', textDecoration: 'none' }}>Manage Fields →</Link>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '16px' }}>
                {fieldSummaries.map((field) => (
                  <Link
                    key={field.id}
                    to="/cropHealth"
                    style={{
                      textDecoration: "none",
                      border: '1px solid #e5e7eb',
                      borderRadius: '8px',
                      padding: '16px',
                      backgroundColor: '#fafafa',
                      transition: 'all 0.2s',
                      cursor: 'pointer'
                    }} 
                    onMouseEnter={(e) => {
                      e.currentTarget.style.boxShadow = '0 4px 6px rgba(0,0,0,0.1)';
                      e.currentTarget.style.transform = 'translateY(-2px)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.boxShadow = 'none';
                      e.currentTarget.style.transform = 'translateY(0)';
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '12px' }}>
                      <div>
                        <h3 style={{ margin: '0 0 4px 0', color: '#111827' }}>{field.name}</h3>
                        <p style={{ margin: 0, fontSize: '13px', color: '#6b7280' }}>{field.acres} acres</p>
                      </div>
                      <div style={{ fontSize: '20px' }}>
                        {field.trend === 'up' ? '📈' : field.trend === 'down' ? '📉' : '➡️'}
                        </div>
                        </div>

                    <div style={{ marginBottom: '12px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                        <span style={{ fontSize: '13px', color: '#6b7280' }}>Health Score</span>
                        <span style={{ 
                          fontSize: '20px', 
                          fontWeight: 'bold',
                          color: field.healthScore >= 80 ? '#10b981' : field.healthScore >= 60 ? '#f59e0b' : '#ef4444'
                        }}>
                          {field.healthScore}
                          </span>
                          </div>
                          <div style={{
                          height: '6px',
                          backgroundColor: '#e5e7eb',
                          borderRadius: '3px',
                          overflow: 'hidden'
                        }}>
                          <div style={{
                          height: '100%',
                          width: `${field.healthScore}%`,
                          backgroundColor: field.healthScore >= 80 ? '#10b981' : field.healthScore >= 60 ? '#f59e0b' : '#ef4444', 
                          transition: 'width 0.3s'
                          }}></div>
                        </div>
                        </div>

                         <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: '#6b7280' }}>
                      <span>Stressed: {field.stressedAcres} ac</span>
                      <span>Last scan: {field.lastScan}</span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
            {/* Scheduled Tasks & Upcoming Activities */}
            <div style={{
              backgroundColor: 'white',
              padding: '24px',
              borderRadius: '12px',
              boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                <h2 style={{ margin: 0, color: '#111827' }}>Scheduled Tasks & Activities</h2>
                <button style={{ 
                  fontSize: '14px', 
                  color: '#10b981', 
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  textDecoration: 'none'
                }}>
                  Add Task +
                </button>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
                {upcomingTasks.map(task => {
                  const taskStyle = getTaskTypeColor(task.type);
                  return (
                    <div key={task.id} style={{
                      display: 'flex',
                      gap: '16px',
                      padding: '16px',
                      border: '1px solid #e5e7eb',
                      borderRadius: '8px',
                      backgroundColor: '#fafafa',
                      alignItems: 'center'
                    }}>
                      <div style={{
                        width: '48px',
                        height: '48px',
                        borderRadius: '8px',
                        backgroundColor: taskStyle.bg,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '20px',
                        flexShrink: 0
                      }}>
                        {taskStyle.icon}
                      </div>
                      
                      <div style={{ flex: 1 }}>
                        <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginBottom: '4px' }}>
                          <span style={{ fontWeight: '600', color: '#111827', fontSize: '14px' }}>
                            {task.task}
                          </span>
                          <span style={{
                            padding: '2px 8px',
                            borderRadius: '4px',
                            fontSize: '11px',
                            fontWeight: '500',
                            backgroundColor: taskStyle.bg,
                            color: taskStyle.color,
                          }}>
                            {task.type}
                          </span>
                        </div>
                        <div style={{ fontSize: '13px', color: '#6b7280' }}>
                          {task.field} • {task.date} at {task.time}
                        </div>
                      </div>

                      <button style={{
                        padding: '6px 16px',
                        backgroundColor: 'white',
                        border: '1px solid #d1d5db',
                        borderRadius: '6px',
                        cursor: 'pointer',
                        fontSize: '13px',
                        color: '#374151',
                        fontWeight: '500'
                      }}>
                        Details
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Column */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

          {/* Weather Widget */}
            <div style={{
              backgroundColor: 'white',
              padding: '24px',
              borderRadius: '12px',
              boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
            }}>
              <h2 style={{ margin: '0 0 16px 0', color: '#111827' }}>Weather & Flight Conditions</h2>
              
              <div style={{ marginBottom: '16px', padding: '16px', backgroundColor: '#f9fafb', borderRadius: '8px' }}>
                <div style={{ fontSize: '14px', color: '#6b7280', marginBottom: '4px' }}>Current</div>
                <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#111827', marginBottom: '4px' }}>
                  {weatherData.current.temp}°F
                </div>
                <div style={{ fontSize: '14px', color: '#6b7280', marginBottom: '8px' }}>{weatherData.current.condition}</div>
                <div style={{ fontSize: '12px', color: '#374151' }}>
                  Wind: {weatherData.current.windSpeed} mph
                  <span style={{ 
                    marginLeft: '8px',
                    padding: '2px 6px',
                    borderRadius: '4px',
                    backgroundColor: weatherData.current.windSpeed < 10 ? '#d1fae5' : '#fef3c7',
                    color: weatherData.current.windSpeed < 10 ? '#065f46' : '#92400e'
                  }}>
                    {weatherData.current.windSpeed < 10 ? 'Good for flight' : 'Marginal'}
                  </span>
                </div>
              </div>

              <div style={{ fontSize: '13px', fontWeight: '500', color: '#6b7280', marginBottom: '8px' }}>5-Day Forecast</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {weatherData.forecast.map((day, idx) => (
                  <div key={idx} style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '8px',
                    backgroundColor: '#f9fafb',
                    borderRadius: '6px'
                  }}>
                    <span style={{ fontSize: '13px', color: '#374151', minWidth: '50px' }}>{day.day}</span>
                    <span style={{ fontSize: '20px' }}>{day.condition}</span>
                    <span style={{ fontSize: '13px', color: '#6b7280' }}>
                      {day.high}° / {day.low}°
                    </span>
                    <span style={{ fontSize: '11px', color: '#9ca3af' }}>
                      {day.windspeed} mph
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Recommendations */}
            <div style={{
              backgroundColor: 'white',
              padding: '24px',
              borderRadius: '12px',
              boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
            }}>
              <h2 style={{ margin: '0 0 16px 0', color: '#111827' }}>Recommendations</h2>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {recommendations.map(rec => {
                  const priorityStyle = getSeverityColor(rec.priority);
                  return (
                    <div key={rec.id} style={{
                      padding: '12px',
                      border: `1px solid ${priorityStyle.border}`,
                      borderRadius: '8px',
                      backgroundColor: priorityStyle.bg
                    }}>
                      <div style={{
                        display: 'inline-block',
                        padding: '2px 8px',
                        borderRadius: '4px',
                        fontSize: '11px',
                        fontWeight: '600',
                        backgroundColor: 'white',
                        color: priorityStyle.color,
                        marginBottom: '6px'
                      }}>
                        {rec.priority} Priority
                      </div>
                      <p style={{ margin: '6px 0', fontSize: '13px', color: '#111827', fontWeight: '500' }}>
                        {rec.action}
                      </p>
                      <p style={{ margin: '4px 0', fontSize: '12px', color: '#6b7280' }}>
                        Field: {rec.field}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Recent Activity */}
            <div style={{
              backgroundColor: 'white',
              padding: '24px',
              borderRadius: '12px',
              boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
            }}>
              <h2 style={{ margin: '0 0 16px 0', color: '#111827' }}>Recent Activity</h2>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {recentActivity.map(activity => (
                  <div key={activity.id} style={{
                    display: 'flex',
                    gap: '12px',
                    alignItems: 'start',
                    padding: '12px',
                    backgroundColor: '#f9fafb',
                    borderRadius: '8px'
                  }}>
                    <div style={{ fontSize: '20px' }}>{activity.icon}</div>
                    <div style={{ flex: 1 }}>
                      <p style={{ margin: '0 0 4px 0', fontSize: '13px', color: '#111827' }}>
                        {activity.message}
                      </p>
                      <p style={{ margin: 0, fontSize: '12px', color: '#9ca3af' }}>
                        {activity.time}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Health Trend Chart */}
        <div style={{
          backgroundColor: 'white',
          padding: '24px',
          borderRadius: '12px',
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <h2 style={{ margin: 0, color: '#111827' }}>Overall Health Trend</h2>
            <div style={{ display: 'flex', gap: '8px' }}>
              {(['7d', '30d', '90d'] as const).map(range => (
                <button
                  key={range}
                  onClick={() => setSelectedTimeRange(range)}
                  style={{
                    padding: '6px 12px',
                    border: '1px solid #d1d5db',
                    borderRadius: '6px',
                    backgroundColor: selectedTimeRange === range ? '#10b981' : 'white',
                    color: selectedTimeRange === range ? 'white' : '#374151',
                    cursor: 'pointer',
                    fontSize: '13px'
                  }}
                >
                  {range === '7d' ? '7 Days' : range === '30d' ? '30 Days' : '90 Days'}
                </button>
              ))}
            </div>
          </div>

          <div style={{
            height: '200px',
            display: 'flex',
            alignItems: 'flex-end',
            gap: '16px',
            padding: '20px',
            backgroundColor: '#f9fafb',
            borderRadius: '8px'
          }}>
            {healthTrendData.map((data, idx) => (
              <div key={idx} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
                <div style={{
                  width: '100%',
                  height: `${(data.score / 100) * 160}px`,
                  backgroundColor: '#10b981',
                  borderRadius: '8px 8px 0 0',
                  display: 'flex',
                  alignItems: 'flex-start',
                  justifyContent: 'center',
                  paddingTop: '8px',
                  color: 'white',
                  fontWeight: 'bold',
                  fontSize: '14px'
                }}>
                  {data.score}
                </div>
                <div style={{ fontSize: '12px', color: '#6b7280' }}>{data.week}</div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  </div>
  );
}


export function Login() {
  let username: Buffer<ArrayBufferLike>;
  let password: Buffer<ArrayBufferLike>;

  const onSubmit = async () => {
    console.log(Electron.safeStorage.decryptString(username), Electron.safeStorage.decryptString(password));
    signIn(Electron.safeStorage.decryptString(username), Electron.safeStorage.decryptString(password));
  };

  return (
    <>
    <h1>Login page</h1>
    <form method="POST" onSubmit={onSubmit}>
      <div className="usernamePassword" style={{marginBottom: "4px"}}>
      <label>
        <input name="username/email" placeholder="Username/Email" onChange={e => (username = Electron.safeStorage.encryptString(e.target.value))} />
        <br></br>
        <input type="password" name="password" placeholder="Password" onChange={e => (password = Electron.safeStorage.encryptString(e.target.value))} />
        <br></br>
      </label>
      </div>

      <button type="submit">
        Submit
      </button>

    </form>
    </>
  );
}

export function FlightPath() {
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

export function CropHealth() {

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

  // const healthData = [
  //   { date: "Week 1", ndvi: 0.45, health: 65 },
  //   { date: "Week 2", ndvi: 0.52, health: 72 },
  //   { date: "Week 3", ndvi: 0.61, health: 78 },
  //   { date: "Week 4", ndvi: 0.68, health: 82 },
  //   { date: "Week 5", ndvi: 0.75, health: 88 },
  //   { date: "Week 6", ndvi: 0.78, health: 92 },
  // ];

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

  // const getSeverityColor = (severity: string) => {
  //   switch (severity) {
  //     case 'High': return 'bg-red-100 text-red-800 border-red-300';
  //     case 'Medium': return 'bg-yellow-100 text-yellow-800 border-yellow-300';
  //     case 'Low': return 'bg-green-100 text-green-800 border-green-300';
  //     default: return 'bg-gray-100 text-gray-800 border-gray-300';
  //   }
  // };

  // const getHealthScoreColor = (score: number) => {
  //   if (score >= 80) return 'text-green-600';
  //   if (score >= 60) return 'text-yellow-600';
  //   return 'text-red-600';
  // };
  return (
    <div style={{ flexGrow: 1, display: 'flex', flexDirection: 'column' }}> {/* <-- NEW WRAPPER */}
    <div style={{ padding: '20px', width: '100%', minHeight: 'auto', backgroundColor: '#f9fafb', boxSizing: 'border-box' }}>      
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
    </div>
  );
}


export function FlightData() {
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
      {!loading && !error && flightDataState && <pre>{ JSON.stringify(flightDataState, null, 2) }</pre>}
    </div>
    </>
  );
}

export function CropPictures() {
  return (
    <>
    <h1>Crop Pictures Page</h1>

    <div style={{ height: '600px', position: 'relative' }}>
      <Carousel
        baseWidth={900}
        autoplay={false}
        autoplayDelay={0}
        pauseOnHover={true}
        loop={false}
        round={false}
      />
    </div>

    </>
  );
}