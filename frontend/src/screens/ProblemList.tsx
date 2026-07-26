import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { Search, Filter, Check } from "lucide-react";
import api from "../lib/api";

interface Problem {
  id: string;
  title: string;
  pattern: string;
  difficulty: "Easy" | "Medium" | "Hard";
  company_tags: string[];
  is_solved: boolean;
  understanding_score: number | null; // 1-5
}

// 1-5 dot indicator
function ScoreIndicator({ score }: { score: number | null }) {
  if (score === null) return <div className="flex gap-1 opacity-20"><div className="w-1.5 h-1.5 rounded-full bg-zinc-500" /></div>;
  
  return (
    <div className="flex gap-1 items-center">
      {[1, 2, 3, 4, 5].map((i) => (
        <div 
          key={i} 
          className={`w-1.5 h-1.5 rounded-full ${
            i <= score 
              ? score <= 2 ? "bg-red-500" : score <= 4 ? "bg-yellow-500" : "bg-emerald-500"
              : "bg-zinc-800"
          }`} 
        />
      ))}
    </div>
  );
}

function DifficultyBadge({ difficulty }: { difficulty: "Easy" | "Medium" | "Hard" }) {
  const colors = {
    Easy: "text-emerald-400 bg-emerald-400/10 border-emerald-400/20",
    Medium: "text-yellow-400 bg-yellow-400/10 border-yellow-400/20",
    Hard: "text-red-400 bg-red-400/10 border-red-400/20",
  };
  return (
    <span className={`text-[10px] font-mono px-2 py-0.5 rounded border uppercase tracking-wider ${colors[difficulty]}`}>
      {difficulty}
    </span>
  );
}

export default function ProblemList() {
  const [search, setSearch] = useState("");
  
  const { data: problems, isLoading } = useQuery({
    queryKey: ["problems"],
    queryFn: async () => {
      const response = await api.get<Problem[]>("/problems");
      return response.data;
    },
    initialData: [
      { id: "1", title: "Two Sum", pattern: "Arrays", difficulty: "Easy", company_tags: ["Amazon", "Google"], is_solved: true, understanding_score: 5 },
      { id: "15", title: "3Sum", pattern: "Two Pointers", difficulty: "Medium", company_tags: ["Facebook"], is_solved: true, understanding_score: 3 },
      { id: "42", title: "Trapping Rain Water", pattern: "Two Pointers", difficulty: "Hard", company_tags: ["Amazon"], is_solved: false, understanding_score: null },
      { id: "20", title: "Valid Parentheses", pattern: "Stack", difficulty: "Easy", company_tags: ["Microsoft"], is_solved: true, understanding_score: 4 },
      { id: "3", title: "Longest Substring Without Repeating Characters", pattern: "Sliding Window", difficulty: "Medium", company_tags: ["Google"], is_solved: false, understanding_score: null },
    ] as Problem[]
  });

  const filtered = problems.filter(p => p.title.toLowerCase().includes(search.toLowerCase()) || p.pattern.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="max-w-6xl mx-auto p-8 space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold font-mono tracking-tight text-zinc-50 mb-2">Problems</h1>
          <p className="text-zinc-400 text-sm">Review your solved problems and filter by tags.</p>
        </div>
      </div>

      <div className="flex gap-4 items-center">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500" />
          <input 
            type="text" 
            placeholder="Search problems, patterns..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-zinc-900 border border-zinc-800 rounded-lg pl-10 pr-4 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-zinc-700 font-mono"
          />
        </div>
        <button className="flex items-center gap-2 px-4 py-2 bg-zinc-900 border border-zinc-800 rounded-lg text-sm text-zinc-300 hover:bg-zinc-800 transition-colors">
          <Filter className="h-4 w-4" /> Filters
        </button>
      </div>

      <div className="border border-zinc-800 rounded-xl overflow-hidden bg-zinc-900/50">
        <table className="w-full text-left text-sm">
          <thead className="bg-zinc-900/80 text-zinc-500 font-mono text-xs uppercase tracking-wider border-b border-zinc-800">
            <tr>
              <th className="px-6 py-4 font-medium">Status</th>
              <th className="px-6 py-4 font-medium">Title</th>
              <th className="px-6 py-4 font-medium">Pattern</th>
              <th className="px-6 py-4 font-medium">Difficulty</th>
              <th className="px-6 py-4 font-medium text-right">Understanding</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800/50">
            {isLoading ? (
              <tr><td colSpan={5} className="px-6 py-8 text-center text-zinc-500 font-mono">Loading...</td></tr>
            ) : filtered.map(problem => (
              <tr key={problem.id} className="hover:bg-zinc-800/50 transition-colors group">
                <td className="px-6 py-4 w-12">
                  {problem.is_solved ? (
                    <Check className="h-5 w-5 text-emerald-500" />
                  ) : (
                    <div className="h-5 w-5 rounded border border-zinc-700 bg-zinc-800/50 group-hover:border-zinc-500 transition-colors" />
                  )}
                </td>
                <td className="px-6 py-4">
                  <Link to={`/problems/${problem.id}`} className="font-mono text-zinc-100 hover:text-blue-400 transition-colors font-medium">
                    {problem.id}. {problem.title}
                  </Link>
                  <div className="flex gap-2 mt-1">
                    {problem.company_tags.map(tag => (
                      <span key={tag} className="text-[10px] text-zinc-500 uppercase tracking-wider">{tag}</span>
                    ))}
                  </div>
                </td>
                <td className="px-6 py-4">
                  <span className="text-zinc-400 bg-zinc-800 px-2 py-1 rounded text-xs font-mono">{problem.pattern}</span>
                </td>
                <td className="px-6 py-4">
                  <DifficultyBadge difficulty={problem.difficulty} />
                </td>
                <td className="px-6 py-4">
                  <div className="flex justify-end">
                    <ScoreIndicator score={problem.understanding_score} />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
