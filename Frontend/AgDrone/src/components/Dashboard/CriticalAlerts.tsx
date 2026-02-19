// import { Link } from 'react-router';

// type Alert = {
//   id: number;
//   field: string;
//   type: string;
//   severity: 'High' | 'Medium' | 'Low';
//   message: string;
//   time: string;
// };

// type CriticalAlertsProps = {
//   alerts: Alert[];
// };

// const getSeverityColor = (severity: string) => {
//   switch (severity) {
//     case 'High': return { bg: '#fee2e2', color: '#991b1b', border: '#fca5a5' };
//     case 'Medium': return { bg: '#fef3c7', color: '#92400e', border: '#fcd34d' };
//     case 'Low': return { bg: '#d1fae5', color: '#065f46', border: '#6ee7b7' };
//     default: return { bg: '#f3f4f6', color: '#374151', border: '#d1d5db' };
//   }
// };

// export function CriticalAlerts({ alerts }: CriticalAlertsProps) { //critical alerts feature needs to be scrapped for now
//   return (
//     <div className="bg-white p-6 rounded-lg border border-gray-200">
//       <div className="flex justify-between items-center mb-4">
//         <h2 className="text-xl font-semibold text-gray-900 m-0">Critical Alerts</h2>
//         <Link to="/cropHealth" className="text-sm text-green-600 hover:text-green-700 no-underline">
//           View All →
//         </Link>
//       </div>

//       <div className="flex flex-col gap-3">
//         {alerts.map(alert => {
//           const severityStyle = getSeverityColor(alert.severity);
//           return (
//             <div 
//               key={alert.id} 
//               className="flex justify-between items-start p-3 rounded-lg"
//               style={{ 
//                 border: `1px solid ${severityStyle.border}`,
//                 backgroundColor: severityStyle.bg
//               }}
//             >
//               <div className="flex-1">
//                 <div className="flex justify-between items-start mb-1">
//                   <span className="font-semibold text-gray-900">{alert.field}</span>
//                   <span 
//                     className="px-2 py-1 rounded text-xs font-medium"
//                     style={{ color: severityStyle.color }}
//                   >
//                     {alert.severity}
//                   </span>
//                 </div>
//                 <p className="text-sm text-gray-800 m-0 mb-1">{alert.message}</p>
//                 <p className="text-xs text-gray-600 m-0">{alert.time}</p>
//               </div>
//               <button className="ml-3 px-3 py-1 text-sm bg-white border border-gray-300 rounded hover:bg-gray-50 transition-colors">
//                 View
//               </button>
//             </div>
//           );
//         })}
//       </div>
//     </div>
//   );
// }