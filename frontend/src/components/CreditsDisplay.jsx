import { Zap } from "lucide-react";
import { useCredits } from "../context/CreditsContext";

const CreditsDisplay = ({ className = "" }) => {
  const { credits, isLoading } = useCredits();

  return (
    <div className={`glass px-4 py-2 rounded-xl flex items-center gap-2 ${className}`}>
      <Zap className="w-4 h-4 text-neon-yellow" />
      <span className="text-sm font-bold text-white">
        {isLoading ? "..." : credits.toLocaleString()}
      </span>
      <span className="text-xs text-white/50">credits</span>
    </div>
  );
};

export default CreditsDisplay;
