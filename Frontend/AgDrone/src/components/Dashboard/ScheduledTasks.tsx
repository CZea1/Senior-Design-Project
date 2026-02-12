type Task = {
  id: number;
  task: string;
  field: string;
  date: string;
  time: string;
  type: 'Treatment' | 'Flight' | 'Maintenance' | 'Inspection';
  status: string;
};

type ScheduledTasksProps = {
  tasks: Task[];
};

const getTaskTypeColor = (type: string) => {
  switch (type) {
    case 'Treatment': return { bg: '#dbeafe', icon: '💊', color: '#1e40af' };
    case 'Flight': return { bg: '#e0e7ff', icon: '✈️', color: '#4338ca' };
    case 'Maintenance': return { bg: '#fef3c7', icon: '🔧', color: '#92400e' };
    case 'Inspection': return { bg: '#d1fae5', icon: '🔍', color: '#065f46' };
    default: return { bg: '#f3f4f6', icon: '📋', color: '#374151' };
  }
};

export function ScheduledTasks({ tasks }: ScheduledTasksProps) {
  return (
    <div className="bg-white p-6 rounded-lg border border-gray-200">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold text-gray-900 m-0">Scheduled Tasks & Activities</h2>
        <button className="text-sm text-green-600 hover:text-green-700 bg-transparent border-0 cursor-pointer">
          Add Task +
        </button>
      </div>

      <div className="flex flex-col gap-3">
        {tasks.map(task => {
          const taskStyle = getTaskTypeColor(task.type);
          return (
            <div key={task.id} className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50">
              <div 
                className="w-12 h-12 rounded-lg flex items-center justify-center text-xl flex-shrink-0"
                style={{ backgroundColor: taskStyle.bg }}
              >
                {taskStyle.icon}
              </div>
              
              <div className="flex-1">
                <div className="flex justify-between items-start mb-1">
                  <span className="font-medium text-gray-900">{task.task}</span>
                  <span 
                    className="px-2 py-1 rounded text-xs font-medium ml-2"
                    style={{
                      backgroundColor: taskStyle.bg,
                      color: taskStyle.color,
                    }}
                  >
                    {task.type}
                  </span>
                </div>
                <div className="text-sm text-gray-600">
                  {task.field} • {task.date} at {task.time}
                </div>
              </div>

              <button className="px-3 py-1 text-sm bg-white border border-gray-300 rounded hover:bg-gray-50 transition-colors">
                Details
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
