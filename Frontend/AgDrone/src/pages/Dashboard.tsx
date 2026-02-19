import { useState } from 'react';
import { DashboardHeader } from '../components/Dashboard/DashboardHeader';
import { MetricsGrid } from '../components/Dashboard/MetricsGrid';
// import { CriticalAlerts } from '../components/Dashboard/CriticalAlerts';
import { FieldOverview } from '../components/Dashboard/FieldOverview';
import { ScheduledTasks } from '../components/Dashboard/ScheduledTasks';
// import { WeatherWidget } from '../components/Dashboard/WeatherWidget';
// import { Recommendations } from '../components/Dashboard/Recommendations';
import { RecentActivity } from '../components/Dashboard/RecentActivity';
import { HealthTrendChart } from '../components/Dashboard/HealthTrendChart';

export function Dashboard() {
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

  // const criticalAlerts = [
  //   { id: 1, field: 'South Field', type: 'Disease', severity: 'High' as const, message: 'Fungal infection detected in 3.8 acres', time: '2 hours ago' },
  //   { id: 2, field: 'East Field', type: 'Irrigation', severity: 'Medium' as const, message: 'Water stress detected in northeast corner', time: '5 hours ago' },
  //   { id: 3, field: 'North Field', type: 'Pest', severity: 'Medium' as const, message: 'Increased insect activity observed', time: '1 day ago' },
  // ];

  const fieldSummaries = [
    { id: 'field-1', name: 'North Field', acres: 45, healthScore: 82, stressedAcres: 6, lastScan: '11/30', trend: 'up' as const},
    { id: 'field-2', name: 'South Field', acres: 32, healthScore: 68, stressedAcres: 10, lastScan: '11/29', trend: 'down' as const},
    { id: 'field-3', name: 'East Field', acres: 28, healthScore: 85, stressedAcres: 3, lastScan: '11/30', trend: 'up' as const},
    { id: 'field-4', name: 'West Field', acres: 15, healthScore: 91, stressedAcres: 1, lastScan: '11/30', trend: 'stable' as const},
  ];

  const recentActivity = [
    { id: 1, type: 'flight', message: 'Drone flight completed over North Field', time: '2025-11-30 15:20', icon: '✈️' },
    { id: 2, type: 'alert', message: 'High severity disease detected in South Field', time: '2025-11-30 14:45', icon: '⚠️' },
    { id: 3, type: 'flight', message: 'Drone flight completed over East Field', time: '2025-11-29 11:05', icon: '📊' },
    { id: 4, type: 'report', message: 'Weekly health report generated', time: '2025-11-29 10:30', icon: '✈️' },
    { id: 5, type: 'system', message: 'Drone maintenance scheduled', time: '2025-11-28 16:15', icon: '🔧' },
  ];

  // const recommendations = [
  //   { id: 1, priority: 'High' as const, action: 'Apply fungicide to South Field affected areas', field: 'South Field' },
  //   { id: 2, priority: 'Medium' as const, action: 'Increase irrigation system in East Field northease zone', field: 'East Field' },
  //   { id: 3, priority: 'Low' as const, action: 'Monitor pest activity in North Field', field: 'North Field' },
  // ];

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

  const upcomingTasks = [
    { 
      id: 1, 
      task: 'Apply fungicide treatment', 
      field: 'South Field', 
      date: '2025-12-05', 
      time: '08:00 AM',
      type: 'Treatment' as const,
      status: 'Scheduled' as const
    },
    { 
      id: 2, 
      task: 'Drone flight inspection', 
      field: 'North Field', 
      date: '2025-12-03', 
      time: '10:30 AM',
      type: 'Flight' as const,
      status: 'Scheduled' as const
    },
    { 
      id: 3, 
      task: 'Irrigation system maintenance', 
      field: 'East Field', 
      date: '2025-12-04', 
      time: '02:00 PM',
      type: 'Maintenance' as const,
      status: 'Pending' as const
    },
    { 
      id: 4, 
      task: 'Soil sampling', 
      field: 'West Field', 
      date: '2025-12-07', 
      time: '09:00 AM',
      type: 'Inspection' as const,
      status: 'Scheduled' as const
    },
    { 
      id: 5, 
      task: 'Fertilizer application', 
      field: 'North Field', 
      date: '2025-12-06', 
      time: '11:00 AM',
      type: 'Treatment' as const,
      status: 'Scheduled' as const
    },
  ];

  return (
    <div className="flex-grow flex bg-gray-50 min-h-screen">
      <div className="w-full">
        <div className="max-w-[1600px] mx-auto p-6">
          <DashboardHeader />

          <MetricsGrid metrics={overallMetrics} />

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
            {/* Left Column */}
            <div className="flex flex-col gap-6">
              {/* <CriticalAlerts alerts={criticalAlerts} /> */}
              <FieldOverview fields={fieldSummaries} />
              <ScheduledTasks tasks={upcomingTasks} />
            </div>

            {/* Right Column */}
            <div className="flex flex-col gap-6">
              {/* <WeatherWidget weatherData={weatherData} /> */}
              {/* <Recommendations recommendations={recommendations} /> */}
              <RecentActivity activities={recentActivity} />
            </div>
          </div>

          <HealthTrendChart 
            data={healthTrendData} 
            selectedTimeRange={selectedTimeRange}
            onTimeRangeChange={setSelectedTimeRange}
          />
        </div>
      </div>
    </div>
  );
}
