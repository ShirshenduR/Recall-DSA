import { Flame, Clock, Brain, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";

export default function ReviewDashboard() {
  // Mock data for due today
  const dueToday = [
    { pattern: "Arrays", problems: [{ id: "1", title: "Two Sum" }, { id: "26", title: "Remove Duplicates" }] },
    { pattern: "Two Pointers", problems: [{ id: "15", title: "3Sum" }] },
  ];

  // Mock data for weak patterns
  const weakPatternsData = [
    { pattern: "DP", score: 2.1 },
    { pattern: "Graphs", score: 2.5 },
    { pattern: "Trees", score: 3.2 },
    { pattern: "Sliding Window", score: 3.8 },
    { pattern: "Two Pointers", score: 4.5 },
  ];

  return (
    <div className="max-w-6xl mx-auto p-8 space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold font-mono tracking-tight text-zinc-50 mb-2">Review Dashboard</h1>
          <p className="text-zinc-400 text-sm">Your daily spaced-repetition tasks and analytics.</p>
        </div>
        <div className="flex items-center gap-4 bg-zinc-900 border border-zinc-800 rounded-xl p-4">
          <div className="flex items-center justify-center bg-orange-500/20 p-3 rounded-full">
            <Flame className="h-6 w-6 text-orange-500" />
          </div>
          <div>
            <p className="text-xs text-zinc-400 font-mono uppercase tracking-widest">Streak</p>
            <p className="text-2xl font-bold font-mono text-zinc-50">14 Days</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6">
            <div className="flex items-center gap-2 mb-6 border-b border-zinc-800 pb-4">
              <Clock className="h-5 w-5 text-blue-400" />
              <h2 className="text-lg font-semibold font-mono text-zinc-100">Due Today</h2>
            </div>
            
            <div className="space-y-6">
              {dueToday.map(group => (
                <div key={group.pattern} className="space-y-3">
                  <h3 className="text-sm font-mono text-zinc-500 uppercase tracking-wider">{group.pattern}</h3>
                  <div className="space-y-2">
                    {group.problems.map(prob => (
                      <Link 
                        key={prob.id} 
                        to={`/problems/${prob.id}`}
                        className="flex items-center justify-between p-4 bg-zinc-950 border border-zinc-800 rounded-lg hover:border-zinc-600 transition-colors group"
                      >
                        <span className="font-mono text-zinc-200 font-medium">
                          {prob.id}. {prob.title}
                        </span>
                        <ArrowRight className="h-4 w-4 text-zinc-600 group-hover:text-zinc-300 transition-colors" />
                      </Link>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-6">
            <div className="flex items-center gap-2 mb-6 border-b border-zinc-800 pb-4">
              <Brain className="h-5 w-5 text-purple-400" />
              <h2 className="text-lg font-semibold font-mono text-zinc-100">Weak Patterns</h2>
            </div>
            
            <div className="h-64 w-full mt-4">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={weakPatternsData} layout="vertical" margin={{ top: 0, right: 0, left: 30, bottom: 0 }}>
                  <XAxis type="number" domain={[0, 5]} hide />
                  <YAxis dataKey="pattern" type="category" axisLine={false} tickLine={false} tick={{ fill: '#a1a1aa', fontSize: 12, fontFamily: 'monospace' }} />
                  <Tooltip 
                    cursor={{ fill: '#27272a' }}
                    contentStyle={{ backgroundColor: '#18181b', borderColor: '#27272a', fontFamily: 'monospace', borderRadius: '8px' }}
                    itemStyle={{ color: '#f4f4f5' }}
                  />
                  <Bar dataKey="score" radius={[0, 4, 4, 0]}>
                    {weakPatternsData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.score < 3 ? '#ef4444' : entry.score < 4 ? '#eab308' : '#10b981'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
