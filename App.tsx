
import React, { useState, useEffect, useCallback } from 'react';
import Dashboard from './components/Dashboard';
import IncidentAnalysis from './components/IncidentAnalysis';
import SafetyMonitoring from './components/SafetyMonitoring';
import WorkforceDeployment from './components/WorkforceDeployment';
import Login from './components/Login';
import UserManagement from './components/UserManagement';
import TechnicianPortal from './components/TechnicianPortal';
import ScheduleOptimizer from './components/ScheduleOptimizer';
import Logo from './components/Logo';
import { api } from './api';
import { mockShifts } from './mockData';
import { User, UserRole, Worker, Shift, ShiftReport, Incident } from './types';
import { 
  LayoutDashboard, Users, ShieldAlert, FileWarning, 
  Menu, LogOut, HardHat, Activity, ClipboardCheck, 
  UserCog, Wifi, WifiOff, Battery, ShieldCheck, Zap
} from 'lucide-react';

type View = 'dashboard' | 'monitoring' | 'deployment' | 'incidents' | 'users' | 'portal' | 'optimizer';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [currentView, setCurrentView] = useState<View>('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  
  const [globalWorkers, setGlobalWorkers] = useState<Worker[]>([]);
  const [globalUsers, setGlobalUsers] = useState<User[]>([]);
  const [shiftReports, setShiftReports] = useState<ShiftReport[]>([]);
  const [incidents, setIncidents] = useState<Incident[]>([]);

  useEffect(() => {
    const handleStatus = () => setIsOnline(navigator.onLine);
    window.addEventListener('online', handleStatus);
    window.addEventListener('offline', handleStatus);
    return () => {
      window.removeEventListener('online', handleStatus);
      window.removeEventListener('offline', handleStatus);
    };
  }, []);

  const syncDatabase = useCallback(async () => {
    try {
      const [usersData, workersData, reportsData, incidentsData] = await Promise.all([
        api.getUsers(),
        api.getWorkers(),
        api.getReports(),
        api.getIncidents()
      ]);
      setGlobalUsers(usersData || []);
      setGlobalWorkers(workersData || []);
      setShiftReports(reportsData || []);
      setIncidents(incidentsData || []);
    } catch (err) {
      console.error("Storage sync failed.");
    }
  }, []);

  useEffect(() => {
    const init = async () => {
      setIsLoading(true);
      await syncDatabase();
      setTimeout(() => setIsLoading(false), 800);
    };
    init();
  }, [syncDatabase]);

  const handleLogin = async (loggedInUser: User) => {
    setIsLoading(true);
    await syncDatabase();
    setUser(loggedInUser);
    setIsLoading(false);
    if (loggedInUser.role === 'Staff') setCurrentView('portal');
    else setCurrentView('dashboard');
  };

  const handleLogout = () => {
    setUser(null);
    setCurrentView('dashboard');
  };

  const handleUpdateWorkers = async (updatedWorkers: Worker[]) => {
    setGlobalWorkers(updatedWorkers);
    const changed = updatedWorkers.find((w, i) => JSON.stringify(w) !== JSON.stringify(globalWorkers[i]));
    if (changed && changed.id) {
      await api.updateWorker(changed.id, changed);
    }
  };

  const renderContent = () => {
    if (!user) return null;
    switch (currentView) {
      case 'dashboard': return <Dashboard workers={globalWorkers} incidents={incidents} user={user} setView={setCurrentView} />;
      case 'monitoring': return <SafetyMonitoring initialWorkers={globalWorkers} />;
      case 'deployment': return <WorkforceDeployment workers={globalWorkers} onUpdateWorkers={handleUpdateWorkers} shifts={mockShifts} userRole={user.role} reports={shiftReports} />;
      case 'optimizer': return <ScheduleOptimizer workers={globalWorkers} shifts={mockShifts} />;
      case 'incidents': return <IncidentAnalysis incidents={incidents} />;
      case 'users': return <UserManagement users={globalUsers} onAddUser={async (u) => { const r = await api.createUser(u); setGlobalUsers([...globalUsers, r]); }} onEditUser={async (u) => { setGlobalUsers(globalUsers.map(x => x.id === u.id ? u : x)); }} onAddWorker={async (w) => setGlobalWorkers([...globalWorkers, w])} onDeleteUser={async (id) => setGlobalUsers(globalUsers.filter(u => u.id !== id))} />;
      case 'portal': return <TechnicianPortal user={user} workers={globalWorkers} shifts={mockShifts as Shift[]} onAddReport={api.createReport} onUpdateWorkers={handleUpdateWorkers} onLogout={handleLogout} />;
      default: return <Dashboard workers={globalWorkers} incidents={incidents} user={user} setView={setCurrentView} />;
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center text-white">
        <div className="w-12 h-12 border-4 border-green-500 border-t-transparent rounded-full animate-spin mb-6"></div>
        <p className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-500">System Handshake...</p>
      </div>
    );
  }

  if (!user) return <Login onLogin={handleLogin} users={globalUsers} />;

  const NavItem = ({ view, label, icon: Icon, allowedRoles }: { view: View; label: string; icon: any; allowedRoles?: UserRole[] }) => {
    if (allowedRoles && !allowedRoles.includes(user.role)) return null;
    return (
      <button
        onClick={() => { setCurrentView(view); setIsSidebarOpen(false); }}
        className={`w-full flex items-center space-x-3 px-4 py-3 rounded-2xl transition-all ${
          currentView === view ? 'bg-white text-green-800 font-black shadow-lg shadow-green-950/20' : 'text-white/60 hover:bg-white/10 hover:text-white'
        }`}
      >
        <Icon size={18} />
        <span className="text-xs font-bold uppercase tracking-tight">{label}</span>
      </button>
    );
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col lg:flex-row font-sans text-slate-900 overflow-hidden">
      <aside className={`fixed inset-y-0 left-0 z-50 w-72 bg-green-800 text-white transform transition-transform duration-300 lg:translate-x-0 lg:static ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="p-8 border-b border-white/10 flex items-center gap-4">
          <div className="w-12 h-12 bg-white rounded-2xl p-1 shadow-2xl"><Logo /></div>
          <div>
            <span className="font-black text-lg tracking-tighter uppercase leading-none block">SafetyNet</span>
            <span className="text-[9px] font-black uppercase tracking-widest text-green-200 opacity-60">Valenzuela Ops</span>
          </div>
        </div>
        <nav className="p-4 mt-4 space-y-2">
          <NavItem view="dashboard" label="Command Hub" icon={LayoutDashboard} allowedRoles={['Admin', 'Supervisor', 'SafetyOfficer']} />
          <NavItem view="deployment" label="Deployment" icon={ClipboardCheck} allowedRoles={['Admin', 'SafetyOfficer', 'Supervisor']} />
          <NavItem view="optimizer" label="AI Optimizer" icon={Zap} allowedRoles={['Admin', 'Supervisor']} />
          <NavItem view="monitoring" label="Live Telemetry" icon={Activity} allowedRoles={['Admin', 'SafetyOfficer', 'Supervisor']} />
          <NavItem view="incidents" label="Risk History" icon={FileWarning} allowedRoles={['Admin', 'SafetyOfficer']} />
          <NavItem view="users" label="App Setup" icon={UserCog} allowedRoles={['Admin']} />
          <NavItem view="portal" label="Worker Deck" icon={HardHat} allowedRoles={['Staff']} />
        </nav>
        <div className="absolute bottom-0 w-full p-6">
          <button onClick={handleLogout} className="w-full flex items-center justify-center gap-3 py-4 bg-white/10 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-white/20 transition-all">
            <LogOut size={16} /> Log Out
          </button>
        </div>
      </aside>

      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        <header className="bg-white border-b border-slate-200 px-8 py-4 flex justify-between items-center z-10">
          <div className="flex items-center gap-4">
            <button className="lg:hidden p-2 bg-slate-100 rounded-xl" onClick={() => setIsSidebarOpen(true)}><Menu size={20}/></button>
            <div className="flex items-center gap-3 px-4 py-2 bg-slate-50 border border-slate-200 rounded-2xl">
              {isOnline ? <Wifi size={14} className="text-green-600"/> : <WifiOff size={14} className="text-orange-500"/>}
              <span className={`text-[10px] font-black uppercase tracking-widest ${isOnline ? 'text-green-700' : 'text-orange-600'}`}>
                {isOnline ? 'Intelligence Active' : 'Offline Mode'}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">
            <span className="hidden sm:flex items-center gap-2"><Battery size={16} className="text-green-600"/> High Power</span>
            <span className="hidden sm:flex items-center gap-2"><ShieldCheck size={16} className="text-green-600"/> Encrypted</span>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-6 md:p-10 bg-slate-50/50">
          <div className="max-w-6xl mx-auto">{renderContent()}</div>
        </div>
      </main>
    </div>
  );
};

export default App;
