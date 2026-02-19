// type WeatherData = { //weather feature needs to be scrapped for now
//   current: {
//     temp: number;
//     condition: string;
//     humidity: number;
//     windSpeed: number;
//   };
//   forecast: Array<{
//     day: string;
//     high: number;
//     low: number;
//     condition: string;
//     windspeed: number;
//   }>;
// };

// type WeatherWidgetProps = {
//   weatherData: WeatherData;
// };

// export function WeatherWidget({ weatherData }: WeatherWidgetProps) {
//   return (
//     <div className="bg-white p-6 rounded-lg border border-gray-200">
//       <h2 className="text-xl font-semibold text-gray-900 m-0 mb-4">Weather & Flight Conditions</h2>
      
//       <div className="mb-6">
//         <div className="text-sm text-gray-600 mb-2">Current</div>
//         <div className="text-5xl font-bold text-gray-900 mb-1">
//           {weatherData.current.temp}°F
//         </div>
//         <div className="text-base text-gray-700 mb-2">{weatherData.current.condition}</div>
//         <div className="text-sm text-gray-600 flex items-center gap-2">
//           Wind: {weatherData.current.windSpeed} mph
//           <span 
//             className="px-2 py-1 rounded text-xs font-medium"
//             style={{ 
//               backgroundColor: weatherData.current.windSpeed < 10 ? '#d1fae5' : '#fef3c7',
//               color: weatherData.current.windSpeed < 10 ? '#065f46' : '#92400e'
//             }}
//           >
//             {weatherData.current.windSpeed < 10 ? 'Good for flight' : 'Marginal'}
//           </span>
//         </div>
//       </div>

//       <div className="text-sm font-semibold text-gray-700 mb-2">5-Day Forecast</div>
//       <div className="flex flex-col gap-2">
//         {weatherData.forecast.map((day, idx) => (
//           <div key={idx} className="flex items-center justify-between text-sm py-2 border-b border-gray-100 last:border-0">
//             <span className="w-12 font-medium text-gray-700">{day.day}</span>
//             <span className="flex-1 text-gray-600">{day.condition}</span>
//             <span className="w-20 text-gray-900">
//               {day.high}° / {day.low}°
//             </span>
//             <span className="w-16 text-right text-gray-500">
//               {day.windspeed} mph
//             </span>
//           </div>
//         ))}
//       </div>
//     </div>
//   );
// }
