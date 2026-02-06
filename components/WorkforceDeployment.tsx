
import React, { useState, useEffect, useMemo } from 'react';
import { Worker, SafetyChecklist, Shift, UserRole, ShiftReport } from '../types';
import { api } from '../api';
import { 
  ClipboardCheck, ShieldCheck, UserCheck, AlertTriangle, 
  Briefcase, FileSignature, CheckCircle2, XCircle, 
  BrainCircuit, ArrowRight, RotateCcw, MapPin, 
  FileSearch, Activity, Calendar, History, TrendingUp, Search,
  Sparkles, Loader2, Clock, Map, ClipboardList, Download, Printer, X, Database, Trash2, FileJson, Table
} from 'lucide-react';
import Logo from './Logo';

interface Props {
  workers: Worker[];
  onUpdateWorkers: (workers: Worker[]) => void;
  shifts: Partial<Shift>[];
  userRole: UserRole;
  reports: ShiftReport[];
}

const OLFU_LOCATIONS = [
  "RISE Tower (Headquarters)",
  "Carlo Acutis Building",
  "College of Medicine Building",
  "St. Martin de Porres Building",
  "Fatima University Medical Center (FUMC)",
  "Dambana Area (National Shrine)",
  "OLFU Galleria/CCJ Building",
  "Tamaraw Hills Campus (SBB Building)"
];

const formatTo12Hr = (time24: string) => {
  if (!time24) return "";
  const [hours, minutes] = time24.split(':');
  let h = parseInt(hours);
  const ampm = h >= 12 ? 'PM' : 'AM';
  h = h % 12;
  h = h ? h : 12;
  return `${h.toString().padStart(2, '0')}:${minutes} ${ampm}`;
};

