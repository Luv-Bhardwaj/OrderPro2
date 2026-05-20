import { useState, useEffect } from "react";
import { Database, Server, Cpu, CheckCircle } from "lucide-react";
import { useTheme } from "./ThemeContext";

export default function DatabaseBadge() {
  const { theme } = useTheme();
  const [dbInfo, setDbInfo] = useState<{ configured: boolean; mode: string } | null>(null);

  useEffect(() => {
    fetch("/api/db-status")
      .then((res) => res.json())
      .then((data) => setDbInfo(data))
      .catch(() => setDbInfo({ configured: false, mode: "Resilient Local Database Mode (db.json)" }));
  }, []);

  return (
    <div id="database-status-badge" className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-xs shadow-inner transition-colors duration-200 ${
      theme === 'light' 
        ? "bg-slate-50 border-slate-200 text-slate-600" 
        : "bg-zinc-900 border-zinc-800 text-zinc-300"
    }`}>
      <Database id="db-icon" className={`w-3.5 h-3.5 shrink-0 ${theme === 'light' ? 'text-blue-600' : 'text-yellow-400'}`} />
      <div className="flex-1 min-w-0">
        <p className={`text-[10px] font-mono leading-none mb-0.5 ${theme === 'light' ? 'text-slate-400' : 'text-zinc-550'}`}>DB ENGINE</p>
        <p className={`font-bold text-[11px] truncate leading-none ${theme === 'light' ? 'text-slate-800' : 'text-zinc-100'}`}>
          {dbInfo ? dbInfo.mode : "Resolving..."}
        </p>
      </div>
      <div className={`w-1.5 h-1.5 rounded-full animate-pulse shrink-0 ${theme === 'light' ? 'bg-blue-600' : 'bg-yellow-400'}`} />
    </div>
  );
}
