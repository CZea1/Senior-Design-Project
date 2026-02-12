type Activity = {
  id: number;
  type: string;
  message: string;
  time: string;
  icon: string;
};

type RecentActivityProps = {
  activities: Activity[];
};

export function RecentActivity({ activities }: RecentActivityProps) {
  return (
    <div className="bg-white p-6 rounded-lg border border-gray-200">
      <h2 className="text-xl font-semibold text-gray-900 m-0 mb-4">Recent Activity</h2>
      
      <div className="flex flex-col gap-3">
        {activities.map(activity => (
          <div key={activity.id} className="flex gap-3">
            <div className="text-2xl w-8 flex-shrink-0">{activity.icon}</div>
            <div className="flex-1">
              <p className="text-sm text-gray-800 m-0 mb-1">
                {activity.message}
              </p>
              <p className="text-xs text-gray-500 m-0">
                {activity.time}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
