import { useQuery } from "@tanstack/react-query";
import { Lock, Unlock, CheckCircle } from "lucide-react";
import api from "../lib/api";

interface Phase {
  id: string;
  title: string;
  description: string;
  order: number;
  completed_problems: number;
  total_problems: number;
  is_locked: boolean;
}

export default function LearningPath() {
  const { data, isLoading, error } = useQuery({
    queryKey: ["learning-path"],
    queryFn: async () => {
      const response = await api.get<Phase[]>("/learning-path");
      return response.data;
    },
    // Fallback data for demonstration since the backend might not be fully wired up yet
    initialData: [
      { id: "1", title: "Phase 1: Arrays & Two Pointers", description: "Master the fundamentals of array manipulation.", order: 1, completed_problems: 10, total_problems: 10, is_locked: false },
      { id: "2", title: "Phase 2: Sliding Window", description: "Optimize O(n^2) to O(n) using windows.", order: 2, completed_problems: 4, total_problems: 12, is_locked: false },
      { id: "3", title: "Phase 3: Fast & Slow Pointers", description: "Detect cycles and find middle elements.", order: 3, completed_problems: 0, total_problems: 8, is_locked: true },
    ]
  });

  if (isLoading) return <div className="p-8 text-zinc-400 font-mono">Loading curriculum...</div>;
  if (error) return <div className="p-8 text-red-500 font-mono">Error loading curriculum.</div>;

  return (
    <div className="max-w-4xl mx-auto p-8 space-y-12">
      <div>
        <h1 className="text-3xl font-bold font-mono tracking-tight text-zinc-50 mb-2">Learning Path</h1>
        <p className="text-zinc-400">Follow the structured curriculum to master DSA patterns.</p>
      </div>

      <div className="relative border-l-2 border-zinc-800 ml-4 space-y-12 pb-12">
        {data.map((phase) => {
          const isComplete = phase.completed_problems === phase.total_problems;
          const percentComplete = Math.round((phase.completed_problems / phase.total_problems) * 100);
          
          return (
            <div key={phase.id} className="relative pl-8">
              {/* Timeline marker */}
              <div className={`absolute -left-[17px] top-1 h-8 w-8 rounded-full border-4 border-zinc-950 flex items-center justify-center
                ${isComplete ? "bg-emerald-500" : phase.is_locked ? "bg-zinc-800" : "bg-blue-500"}`}
              >
                {isComplete ? (
                  <CheckCircle className="h-4 w-4 text-zinc-950" />
                ) : phase.is_locked ? (
                  <Lock className="h-4 w-4 text-zinc-500" />
                ) : (
                  <Unlock className="h-4 w-4 text-zinc-950" />
                )}
              </div>

              <div className={`p-6 rounded-xl border transition-all
                ${phase.is_locked 
                  ? "bg-zinc-900/50 border-zinc-800/50 opacity-60" 
                  : "bg-zinc-900 border-zinc-800 hover:border-zinc-700"
                }`}
              >
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-xl font-semibold font-mono text-zinc-100">{phase.title}</h3>
                    <p className="text-zinc-400 text-sm mt-1">{phase.description}</p>
                  </div>
                  {!phase.is_locked && (
                    <div className="text-right">
                      <span className="text-2xl font-mono font-bold text-zinc-100">{percentComplete}%</span>
                      <p className="text-xs text-zinc-500 font-mono">
                        {phase.completed_problems} / {phase.total_problems}
                      </p>
                    </div>
                  )}
                </div>

                {/* Progress bar */}
                <div className="h-2 w-full bg-zinc-800 rounded-full overflow-hidden">
                  <div 
                    className={`h-full transition-all duration-500 ease-in-out ${isComplete ? "bg-emerald-500" : "bg-blue-500"}`} 
                    style={{ width: `${percentComplete}%` }}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
