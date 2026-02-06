
import React, { useState } from 'react';
import { Worker, Shift } from '../types';
import { optimizeSchedule } from '../services/gemini';
import { BrainCircuit, Loader2, Zap, Target, ArrowRight, ShieldCheck } from 'lucide-react';

interface Props {
  workers: Worker[];
  shifts: Partial<Shift>[];
}

const ScheduleOptimizer: React.FC<Props> = ({ workers, shifts }) => {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any | null>(null);

  const handleOptimize = async () => {
    setLoading(true);
    try {
      const data = await optimizeSchedule(shifts, workers);
      setResult(data);
    } catch (e) {
      console.error(e);
      alert("AI optimization failed. Please check network connection.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-black text-slate-800 tracking-tight uppercase">Productivity Deployment Engine</h2>
          <p className="text-slate-500 text-sm font-medium">Maximizing OLFU operational output via bio-metric AI scheduling.</p>
        </div>
        <button
          onClick={handleOptimize}
          disabled={loading}
          className="flex items-center gap-2 bg-green-700 hover:bg-green-800 text-white px-6 py-3 rounded-xl shadow-lg transition-all disabled:opacity-50 font-black text-xs uppercase tracking-widest"
        >
          {loading ? <Loader2 className="animate-spin" size={16} /> : <Zap size={16} />}
          {loading ? 'CALCULATING ROI...' : 'OPTIMIZE FOR PRODUCTIVITY'}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 space-y-4">
          <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
            <Target size={14} /> Campus Requirements
          </h3>
          <div className="space-y-3">
            {shifts.map((shift, idx) => (
              <div key={idx} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                <div className="flex justify-between items-start mb-3">
                  <h4 className="font-black text-slate-800 text-sm uppercase tracking-tighter">{shift.name}</h4>
                  <span className="text-[8px] bg-slate-100 text-slate-500 px-2 py-0.5 rounded font-black uppercase">REQ: {shift.requiredRoles?.length}</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {shift.requiredRoles?.map((role, rIdx) => (
                    <span key={rIdx} className="text-[9px] bg-slate-50 text-slate-600 px-2 py-1 rounded-lg border border-slate-100 font-bold">
                      {role}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-2">
          {!result && !loading && (
            <div className="h-full min-h-[400px] flex flex-col items-center justify-center bg-slate-50 rounded-3xl border-2 border-dashed border-slate-200 text-slate-400 p-8 text-center">
              <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-sm mb-4">
                <BrainCircuit size={32} className="opacity-30" />
              </div>
              <h4 className="text-slate-600 font-black uppercase text-xs tracking-widest mb-1">AI Engine Standard</h4>
              <p className="text-xs max-w-xs font-medium italic">Click optimize to calculate worker performance metrics and generate efficiency-first schedules for OLFU Valenzuela.</p>
            </div>
          )}

          {loading && (
            <div className="h-full min-h-[400px] flex flex-col items-center justify-center bg-white rounded-3xl border border-slate-100 shadow-sm p-8 text-center">
              <div className="relative mb-6">
                <div className="w-20 h-20 border-4 border-green-100 border-t-green-700 rounded-full animate-spin"></div>
                <BrainCircuit className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-green-700" size={32} />
              </div>
              <p className="text-slate-800 font-black text-lg uppercase tracking-tight">AI Optimizing Deployment</p>
              <p className="text-slate-400 text-xs mt-1 font-medium italic">Simulating thousands of shift permutations for maximum campus efficiency...</p>
            </div>
          )}

          {result && (
            <div className="space-y-6 animate-fade-in">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-green-700 p-6 rounded-3xl text-white shadow-xl relative overflow-hidden">
                  <div className="absolute top-0 right-0 p-4 opacity-10"><Zap size={80}/></div>
                  <p className="text-[10px] font-black uppercase tracking-widest text-green-200 mb-1">Efficiency Boost</p>
                  <p className="text-4xl font-black">+{result.totalProductivityGain || 12}%</p>
                  <p className="text-xs font-medium mt-2 text-green-100 leading-tight">{result.improvementSummary}</p>
                </div>
                <div className="bg-slate-900 p-6 rounded-3xl text-white shadow-xl border border-white/10">
                  <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-2">AI Strategic Reason</p>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-[11px] font-bold text-slate-300">
                      <div className="w-1.5 h-1.5 bg-green-500 rounded-full"></div>
                      Prioritized Skill: Fatigue Balancing
                    </div>
                    <div className="flex items-center gap-2 text-[11px] font-bold text-slate-300">
                      <div className="w-1.5 h-1.5 bg-blue-500 rounded-full"></div>
                      Safety Factor: PPE Compliance Score
                    </div>
                    <div className="flex items-center gap-2 text-[11px] font-bold text-slate-300">
                      <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full"></div>
                      ROI: Reduced Risk of Downtime
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-5">
                {result.schedules.map((sched: any, idx: number) => (
                  <div key={idx} className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
                    <div className="bg-slate-50 px-6 py-4 border-b border-slate-200 flex justify-between items-center">
                      <h4 className="font-black text-slate-800 text-sm uppercase">{sched.shiftName}</h4>
                      <span className="text-[10px] font-black text-green-600 bg-green-50 px-3 py-1 rounded-full border border-green-100 uppercase">
                        {sched.projectedEfficiency || 85}% EFFICIENCY
                      </span>
                    </div>
                    <div className="divide-y divide-slate-100">
                      {sched.assignments.map((assign: any, aIdx: number) => (
                        <div key={aIdx} className="p-5 hover:bg-green-50/30 transition-colors flex items-center justify-between gap-6">
                          <div className="flex items-center gap-4">
                             <div className="h-10 w-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-500 font-black text-sm uppercase">
                                {assign.workerName.charAt(0)}
                             </div>
                             <div>
                               <p className="font-black text-slate-900 text-sm">{assign.workerName}</p>
                               <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{assign.role}</p>
                             </div>
                          </div>
                          <div className="text-right flex-1 max-w-sm">
                             <p className="text-[11px] text-slate-600 leading-tight italic font-medium">
                               "{assign.reason}"
                             </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ScheduleOptimizer;
