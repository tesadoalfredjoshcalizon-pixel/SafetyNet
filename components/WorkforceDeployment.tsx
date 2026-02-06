
import React, { useState, useEffect } from 'react';
import { Worker, SafetyChecklist, Shift, UserRole, ShiftReport } from '../types';
import { 
  ClipboardCheck, ShieldCheck, UserCheck, AlertTriangle, 
  Briefcase, FileSignature, CheckCircle2, XCircle, 
  BrainCircuit, ArrowRight, RotateCcw, MapPin, 
  FileSearch, Activity, Calendar, History, TrendingUp, Search,
  Sparkles, Loader2, Clock, Map, ClipboardList, Download, Printer, X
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

// Helper to format 24h time to 12h AM/PM
const formatTo12Hr = (time24: string) => {
  if (!time24) return "";
  const [hours, minutes] = time24.split(':');
  let h = parseInt(hours);
  const ampm = h >= 12 ? 'PM' : 'AM';
  h = h % 12;
  h = h ? h : 12; // the hour '0' should be '12'
  return `${h.toString().padStart(2, '0')}:${minutes} ${ampm}`;
};

const WorkforceDeployment: React.FC<Props> = ({ workers, onUpdateWorkers, shifts, userRole, reports }) => {
  const [activeView, setActiveView] = useState<'SafetyOfficer' | 'Supervisor' | 'Archives'>(
    userRole === 'Supervisor' ? 'Supervisor' : 'SafetyOfficer'
  );

  const [searchTerm, setSearchTerm] = useState('');
  const [viewingReport, setViewingReport] = useState<ShiftReport | null>(null);
  
  // Track separate start/end times for the "alarm-like" picker
  const [deploymentInputs, setDeploymentInputs] = useState<Record<string, { location: string, startTime: string, endTime: string }>>({});

  useEffect(() => {
    if (userRole === 'Supervisor') setActiveView('Supervisor');
    else if (userRole === 'SafetyOfficer') setActiveView('SafetyOfficer');
  }, [userRole]);

  // Initialize deployment inputs for cleared workers
  useEffect(() => {
    const initialInputs: Record<string, { location: string, startTime: string, endTime: string }> = {};
    workers.filter(w => w.safetyStatus === 'Cleared').forEach(w => {
      initialInputs[w.id] = { 
        location: OLFU_LOCATIONS[0], 
        startTime: "08:00",
        endTime: "17:00"
      };
    });
    setDeploymentInputs(prev => {
      const merged = { ...initialInputs };
      // Keep existing inputs if they were already modified
      Object.keys(prev).forEach(key => {
        if (merged[key]) merged[key] = prev[key];
      });
      return merged;
    });
  }, [workers]);

  const [selectedWorker, setSelectedWorker] = useState<Worker | null>(null);

  // Filtered reports for the Archive view
  const filteredReports = reports.filter(r => 
    r.workerName.toLowerCase().includes(searchTerm.toLowerCase()) || 
    r.location.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const pendingCount = workers.filter(w => w.safetyStatus === 'Pending' || w.safetyStatus === 'Rejected').length;
  const clearedCount = workers.filter(w => w.safetyStatus === 'Cleared').length;
  const deployedCount = workers.filter(w => w.safetyStatus === 'Deployed').length;

  const [checklist, setChecklist] = useState<SafetyChecklist>({
    ppeCheck: false,
    trainingValid: false,
    healthCheck: false,
    siteInduction: false,
    equipmentSafety: false
  });

  const handleOpenChecklist = (worker: Worker) => {
    setSelectedWorker(worker);
    setChecklist({ 
      ppeCheck: false, 
      trainingValid: false, 
      healthCheck: false, 
      siteInduction: false, 
      equipmentSafety: false 
    });
  };

  const submitSafetyDecision = (status: 'Cleared' | 'Rejected') => {
    if (!selectedWorker) return;
    const updatedWorkers = workers.map(w => 
      w.id === selectedWorker.id ? { ...w, safetyStatus: status } : w
    );
    onUpdateWorkers(updatedWorkers);
    setSelectedWorker(null);
  };

  const updateDeploymentInput = (workerId: string, field: 'location' | 'startTime' | 'endTime', value: string) => {
    setDeploymentInputs(prev => ({
      ...prev,
      [workerId]: {
        ...prev[workerId],
        [field]: value
      }
    }));
  };

  const handleDeploy = (workerId: string) => {
    const input = deploymentInputs[workerId];
    if (!input) return;

    // Concatenate for the worker's assignedTime record
    const formattedTime = `${formatTo12Hr(input.startTime)} - ${formatTo12Hr(input.endTime)}`;

    const updatedWorkers = workers.map(w => 
      w.id === workerId ? { 
        ...w, 
        safetyStatus: 'Deployed', 
        status: 'Active',
        currentLocation: input.location,
        assignedTime: formattedTime
      } as Worker : w
    );
    onUpdateWorkers(updatedWorkers);
  };

  const handleRecall = (workerId: string) => {
    const updatedWorkers = workers.map(w => 
      w.id === workerId ? { 
        ...w, 
        safetyStatus: 'Cleared', 
        status: 'Active',
        currentLocation: 'RISE Tower (Headquarters)',
        assignedTime: undefined
      } as Worker : w
    );
    onUpdateWorkers(updatedWorkers);
  };

  const handlePrintReport = () => {
    window.print();
  };

  const renderSafetyOfficerView = () => (
    <div className="space-y-6 animate-fade-in">
      <div className="bg-green-50 border border-green-200 p-4 rounded-lg flex items-start gap-3">
        <ClipboardCheck className="text-green-600 mt-1" />
        <div>
          <h3 className="font-bold text-green-800">Safety Officer Dashboard</h3>
          <p className="text-sm text-green-600">
            You have <span className="font-bold">{pendingCount}</span> workers waiting for safety clearance.
          </p>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-4 border-b border-slate-200 bg-slate-50 flex justify-between items-center">
          <h4 className="font-bold text-slate-700">Pending Safety Reviews</h4>
          <span className="text-xs bg-orange-100 text-orange-700 px-2 py-1 rounded-full font-bold">Action Required</span>
        </div>
        
        {workers.filter(w => w.safetyStatus === 'Pending' || w.safetyStatus === 'Rejected').length === 0 ? (
          <div className="p-8 text-center text-slate-400">
            <CheckCircle2 size={48} className="mx-auto mb-3 text-green-200" />
            <p>All workers have been reviewed!</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="px-6 py-4 font-semibold text-slate-700">Worker</th>
                  <th className="px-6 py-4 font-semibold text-slate-700">Role</th>
                  <th className="px-6 py-4 font-semibold text-slate-700">Health Status</th>
                  <th className="px-6 py-4 font-semibold text-slate-700">Status</th>
                  <th className="px-6 py-4 font-semibold text-slate-700">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {workers.filter(w => w.safetyStatus === 'Pending' || w.safetyStatus === 'Rejected').map(worker => (
                  <tr key={worker.id} className="hover:bg-slate-50">
                    <td className="px-6 py-4 font-medium text-slate-900">{worker.name}</td>
                    <td className="px-6 py-4 text-slate-500">{worker.role}</td>
                    <td className="px-6 py-4">
                       {worker.fatigueLevel > 30 ? (
                         <span className="text-orange-600 flex items-center gap-1"><AlertTriangle size={14}/> Fatigue {worker.fatigueLevel}%</span>
                       ) : (
                         <span className="text-green-600 flex items-center gap-1"><CheckCircle2 size={14}/> Fit</span>
                       )}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-bold ${
                        worker.safetyStatus === 'Rejected' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'
                      }`}>
                        {worker.safetyStatus.toUpperCase()}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <button 
                        onClick={() => handleOpenChecklist(worker)}
                        className="bg-green-600 text-white px-3 py-1.5 rounded text-xs font-medium hover:bg-green-700 transition shadow-sm"
                      >
                        Verify & Clear
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );

  const renderSupervisorView = () => (
    <div className="space-y-6 animate-fade-in">
      <div className="bg-blue-50 border border-blue-200 p-4 rounded-lg flex items-start gap-3">
        <Briefcase className="text-blue-600 mt-1" />
        <div>
          <h3 className="font-bold text-blue-800">Supervisor Dashboard</h3>
          <p className="text-sm text-blue-600">Configure site deployment and specific schedules for OLFU Valenzuela Campus staff.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="flex flex-col h-[650px] bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-6 bg-green-50 border-b border-green-100 flex justify-between items-center">
             <div className="flex items-center gap-2">
                <ShieldCheck className="text-green-600" size={20} />
                <h4 className="font-black text-green-900 uppercase tracking-tight">Ready for Deployment</h4>
             </div>
             <span className="bg-white text-green-700 px-3 py-1 rounded-full text-xs font-black shadow-sm border border-green-100">{clearedCount}</span>
          </div>
          
          <div className="p-6 overflow-y-auto space-y-4 flex-1 bg-slate-50/50">
            {workers.filter(w => w.safetyStatus === 'Cleared').length === 0 ? (
               <div className="h-full flex flex-col items-center justify-center text-slate-400 text-center px-10">
                  <UserCheck size={48} className="opacity-20 mb-4" />
                  <p className="text-sm font-bold uppercase">No Cleared Personnel</p>
                  <p className="text-xs mt-1">Wait for Safety Officer to verify staff bio-metrics.</p>
               </div>
            ) : (
              workers.filter(w => w.safetyStatus === 'Cleared').map(worker => (
                <div key={worker.id} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-all">
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex items-center gap-3">
                       <div className="w-10 h-10 rounded-xl bg-green-50 flex items-center justify-center text-green-700 font-black">
                          {worker.name.charAt(0)}
                       </div>
                       <div>
                          <p className="font-black text-slate-800">{worker.name}</p>
                          <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">{worker.role}</p>
                       </div>
                    </div>
                  </div>

                  <div className="space-y-3 pt-3 border-t border-slate-100">
                    <div className="space-y-1">
                      <label className="text-[9px] font-black text-slate-400 uppercase flex items-center gap-1">
                        <Map size={10} /> Choose Location
                      </label>
                      <select 
                        className="w-full text-xs font-bold border border-slate-200 rounded-xl px-3 py-2.5 bg-slate-50 outline-none focus:ring-2 focus:ring-green-500"
                        value={deploymentInputs[worker.id]?.location || OLFU_LOCATIONS[0]}
                        onChange={(e) => updateDeploymentInput(worker.id, 'location', e.target.value)}
                      >
                        {OLFU_LOCATIONS.map((loc, i) => <option key={i} value={loc}>{loc}</option>)}
                      </select>
                    </div>

                    <div className="space-y-2">
                      <label className="text-[9px] font-black text-slate-400 uppercase flex items-center gap-1">
                        <Clock size={10} /> Shift Time (Alarm-Style Picker)
                      </label>
                      <div className="flex items-center gap-2">
                        <div className="flex-1 space-y-1">
                          <p className="text-[8px] font-bold text-slate-300 uppercase">Start Time</p>
                          <input 
                            type="time"
                            className="w-full text-xs font-bold border border-slate-200 rounded-xl px-2 py-2 bg-slate-50 outline-none focus:ring-2 focus:ring-green-500"
                            value={deploymentInputs[worker.id]?.startTime || "08:00"}
                            onChange={(e) => updateDeploymentInput(worker.id, 'startTime', e.target.value)}
                          />
                        </div>
                        <div className="pt-4 text-slate-300 font-bold">to</div>
                        <div className="flex-1 space-y-1">
                          <p className="text-[8px] font-bold text-slate-300 uppercase">End Time</p>
                          <input 
                            type="time"
                            className="w-full text-xs font-bold border border-slate-200 rounded-xl px-2 py-2 bg-slate-50 outline-none focus:ring-2 focus:ring-green-500"
                            value={deploymentInputs[worker.id]?.endTime || "17:00"}
                            onChange={(e) => updateDeploymentInput(worker.id, 'endTime', e.target.value)}
                          />
                        </div>
                      </div>
                    </div>

                    <button 
                      onClick={() => handleDeploy(worker.id)}
                      className="w-full bg-green-700 hover:bg-green-800 text-white font-black py-3 rounded-xl flex items-center justify-center gap-2 mt-2 transition-all shadow-lg shadow-green-900/10 active:scale-95 text-xs uppercase tracking-tight"
                    >
                      <ArrowRight size={16}/> Deploy to Site
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="flex flex-col h-[650px] bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-6 bg-blue-50 border-b border-blue-100 flex justify-between items-center">
             <div className="flex items-center gap-2">
                <Activity className="text-blue-600" size={20} />
                <h4 className="font-black text-blue-900 uppercase tracking-tight">Active Operations Monitor</h4>
             </div>
             <span className="bg-white text-blue-700 px-3 py-1 rounded-full text-xs font-black shadow-sm border border-blue-100">{deployedCount}</span>
          </div>
          <div className="p-6 overflow-y-auto space-y-4 flex-1 bg-slate-50/50">
            {workers.filter(w => w.safetyStatus === 'Deployed').length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-slate-400 text-center px-10">
                 <MapPin size={48} className="opacity-20 mb-4" />
                 <p className="text-sm font-bold uppercase">No Active Deployments</p>
                 <p className="text-xs mt-1">Staff will appear here once deployed to OLFU facilities.</p>
              </div>
            ) : (
              workers.filter(w => w.safetyStatus === 'Deployed').map(worker => (
                <div key={worker.id} className="bg-white p-5 rounded-2xl border border-blue-200 shadow-sm flex flex-col gap-3 group transition-all hover:border-blue-400">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-black text-slate-800">{worker.name}</p>
                      <p className="text-[10px] text-slate-500 font-bold uppercase">{worker.role}</p>
                    </div>
                    <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
                  </div>
                  
                  <div className="grid grid-cols-1 gap-2 bg-slate-50 p-3 rounded-xl border border-slate-100">
                    <div className="flex items-center gap-2">
                      <MapPin size={12} className="text-blue-600"/>
                      <p className="text-[11px] font-black text-slate-700 uppercase tracking-tighter">
                        {worker.currentLocation}
                      </p>
                    </div>
                    {worker.assignedTime && (
                      <div className="flex items-center gap-2">
                        <Clock size={12} className="text-blue-600"/>
                        <p className="text-[10px] font-bold text-slate-600">
                          {worker.assignedTime}
                        </p>
                      </div>
                    )}
                  </div>

                  <button 
                    onClick={() => handleRecall(worker.id)} 
                    className="w-full text-[10px] font-black uppercase border border-slate-200 text-slate-400 hover:bg-red-50 hover:text-red-600 hover:border-red-100 py-2 rounded-lg transition-all flex items-center justify-center gap-2"
                  >
                    <RotateCcw size={12} /> Recall to HQ
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );

  const renderArchivesView = () => (
    <div className="space-y-6 animate-fade-in">
      <div className="bg-slate-900 text-white p-6 rounded-2xl shadow-xl flex justify-between items-center border border-indigo-500/30">
        <div className="flex items-center gap-4">
           <div className="p-3 bg-indigo-600 rounded-xl">
             <History size={24} />
           </div>
           <div>
              <h3 className="text-xl font-black uppercase tracking-tight">Operational Archives</h3>
              <p className="text-xs text-slate-400 font-medium">Recorded staff reports and shift snapshots.</p>
           </div>
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
          <input 
            type="text" 
            placeholder="Search staff or location..." 
            className="bg-white/10 border border-white/20 rounded-xl pl-10 pr-4 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500 transition-all w-64"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {filteredReports.length === 0 ? (
        <div className="bg-white rounded-3xl p-16 text-center border border-slate-200 shadow-sm">
           <FileSearch className="mx-auto mb-6 text-slate-200" size={64} />
           <p className="text-slate-400 font-bold uppercase tracking-widest text-sm">No recorded reports found.</p>
           <p className="text-xs text-slate-300 mt-2">Completed staff shifts will automatically populate here.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
           {filteredReports.map((report) => (
             <div key={report.id} className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden hover:shadow-lg transition-all border-t-4 border-t-indigo-500">
               {report.completionPhoto && (
                 <div className="h-40 overflow-hidden border-b border-slate-100">
                   <img src={report.completionPhoto} className="w-full h-full object-cover" alt="Shift evidence" />
                 </div>
               )}
               <div className="p-5 border-b border-slate-100 flex justify-between items-start">
                  <div>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Staff Member</p>
                    <h4 className="font-black text-slate-800 text-lg">{report.workerName}</h4>
                  </div>
                  <div className="bg-slate-50 px-2 py-1 rounded text-[9px] font-black text-slate-500 border border-slate-200 uppercase">
                    {report.id}
                  </div>
               </div>
               
               <div className="p-5 space-y-4">
                  <div className="flex gap-4">
                     <div className="flex-1">
                        <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Location</p>
                        <p className="text-xs font-black text-slate-700 flex items-center gap-1">
                          <MapPin size={12} className="text-indigo-500" /> {report.location.split(' ')[0]}
                        </p>
                     </div>
                     <div className="flex-1">
                        <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Completion</p>
                        <p className="text-xs font-black text-slate-700 flex items-center gap-1">
                          <Calendar size={12} className="text-indigo-500" /> {report.time}
                        </p>
                     </div>
                  </div>
               </div>
               
               <button 
                 onClick={() => setViewingReport(report)}
                 className="w-full bg-slate-50 py-3 text-[10px] font-black text-indigo-600 uppercase border-t border-slate-100 hover:bg-indigo-600 hover:text-white transition-all flex items-center justify-center gap-2"
               >
                 <FileSearch size={14} /> Full Record Access
               </button>
             </div>
           ))}
        </div>
      )}
    </div>
  );

  // Check if all mandatory items are checked
  const isChecklistValid = checklist.ppeCheck && checklist.healthCheck && checklist.siteInduction && checklist.equipmentSafety;

  return (
    <div className="space-y-6">
      {/* Printable Report View (Hidden except for printing) */}
      {viewingReport && (
        <div className="hidden print:block p-12 bg-white text-slate-900 min-h-screen relative overflow-hidden font-sans">
          <div className="flex justify-between items-start border-b-4 border-green-800 pb-6 mb-8 relative">
            <div className="flex items-center gap-6">
              <div className="w-20 h-20"><Logo /></div>
              <div>
                <h1 className="text-2xl font-black text-green-900 tracking-tight leading-tight">Our Lady of Fatima University</h1>
                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em] mb-1">General Services Department</p>
                <p className="text-[10px] text-green-700 font-semibold italic">Valenzuela Main Campus • SafetyNet Compliance Report</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-[8px] font-bold text-slate-400 uppercase tracking-[0.3em]">Official Document ID</p>
              <p className="text-xs font-mono font-bold">SN-V-2025-ARCHIVE-{viewingReport.id}</p>
            </div>
          </div>
          
          <div className="bg-slate-900 text-white px-6 py-3 rounded mb-8 flex justify-between items-center shadow-lg">
            <h2 className="text-sm font-black uppercase tracking-[0.2em]">ARCHIVED DEPLOYMENT RECORD</h2>
            <div className="text-right">
              <p className="text-[8px] opacity-60 font-bold uppercase">Archive Record Date</p>
              <p className="text-[10px] font-bold">{viewingReport.date} | {viewingReport.time}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8 mb-8">
            <div className="space-y-6">
              <div className="border-l-4 border-green-700 pl-4 bg-slate-50 p-4 rounded-r-xl">
                <h3 className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-2">Personnel File</h3>
                <p className="text-lg font-black text-slate-900">{viewingReport.workerName}</p>
                <p className="text-[10px] text-slate-400">Staff ID: OLFU-GS-{viewingReport.workerId}</p>
              </div>
              <div className="border-l-4 border-indigo-700 pl-4 bg-slate-50 p-4 rounded-r-xl">
                <h3 className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-2">Deployment Site</h3>
                <p className="text-sm font-bold text-slate-900">{viewingReport.location}</p>
              </div>
            </div>
            
            <div className="bg-white p-6 rounded-2xl border-2 border-slate-100 flex flex-col justify-center">
               <div className="flex items-center gap-2 mb-4">
                 <Activity className="text-green-700" size={16} />
                 <h3 className="text-[9px] font-black text-slate-600 uppercase tracking-widest">Recorded Vitals</h3>
               </div>
               <table className="w-full text-sm">
                  <tbody className="divide-y divide-slate-100">
                    <tr className="py-2">
                      <td className="py-2 text-slate-400 font-bold uppercase text-[9px]">Heart Rate</td>
                      <td className="py-2 text-right font-black text-slate-800">{viewingReport.finalVitals.hr} BPM</td>
                    </tr>
                    <tr className="py-2">
                      <td className="py-2 text-slate-400 font-bold uppercase text-[9px]">Body Temperature</td>
                      <td className="py-2 text-right font-black text-slate-800">{viewingReport.finalVitals.temp} °C</td>
                    </tr>
                  </tbody>
               </table>
            </div>
          </div>

          {viewingReport.completionPhoto && (
            <div className="mb-8 p-4 bg-slate-50 rounded-2xl border-2 border-slate-100">
               <h3 className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-2">Visual Evidence Snapshot</h3>
               <img src={viewingReport.completionPhoto} className="w-full h-80 object-cover rounded-xl shadow-sm border border-slate-200" alt="Archive Evidence" />
            </div>
          )}

          <div className="mt-12 flex justify-between gap-12">
            <div className="flex-1 border-t border-slate-300 pt-2 text-center">
              <p className="text-[8px] font-bold text-slate-400 uppercase">Supervisor Verifier</p>
            </div>
            <div className="flex-1 border-t border-slate-300 pt-2 text-center">
              <p className="text-[8px] font-bold text-slate-400 uppercase">Official Safety Seal</p>
            </div>
          </div>
        </div>
      )}

      {/* Screen Interface */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 print:hidden">
        <div>
           <h2 className="text-2xl font-black text-slate-800 tracking-tight uppercase">Operational Force Dashboard</h2>
           <p className="text-slate-500 text-sm font-medium">OLFU Valenzuela Campus • Tactical Intelligence Unit</p>
        </div>
        
        {(userRole === 'Admin' || userRole === 'Supervisor' || userRole === 'SafetyOfficer') && (
          <div className="bg-white border border-slate-200 rounded-2xl p-1.5 flex gap-1.5 shadow-sm">
            {(userRole === 'Admin' || userRole === 'SafetyOfficer') && (
              <button
                onClick={() => setActiveView('SafetyOfficer')}
                className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all flex items-center gap-2 ${
                  activeView === 'SafetyOfficer' 
                  ? 'bg-green-100 text-green-700 shadow-sm border border-green-200' 
                  : 'text-slate-400 hover:bg-slate-50'
                }`}
              >
                Clearance
                {pendingCount > 0 && <span className="bg-red-500 text-white text-[9px] w-4 h-4 flex items-center justify-center rounded-full font-black">{pendingCount}</span>}
              </button>
            )}
            {(userRole === 'Admin' || userRole === 'Supervisor') && (
              <>
                <button
                  onClick={() => setActiveView('Supervisor')}
                  className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all flex items-center gap-2 ${
                    activeView === 'Supervisor' 
                    ? 'bg-blue-100 text-blue-700 shadow-sm border border-blue-200' 
                    : 'text-slate-400 hover:bg-slate-50'
                  }`}
                >
                  Deployment
                  {clearedCount > 0 && <span className="bg-green-500 text-white text-[9px] w-4 h-4 flex items-center justify-center rounded-full font-black">{clearedCount}</span>}
                </button>
                <button
                  onClick={() => setActiveView('Archives')}
                  className={`px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all flex items-center gap-2 ${
                    activeView === 'Archives' 
                    ? 'bg-slate-900 text-white shadow-xl' 
                    : 'text-slate-400 hover:bg-slate-50'
                  }`}
                >
                  Record Archive
                  {reports.length > 0 && <span className="bg-indigo-500 text-white text-[9px] w-4 h-4 flex items-center justify-center rounded-full font-black">{reports.length}</span>}
                </button>
              </>
            )}
          </div>
        )}
      </div>

      {activeView === 'SafetyOfficer' && renderSafetyOfficerView()}
      {activeView === 'Supervisor' && renderSupervisorView()}
      {activeView === 'Archives' && renderArchivesView()}

      {/* Report Viewer Modal for Supervisor */}
      {viewingReport && (
        <div className="fixed inset-0 bg-black/80 z-[60] flex items-center justify-center p-4 backdrop-blur-md print:hidden animate-fade-in">
           <div className="bg-white rounded-[2rem] shadow-2xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]">
              <div className="p-6 bg-slate-900 text-white flex justify-between items-center">
                 <div className="flex items-center gap-3">
                    <FileSearch className="text-indigo-400" />
                    <div>
                       <h3 className="font-black uppercase tracking-tight">Shift Record Detail</h3>
                       <p className="text-[10px] text-slate-400 font-bold uppercase">{viewingReport.id}</p>
                    </div>
                 </div>
                 <button onClick={() => setViewingReport(null)} className="p-2 hover:bg-white/10 rounded-full transition-colors">
                    <X size={24} />
                 </button>
              </div>
              
              <div className="flex-1 overflow-y-auto p-8 space-y-8">
                 <div className="flex items-center gap-6 pb-6 border-b border-slate-100">
                    <div className="w-16 h-16 rounded-2xl bg-indigo-50 flex items-center justify-center text-indigo-700 font-black text-2xl border-2 border-indigo-100">
                       {viewingReport.workerName.charAt(0)}
                    </div>
                    <div>
                       <h4 className="text-2xl font-black text-slate-900">{viewingReport.workerName}</h4>
                       <div className="flex gap-4 mt-1">
                          <p className="text-xs font-bold text-slate-400 uppercase flex items-center gap-1.5"><MapPin size={14} className="text-indigo-500"/> {viewingReport.location}</p>
                          <p className="text-xs font-bold text-slate-400 uppercase flex items-center gap-1.5"><Calendar size={14} className="text-indigo-500"/> {viewingReport.date}</p>
                       </div>
                    </div>
                 </div>

                 <div className="grid grid-cols-2 gap-6">
                    <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100">
                       <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Final Health Check</p>
                       <div className="space-y-3">
                          <div className="flex justify-between items-center">
                             <span className="text-xs font-bold text-slate-600">Heart Rate</span>
                             <span className="font-black text-slate-900">{viewingReport.finalVitals.hr} BPM</span>
                          </div>
                          <div className="flex justify-between items-center">
                             <span className="text-xs font-bold text-slate-600">Temperature</span>
                             <span className="font-black text-slate-900">{viewingReport.finalVitals.temp} °C</span>
                          </div>
                       </div>
                    </div>
                    <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100">
                       <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Shift Metadata</p>
                       <div className="space-y-3">
                          <div className="flex justify-between items-center">
                             <span className="text-xs font-bold text-slate-600">Completion</span>
                             <span className="font-black text-slate-900">{viewingReport.time}</span>
                          </div>
                          <div className="flex justify-between items-center">
                             <span className="text-xs font-bold text-slate-600">Safety ID</span>
                             <span className="text-[10px] font-black text-slate-400 font-mono">#{viewingReport.workerId}</span>
                          </div>
                       </div>
                    </div>
                 </div>

                 {viewingReport.completionPhoto && (
                    <div className="space-y-3">
                       <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Work Evidence Photo</p>
                       <div className="rounded-3xl overflow-hidden border-2 border-slate-100 shadow-inner bg-slate-100 h-64">
                          <img src={viewingReport.completionPhoto} className="w-full h-full object-cover" alt="Evidence" />
                       </div>
                    </div>
                 )}
              </div>

              <div className="p-6 bg-slate-50 border-t border-slate-100 flex gap-4">
                 <button 
                   onClick={() => setViewingReport(null)}
                   className="flex-1 py-4 text-slate-500 font-black uppercase text-xs tracking-widest hover:text-slate-800 transition-colors"
                 >
                   Close Details
                 </button>
                 <button 
                   onClick={handlePrintReport}
                   className="flex-[2] bg-indigo-600 hover:bg-indigo-700 text-white font-black py-4 rounded-2xl flex items-center justify-center gap-3 shadow-xl transition-all active:scale-95 text-xs uppercase tracking-widest"
                 >
                    <Printer size={18} /> Export as Official PDF
                 </button>
              </div>
           </div>
        </div>
      )}

      {selectedWorker && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm print:hidden">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden animate-fade-in border border-slate-200">
            <div className="bg-green-700 p-6 text-white flex justify-between items-center">
              <h3 className="font-black uppercase tracking-widest flex items-center gap-3">
                <FileSignature size={24}/> Safety Clearance Verification
              </h3>
              <button onClick={() => setSelectedWorker(null)}><XCircle className="opacity-80 hover:opacity-100"/></button>
            </div>
            
            <div className="p-8 space-y-6">
              <div className="flex justify-between items-center bg-slate-50 p-5 rounded-2xl border border-slate-100 shadow-inner">
                <div>
                  <p className="font-black text-slate-800 text-lg">{selectedWorker.name}</p>
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">{selectedWorker.role}</p>
                </div>
                <div className="text-right">
                   <p className="text-[10px] font-black text-slate-400 uppercase mb-1">Fatigue Score</p>
                   <p className="font-black text-slate-800">{selectedWorker.fatigueLevel}%</p>
                </div>
              </div>

              <div className="bg-gradient-to-br from-green-50 to-emerald-50 border border-green-100 p-5 rounded-2xl relative">
                <h4 className="text-[10px] font-black text-green-800 uppercase tracking-[0.2em] mb-1 flex items-center gap-2">
                  <ShieldCheck size={14}/> Mandatory Verification Protocol
                </h4>
                <p className="text-[10px] text-slate-500 font-medium">All items below must be verified for operational readiness.</p>
              </div>

              <div className="space-y-3">
                {/* Mandatory Checkbox Group */}
                <div className="space-y-2">
                  <label className="flex items-center gap-3 p-3 border-2 border-slate-100 rounded-xl hover:bg-slate-50 cursor-pointer transition-all active:scale-98 group">
                    <input type="checkbox" className="w-4 h-4 text-green-700 rounded focus:ring-green-500 border-slate-300" 
                      checked={checklist.ppeCheck}
                      onChange={e => setChecklist({...checklist, ppeCheck: e.target.checked})}
                    />
                    <div className="flex-1">
                      <span className="text-[11px] font-black text-slate-700 uppercase tracking-wide group-hover:text-green-700 transition-colors">Visual PPE Verification</span>
                      <p className="text-[9px] text-slate-400">Hard hat, high-vis vest, and proper footwear confirmed.</p>
                    </div>
                  </label>

                  <label className="flex items-center gap-3 p-3 border-2 border-slate-100 rounded-xl hover:bg-slate-50 cursor-pointer transition-all active:scale-98 group">
                    <input type="checkbox" className="w-4 h-4 text-green-700 rounded focus:ring-green-500 border-slate-300" 
                      checked={checklist.healthCheck}
                      onChange={e => setChecklist({...checklist, healthCheck: e.target.checked})}
                    />
                    <div className="flex-1">
                      <span className="text-[11px] font-black text-slate-700 uppercase tracking-wide group-hover:text-green-700 transition-colors">Physical Readiness Assessment</span>
                      <p className="text-[9px] text-slate-400">Worker vitals (HR/Temp) are within OLFU safety ranges.</p>
                    </div>
                  </label>

                  <label className="flex items-center gap-3 p-3 border-2 border-slate-100 rounded-xl hover:bg-slate-50 cursor-pointer transition-all active:scale-98 group">
                    <input type="checkbox" className="w-4 h-4 text-green-700 rounded focus:ring-green-500 border-slate-300" 
                      checked={checklist.siteInduction}
                      onChange={e => setChecklist({...checklist, siteInduction: e.target.checked})}
                    />
                    <div className="flex-1">
                      <span className="text-[11px] font-black text-slate-700 uppercase tracking-wide group-hover:text-green-700 transition-colors">Site Safety Induction</span>
                      <p className="text-[9px] text-slate-400">Worker has been briefed on zone-specific hazards.</p>
                    </div>
                  </label>

                  <label className="flex items-center gap-3 p-3 border-2 border-slate-100 rounded-xl hover:bg-slate-50 cursor-pointer transition-all active:scale-98 group">
                    <input type="checkbox" className="w-4 h-4 text-green-700 rounded focus:ring-green-500 border-slate-300" 
                      checked={checklist.equipmentSafety}
                      onChange={e => setChecklist({...checklist, equipmentSafety: e.target.checked})}
                    />
                    <div className="flex-1">
                      <span className="text-[11px] font-black text-slate-700 uppercase tracking-wide group-hover:text-green-700 transition-colors">Equipment & Tools Inspection</span>
                      <p className="text-[9px] text-slate-400">Assigned tools are inspected and safe for operation.</p>
                    </div>
                  </label>
                </div>
              </div>
            </div>

            <div className="p-6 bg-slate-50 border-t border-slate-200 flex gap-4">
              <button 
                onClick={() => submitSafetyDecision('Rejected')}
                className="flex-1 bg-white border-2 border-red-200 text-red-600 font-black py-4 rounded-2xl hover:bg-red-50 transition uppercase text-xs tracking-widest shadow-sm"
              >
                Reject Clearance
              </button>
              <button 
                onClick={() => submitSafetyDecision('Cleared')}
                disabled={!isChecklistValid}
                className="flex-1 bg-green-700 text-white font-black py-4 rounded-2xl hover:bg-green-800 transition disabled:opacity-50 disabled:cursor-not-allowed shadow-xl uppercase text-xs tracking-widest flex items-center justify-center gap-2"
              >
                {!isChecklistValid && <Clock size={14} />}
                Finalize & Clear
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default WorkforceDeployment;