const WorkforceDeployment: React.FC<Props> = ({ workers, onUpdateWorkers, shifts, userRole, reports }) => {
  const [activeView, setActiveView] = useState<'SafetyOfficer' | 'Supervisor' | 'Archives'>(
    userRole === 'Supervisor' ? 'Supervisor' : 'SafetyOfficer'
  );

  const [searchTerm, setSearchTerm] = useState('');
  const [viewingReport, setViewingReport] = useState<ShiftReport | null>(null);
  const [deploymentInputs, setDeploymentInputs] = useState<Record<string, { location: string, startTime: string, endTime: string }>>({});
  const [selectedWorker, setSelectedWorker] = useState<Worker | null>(null);
  const [checklist, setChecklist] = useState<SafetyChecklist>({
    ppeCheck: false, trainingValid: false, healthCheck: false, siteInduction: false, equipmentSafety: false
  });

  useEffect(() => {
    if (userRole === 'Supervisor') setActiveView('Supervisor');
    else if (userRole === 'SafetyOfficer') setActiveView('SafetyOfficer');
  }, [userRole]);

  useEffect(() => {
    const initialInputs: Record<string, { location: string, startTime: string, endTime: string }> = {};
    workers.filter(w => w.safetyStatus === 'Cleared').forEach(w => {
      initialInputs[w.id] = { location: OLFU_LOCATIONS[0], startTime: "08:00", endTime: "17:00" };
    });
    setDeploymentInputs(prev => ({ ...initialInputs, ...prev }));
  }, [workers]);

  const filteredReports = useMemo(() => reports.filter(r => 
    r.workerName.toLowerCase().includes(searchTerm.toLowerCase()) || 
    r.location.toLowerCase().includes(searchTerm.toLowerCase())
  ), [reports, searchTerm]);

  const archiveStats = useMemo(() => ({
    total: reports.length,
    locations: new Set(reports.map(r => r.location)).size,
    avgHr: reports.length ? Math.round(reports.reduce((acc, r) => acc + r.finalVitals.hr, 0) / reports.length) : 0
  }), [reports]);

  const exportDatabase = (format: 'json' | 'csv') => {
    const fileName = `OLFU_SafetyNet_DB_${new Date().toISOString().split('T')[0]}`;
    if (format === 'json') {
      const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(reports, null, 2));
      const downloadAnchorNode = document.createElement('a');
      downloadAnchorNode.setAttribute("href", dataStr);
      downloadAnchorNode.setAttribute("download", fileName + ".json");
      document.body.appendChild(downloadAnchorNode);
      downloadAnchorNode.click();
      downloadAnchorNode.remove();
    } else {
      const headers = ['ID', 'Worker', 'Date', 'Time', 'Location', 'HR', 'Temp'];
      const rows = reports.map(r => [r.id, r.workerName, r.date, r.time, r.location, r.finalVitals.hr, r.finalVitals.temp]);
      const csvContent = "data:text/csv;charset=utf-8," + [headers, ...rows].map(e => e.join(",")).join("\n");
      const encodedUri = encodeURI(csvContent);
      const link = document.createElement("a");
      link.setAttribute("href", encodedUri);
      link.setAttribute("download", fileName + ".csv");
      document.body.appendChild(link);
      link.click();
      link.remove();
    }
  };

  const handleDeleteReport = async (id: string) => {
    if (window.confirm("Are you sure you want to permanently delete this database record?")) {
      await api.deleteReport(id);
      window.location.reload(); // Refresh to sync the state
    }
  };

  const handleOpenChecklist = (worker: Worker) => {
    setSelectedWorker(worker);
    setChecklist({ ppeCheck: false, trainingValid: false, healthCheck: false, siteInduction: false, equipmentSafety: false });
  };

  const submitSafetyDecision = (status: 'Cleared' | 'Rejected') => {
    if (!selectedWorker) return;
    onUpdateWorkers(workers.map(w => w.id === selectedWorker.id ? { ...w, safetyStatus: status } : w));
    setSelectedWorker(null);
  };

  const updateDeploymentInput = (workerId: string, field: 'location' | 'startTime' | 'endTime', value: string) => {
    setDeploymentInputs(prev => ({ ...prev, [workerId]: { ...prev[workerId], [field]: value } }));
  };

  const handleDeploy = (workerId: string) => {
    const input = deploymentInputs[workerId];
    if (!input) return;
    const formattedTime = `${formatTo12Hr(input.startTime)} - ${formatTo12Hr(input.endTime)}`;
    onUpdateWorkers(workers.map(w => w.id === workerId ? { 
      ...w, safetyStatus: 'Deployed', status: 'Active', currentLocation: input.location, assignedTime: formattedTime 
    } as Worker : w));
  };

  const handleRecall = (workerId: string) => {
    onUpdateWorkers(workers.map(w => w.id === workerId ? { 
      ...w, safetyStatus: 'Cleared', status: 'Active', currentLocation: 'RISE Tower (Headquarters)', assignedTime: undefined 
    } as Worker : w));
  };

  const renderSafetyOfficerView = () => (
    <div className="space-y-6 animate-fade-in">
      <div className="bg-green-50 border border-green-200 p-4 rounded-lg flex items-start gap-3">
        <ClipboardCheck className="text-green-600 mt-1" />
        <div>
          <h3 className="font-bold text-green-800">Safety Officer Dashboard</h3>
          <p className="text-sm text-green-600">Review and clear staff based on bio-metric readiness.</p>
        </div>
      </div>
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="px-6 py-4 font-semibold text-slate-700">Worker</th>
              <th className="px-6 py-4 font-semibold text-slate-700">Health Status</th>
              <th className="px-6 py-4 font-semibold text-slate-700 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {workers.filter(w => w.safetyStatus === 'Pending' || w.safetyStatus === 'Rejected').map(worker => (
              <tr key={worker.id} className="hover:bg-slate-50">
                <td className="px-6 py-4 font-bold text-slate-900">{worker.name}</td>
                <td className="px-6 py-4">
                  <span className={`px-2 py-1 rounded-full text-xs font-bold ${worker.fatigueLevel > 30 ? 'bg-orange-100 text-orange-700' : 'bg-green-100 text-green-700'}`}>
                    Fatigue: {worker.fatigueLevel}%
                  </span>
                </td>
                <td className="px-6 py-4 text-right">
                  <button onClick={() => handleOpenChecklist(worker)} className="bg-green-600 text-white px-4 py-2 rounded-lg text-xs font-black uppercase shadow-sm hover:bg-green-700">Verify</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  const renderSupervisorView = () => (
    <div className="space-y-6 animate-fade-in">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-[2rem] border border-slate-200 shadow-sm overflow-hidden flex flex-col h-[600px]">
          <div className="p-6 bg-green-50 border-b border-green-100 flex justify-between items-center">
            <h4 className="font-black text-green-900 uppercase tracking-tight">Ready Personnel</h4>
            <span className="bg-white text-green-700 px-3 py-1 rounded-full text-xs font-black border border-green-100">{workers.filter(w => w.safetyStatus === 'Cleared').length}</span>
          </div>
          <div className="p-6 overflow-y-auto space-y-4 flex-1">
            {workers.filter(w => w.safetyStatus === 'Cleared').map(worker => (
              <div key={worker.id} className="bg-slate-50 p-5 rounded-2xl border border-slate-200">
                <p className="font-black text-slate-800">{worker.name}</p>
                <div className="mt-3 space-y-2">
                  <select className="w-full text-xs font-bold border rounded-xl px-3 py-2 outline-none" value={deploymentInputs[worker.id]?.location || OLFU_LOCATIONS[0]} onChange={(e) => updateDeploymentInput(worker.id, 'location', e.target.value)}>
                    {OLFU_LOCATIONS.map(loc => <option key={loc} value={loc}>{loc}</option>)}
                  </select>
                  <button onClick={() => handleDeploy(worker.id)} className="w-full bg-green-700 text-white font-black py-2.5 rounded-xl text-xs uppercase shadow-md hover:bg-green-800">Deploy</button>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="bg-white rounded-[2rem] border border-slate-200 shadow-sm overflow-hidden flex flex-col h-[600px]">
          <div className="p-6 bg-blue-50 border-b border-blue-100 flex justify-between items-center">
            <h4 className="font-black text-blue-900 uppercase tracking-tight">Active Sites</h4>
            <span className="bg-white text-blue-700 px-3 py-1 rounded-full text-xs font-black border border-blue-100">{workers.filter(w => w.safetyStatus === 'Deployed').length}</span>
          </div>
          <div className="p-6 overflow-y-auto space-y-4 flex-1">
            {workers.filter(w => w.safetyStatus === 'Deployed').map(worker => (
              <div key={worker.id} className="bg-slate-50 p-5 rounded-2xl border border-blue-100 flex justify-between items-center">
                <div>
                  <p className="font-black text-slate-800">{worker.name}</p>
                  <p className="text-[10px] font-bold text-blue-600 uppercase">{worker.currentLocation}</p>
                </div>
                <button onClick={() => handleRecall(worker.id)} className="text-[10px] font-black uppercase text-red-500 hover:underline">Recall</button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  const renderArchivesView = () => (
    <div className="space-y-6 animate-fade-in">
      {/* Database Analytics Bar */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl"><Database size={20}/></div>
          <div>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Database Volume</p>
            <p className="text-xl font-black text-slate-800">{archiveStats.total} Records</p>
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-green-50 text-green-600 rounded-xl"><Map size={20}/></div>
          <div>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Campus Coverage</p>
            <p className="text-xl font-black text-slate-800">{archiveStats.locations} Zones</p>
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-orange-50 text-orange-600 rounded-xl"><Activity size={20}/></div>
          <div>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Avg Pulse Rate</p>
            <p className="text-xl font-black text-slate-800">{archiveStats.avgHr} BPM</p>
          </div>
        </div>
      </div>

      {/* Database Toolbar */}
      <div className="bg-slate-900 text-white p-6 rounded-3xl shadow-xl flex flex-col md:flex-row justify-between items-center gap-4">
        <div className="flex items-center gap-4">
          <History className="text-indigo-400" />
          <h3 className="text-lg font-black uppercase tracking-tight">Shift Report Database</h3>
        </div>
        <div className="flex gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
            <input type="text" placeholder="Search Database..." className="bg-white/10 border border-white/20 rounded-xl pl-10 pr-4 py-2 text-sm outline-none w-48 focus:w-64 transition-all" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
          </div>
          <button onClick={() => exportDatabase('csv')} className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-xl text-[10px] font-black uppercase flex items-center gap-2 transition-all"><Table size={14}/> CSV</button>
          <button onClick={() => exportDatabase('json')} className="bg-slate-700 hover:bg-slate-600 text-white px-4 py-2 rounded-xl text-[10px] font-black uppercase flex items-center gap-2 transition-all"><FileJson size={14}/> JSON</button>
        </div>
      </div>

      {/* Database Table */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="px-6 py-4 font-black text-slate-400 uppercase tracking-widest">Report ID</th>
              <th className="px-6 py-4 font-black text-slate-400 uppercase tracking-widest">Personnel</th>
              <th className="px-6 py-4 font-black text-slate-400 uppercase tracking-widest">Date / Time</th>
              <th className="px-6 py-4 font-black text-slate-400 uppercase tracking-widest">Location</th>
              <th className="px-6 py-4 font-black text-slate-400 uppercase tracking-widest">Health</th>
              <th className="px-6 py-4 font-black text-slate-400 uppercase tracking-widest text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredReports.map((report) => (
              <tr key={report.id} className="hover:bg-slate-50 group">
                <td className="px-6 py-4 font-mono font-bold text-slate-400">#{report.id.split('-')[1]}</td>
                <td className="px-6 py-4 font-black text-slate-800">{report.workerName}</td>
                <td className="px-6 py-4 text-slate-500">{report.date}<br/>{report.time}</td>
                <td className="px-6 py-4 font-bold text-slate-600">{report.location}</td>
                <td className="px-6 py-4">
                  <div className="flex gap-2">
                    <span className="bg-green-50 text-green-700 px-2 py-0.5 rounded border border-green-100 font-bold">{report.finalVitals.hr} HR</span>
                    <span className="bg-orange-50 text-orange-700 px-2 py-0.5 rounded border border-orange-100 font-bold">{report.finalVitals.temp}°C</span>
                  </div>
                </td>
                <td className="px-6 py-4 text-right">
                  <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => setViewingReport(report)} className="p-2 bg-indigo-50 text-indigo-600 rounded-lg"><FileSearch size={14}/></button>
                    <button onClick={() => handleDeleteReport(report.id)} className="p-2 bg-red-50 text-red-600 rounded-lg"><Trash2 size={14}/></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 print:hidden">
        <div>
           <h2 className="text-2xl font-black text-slate-800 tracking-tight uppercase">Operational Force Dashboard</h2>
           <p className="text-slate-500 text-sm font-medium">OLFU Valenzuela Campus • Database Management</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-1.5 flex gap-1.5 shadow-sm">
          {userRole !== 'Staff' && (
            <>
              {(userRole === 'Admin' || userRole === 'SafetyOfficer') && (
                <button onClick={() => setActiveView('SafetyOfficer')} className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${activeView === 'SafetyOfficer' ? 'bg-green-100 text-green-700 border border-green-200' : 'text-slate-400 hover:bg-slate-50'}`}>Clearance</button>
              )}
              {(userRole === 'Admin' || userRole === 'Supervisor') && (
                <>
                  <button onClick={() => setActiveView('Supervisor')} className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${activeView === 'Supervisor' ? 'bg-blue-100 text-blue-700 border border-blue-200' : 'text-slate-400 hover:bg-slate-50'}`}>Deployment</button>
                  <button onClick={() => setActiveView('Archives')} className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${activeView === 'Archives' ? 'bg-slate-900 text-white' : 'text-slate-400 hover:bg-slate-50'}`}>Database Archives</button>
                </>
              )}
            </>
          )}
        </div>
      </div>

      {activeView === 'SafetyOfficer' && renderSafetyOfficerView()}
      {activeView === 'Supervisor' && renderSupervisorView()}
      {activeView === 'Archives' && renderArchivesView()}

      {/* Modals & Checklists */}
      {selectedWorker && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden border border-slate-200">
            <div className="bg-green-700 p-6 text-white flex justify-between items-center">
              <h3 className="font-black uppercase tracking-widest flex items-center gap-3"><FileSignature size={24}/> Clearance Review</h3>
              <button onClick={() => setSelectedWorker(null)}><X size={24}/></button>
            </div>
            <div className="p-8 space-y-4">
              {['ppeCheck', 'healthCheck', 'siteInduction', 'equipmentSafety'].map((key) => (
                <label key={key} className="flex items-center gap-3 p-4 border-2 border-slate-100 rounded-xl hover:bg-slate-50 cursor-pointer transition-all">
                  <input type="checkbox" className="w-5 h-5 text-green-700 rounded" checked={(checklist as any)[key]} onChange={e => setChecklist({...checklist, [key]: e.target.checked})} />
                  <span className="text-xs font-black text-slate-700 uppercase">{key.replace(/([A-Z])/g, ' $1')}</span>
                </label>
              ))}
            </div>
            <div className="p-6 bg-slate-50 border-t flex gap-4">
              <button onClick={() => submitSafetyDecision('Rejected')} className="flex-1 bg-white border-2 border-red-200 text-red-600 font-black py-4 rounded-2xl uppercase text-xs">Reject</button>
              <button onClick={() => submitSafetyDecision('Cleared')} disabled={!Object.values(checklist).every(v => v)} className="flex-[2] bg-green-700 text-white font-black py-4 rounded-2xl uppercase text-xs disabled:opacity-50">Approve & Clear</button>
            </div>
          </div>
        </div>
      )}

      {viewingReport && (
        <div className="fixed inset-0 bg-black/80 z-[60] flex items-center justify-center p-4 backdrop-blur-md">
           <div className="bg-white rounded-[2rem] shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]">
              <div className="p-6 bg-slate-900 text-white flex justify-between items-center">
                 <h3 className="font-black uppercase tracking-tight">Relational Record Data</h3>
                 <button onClick={() => setViewingReport(null)} className="p-2 hover:bg-white/10 rounded-full"><X size={24} /></button>
              </div>
              <div className="p-8 space-y-6 overflow-y-auto">
                 <div className="grid grid-cols-2 gap-4">
                    <div className="p-6 bg-slate-50 rounded-3xl border border-slate-100">
                       <p className="text-[10px] font-black text-slate-400 uppercase mb-2">Personnel</p>
                       <p className="text-xl font-black text-slate-800">{viewingReport.workerName}</p>
                       <p className="text-xs text-slate-400">ID: OLFU-GS-{viewingReport.workerId}</p>
                    </div>
                    <div className="p-6 bg-slate-50 rounded-3xl border border-slate-100">
                       <p className="text-[10px] font-black text-slate-400 uppercase mb-2">Vitals Timestamp</p>
                       <p className="text-sm font-black text-slate-800">{viewingReport.finalVitals.hr} BPM / {viewingReport.finalVitals.temp}°C</p>
                       <p className="text-xs text-slate-400">{viewingReport.date}</p>
                    </div>
                 </div>
                 {viewingReport.completionPhoto && <img src={viewingReport.completionPhoto} className="w-full h-64 object-cover rounded-3xl border shadow-inner" alt="Evidence" />}
              </div>
              <div className="p-6 bg-slate-50 border-t flex gap-4">
                 <button onClick={() => setViewingReport(null)} className="flex-1 py-4 text-slate-500 font-black uppercase text-xs">Close</button>
                 <button onClick={() => window.print()} className="flex-[2] bg-indigo-600 text-white font-black py-4 rounded-2xl flex items-center justify-center gap-3 text-xs uppercase tracking-widest"><Printer size={18} /> Print Record</button>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

export default WorkforceDeployment;
