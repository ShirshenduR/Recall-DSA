import { useState } from "react";
import { useParams } from "react-router-dom";
import { useQuery, useMutation } from "@tanstack/react-query";
import { CheckCircle2, ChevronLeft, Send, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import api from "../lib/api";

interface ProblemDetailType {
  id: string;
  title: string;
  description: string;
  difficulty: "Easy" | "Medium" | "Hard";
}

export default function ProblemDetail() {
  const { id } = useParams<{ id: string }>();
  const [explanation, setExplanation] = useState("");
  const [feedback, setFeedback] = useState<{ score: number; comment: string } | null>(null);

  const { data: problem, isLoading } = useQuery({
    queryKey: ["problem", id],
    queryFn: async () => {
      const response = await api.get<ProblemDetailType>(`/problems/${id}`);
      return response.data;
    },
    initialData: {
      id: id || "1",
      title: "Two Sum",
      difficulty: "Easy",
      description: "Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target.\n\nYou may assume that each input would have exactly one solution, and you may not use the same element twice.\n\nYou can return the answer in any order."
    } as ProblemDetailType
  });

  const submitExplanation = useMutation({
    mutationFn: async (text: string) => {
      const response = await api.post(`/problems/${id}/explain`, { explanation: text });
      return response.data;
    },
    // Mock successful response
    onSuccess: () => {
      setFeedback({
        score: 4,
        comment: "Good understanding of the core concept. Using a hash map to store complements reduces the time complexity to O(n)."
      });
    }
  });

  if (isLoading) return <div className="p-8 font-mono text-zinc-500">Loading problem...</div>;

  return (
    <div className="max-w-4xl mx-auto p-8 space-y-8">
      <Link to="/problems" className="inline-flex items-center text-sm font-mono text-zinc-500 hover:text-zinc-300 transition-colors">
        <ChevronLeft className="mr-1 h-4 w-4" /> Back to Problems
      </Link>

      <div>
        <div className="flex items-center gap-3 mb-4">
          <h1 className="text-3xl font-bold font-mono tracking-tight text-zinc-50">{problem.title}</h1>
          <span className={`text-[10px] font-mono px-2 py-0.5 rounded border uppercase tracking-wider
            ${problem.difficulty === 'Easy' ? 'text-emerald-400 border-emerald-400/20 bg-emerald-400/10' : 
              problem.difficulty === 'Medium' ? 'text-yellow-400 border-yellow-400/20 bg-yellow-400/10' : 
              'text-red-400 border-red-400/20 bg-red-400/10'}`}
          >
            {problem.difficulty}
          </span>
        </div>
        <div className="prose prose-invert prose-zinc max-w-none">
          <p className="whitespace-pre-wrap font-mono text-sm leading-relaxed text-zinc-300 bg-zinc-900/50 p-6 rounded-xl border border-zinc-800">
            {problem.description}
          </p>
        </div>
      </div>

      <div className="space-y-4">
        <h3 className="text-lg font-medium font-mono text-zinc-100 flex items-center gap-2">
          Explain your solution <Sparkles className="h-4 w-4 text-blue-400" />
        </h3>
        <textarea
          value={explanation}
          onChange={(e) => setExplanation(e.target.value)}
          placeholder="Describe your approach, time complexity, and space complexity..."
          className="w-full h-40 bg-zinc-900 border border-zinc-800 rounded-xl p-4 text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-blue-500/50 font-mono resize-none transition-colors"
        />
        <div className="flex justify-end">
          <button
            onClick={() => submitExplanation.mutate(explanation)}
            disabled={submitExplanation.isPending || explanation.length < 10}
            className="flex items-center gap-2 px-6 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:hover:bg-blue-600 text-white rounded-lg font-medium transition-colors"
          >
            {submitExplanation.isPending ? "Analyzing..." : "Submit Explanation"}
            <Send className="h-4 w-4" />
          </button>
        </div>
      </div>

      {feedback && (
        <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-6 mt-8 animate-in fade-in slide-in-from-bottom-4">
          <div className="flex items-start gap-4">
            <div className="bg-emerald-500/20 p-2 rounded-full mt-1">
              <CheckCircle2 className="h-5 w-5 text-emerald-400" />
            </div>
            <div>
              <h4 className="text-emerald-400 font-mono font-bold mb-1">Feedback Score: {feedback.score}/5</h4>
              <p className="text-zinc-300 text-sm leading-relaxed">{feedback.comment}</p>
            </div>
          </div>
          <div className="mt-6 flex justify-end">
            <button className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-100 rounded text-sm font-medium transition-colors border border-zinc-700">
              Mark as Reviewed
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
