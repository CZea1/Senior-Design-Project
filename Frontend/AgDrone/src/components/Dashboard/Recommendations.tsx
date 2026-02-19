// type Recommendation = {
//   id: number;
//   priority: 'High' | 'Medium' | 'Low';
//   action: string;
//   field: string;
// };

// type RecommendationsProps = {
//   recommendations: Recommendation[];
// };

// const getSeverityColor = (severity: string) => {
//   switch (severity) {
//     case 'High': return { bg: '#fee2e2', color: '#991b1b', border: '#fca5a5' };
//     case 'Medium': return { bg: '#fef3c7', color: '#92400e', border: '#fcd34d' };
//     case 'Low': return { bg: '#d1fae5', color: '#065f46', border: '#6ee7b7' };
//     default: return { bg: '#f3f4f6', color: '#374151', border: '#d1d5db' };
//   }
// };

// export function Recommendations({ recommendations }: RecommendationsProps) { //recommendations feature needs to be scrapped for now
//   return (
//     <div className="bg-white p-6 rounded-lg border border-gray-200">
//       <h2 className="text-xl font-semibold text-gray-900 m-0 mb-4">Recommendations</h2>
      
//       <div className="flex flex-col gap-3">
//         {recommendations.map(rec => {
//           const priorityStyle = getSeverityColor(rec.priority);
//           return (
//             <div 
//               key={rec.id} 
//               className="p-3 rounded-lg"
//               style={{
//                 border: `1px solid ${priorityStyle.border}`,
//                 backgroundColor: priorityStyle.bg
//               }}
//             >
//               <div 
//                 className="text-xs font-semibold mb-2"
//                 style={{ color: priorityStyle.color }}
//               >
//                 {rec.priority} Priority
//               </div>
//               <p className="text-sm text-gray-800 m-0 mb-1 font-medium">
//                 {rec.action}
//               </p>
//               <p className="text-xs text-gray-600 m-0">
//                 Field: {rec.field}
//               </p>
//             </div>
//           );
//         })}
//       </div>
//     </div>
//   );
// }
