
interface JobLogDisplayProps {
  logs: string[];
}

export function JobLogDisplay({ logs }: JobLogDisplayProps) {
  return (
    <div className="bg-black/90 text-green-400 font-mono text-sm p-4 rounded-md h-[300px] overflow-y-auto">
      {logs.map((log, index) => (
        <div key={index} className="pb-1">
          <span className="text-gray-400">[{new Date().toISOString()}]</span> {log}
        </div>
      ))}
    </div>
  );
}
