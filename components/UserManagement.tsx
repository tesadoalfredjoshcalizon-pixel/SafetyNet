
import React, { useState, useEffect } from 'react';
import { User, UserRole, Worker, SkillLevel } from '../types';
import { 
  UserCog, Trash2, Edit, X, Plus, Briefcase, 
  Save, Database, AlertTriangle, Globe, ShieldCheck, 
  Server, CheckCircle2, CloudUpload, Smartphone, Key, ExternalLink, Link
} from 'lucide-react';
import { api } from '../api';

interface Props {
  users: User[];
  onAddUser: (user: any) => void;
  onEditUser: (user: any) => void;
  onAddWorker: (worker: any) => void;
  onDeleteUser: (userId: string) => void;
}

const UserManagement: React.FC<Props> = ({ users, onAddUser, onEditUser, onAddWorker, onDeleteUser }) => {
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  
  const [readiness, setReadiness] = useState({
    https: window.location.protocol === 'https:',
    pwa: !!document.querySelector('link[rel="manifest"]'),
    camera: false,
    storage: 'IndexedDB (Local-First)'
  });

  useEffect(() => {
    navigator.mediaDevices.getUserMedia({ video: true })
      .then(() => setReadiness(r => ({ ...r, camera: true })))
      .catch(() => setReadiness(r => ({ ...r, camera: false })));
  }, []);

  const [newUser, setNewUser] = useState({
    name: '',
    username: '',
    role: 'Staff' as UserRole,
    jobTitle: ''
  });

  const [editingUser, setEditingUser] = useState<User | null>(null);

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUser.name || !newUser.username) return;

    const timestamp = Date.now();
    const userId = `u${timestamp}`;
    const workerId = `w${timestamp}`;
    
    const userToAdd: User = {
      id: userId,
      name: newUser.name,
      username: newUser.username.toLowerCase(),
      role: newUser.role,
      workerId: workerId
    };
    onAddUser(userToAdd);

    if (newUser.role !== 'Admin') {
      const workerToAdd: Worker = {
        id: workerId,
        name: newUser.name,
        role: newUser.jobTitle || newUser.role,
        skillLevel: SkillLevel.Junior,
        certifications: [],
        productivityScore: 100,
        fatigueLevel: 0,
        currentLocation: 'General Assembly',
        vitals: { heartRate: 75, bodyTemp: 36.5, oxygenLevel: 98 },
        ppeCompliant: true,
        status: 'Active',
        safetyStatus: 'Pending'
      };
      onAddWorker(workerToAdd);
    }

    setIsAddModalOpen(false);
    setNewUser({ name: '', username: '', role: 'Staff', jobTitle: '' });
  };

  const handleEditClick = (user: User) => {
    setEditingUser({ ...user });
    setIsEditModalOpen(true);
  };

  return (
    <div className="space-y-6 relative pb-20">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-black text-slate-800 tracking-tight uppercase">Control Center</h2>
          <p className="text-slate-500 text-sm font-medium">Manage OLFU safety permissions and deployment health.</p>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={() => setIsAddModalOpen(true)}
            className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest flex items-center gap-2 transition-all shadow-lg"
          >
            <Plus size={16} /> Add User
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Deployment Checklist & DNS Guide */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-slate-900 rounded-[2rem] p-8 text-white shadow-2xl border border-white/10">
            <h3 className="text-sm font-black uppercase tracking-widest text-indigo-400 mb-6 flex items-center gap-2">
              <CloudUpload size={18} /> Production Health
            </h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 bg-white/5 rounded-xl border border-white/10">
                <span className="text-xs font-bold text-slate-300">SSL/HTTPS</span>
                {readiness.https ? <CheckCircle2 size={16} className="text-green-500" /> : <AlertTriangle size={16} className="text-orange-500" />}
              </div>
              <div className="flex items-center justify-between p-3 bg-white/5 rounded-xl border border-white/10">
                <span className="text-xs font-bold text-slate-300">PWA Manifest</span>
                {readiness.pwa ? <CheckCircle2 size={16} className="text-green-500" /> : <AlertTriangle size={16} className="text-orange-500" />}
              </div>
              <div className="flex items-center justify-between p-3 bg-white/5 rounded-xl border border-white/10">
                <span className="text-xs font-bold text-slate-300">Camera Access</span>
                {readiness.camera ? <CheckCircle2 size={16} className="text-green-500" /> : <AlertTriangle size={16} className="text-orange-500" />}
              </div>
            </div>

            <div className="mt-8 p-5 bg-indigo-500/10 rounded-2xl border border-indigo-500/20">
              <h4 className="text-[10px] font-black text-indigo-300 uppercase mb-3 flex items-center gap-2">
                <Link size={12}/> Deployment URL Helper
              </h4>
              <p className="text-[10px] text-slate-300 leading-relaxed mb-4 font-medium">
                Note: <b>www.safetynet.com</b> is a real-world domain. Your GitHub Pages URL follows this format:
              </p>
              <div className="bg-black/40 p-3 rounded-lg border border-white/10 mb-4">
                <p className="text-[9px] font-mono text-indigo-400 break-all">
                  https://[your-username].github.io/olfu-safetynet/
                </p>
              </div>
              <p className="text-[9px] text-slate-400 italic">
                Type this into your browser instead of "safetynet.com" to avoid 1016 DNS errors.
              </p>
            </div>
          </div>
        </div>

        {/* User List */}
        <div className="lg:col-span-2 bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="px-6 py-4 font-black text-slate-400 uppercase text-[10px] tracking-widest">Identity</th>
                <th className="px-6 py-4 font-black text-slate-400 uppercase text-[10px] tracking-widest">Role</th>
                <th className="px-6 py-4 font-black text-slate-400 uppercase text-[10px] tracking-widest text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {users.map(user => (
                <tr key={user.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4 font-bold text-slate-900 flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-600 font-black uppercase border border-slate-200">
                      {user.name.charAt(0)}
                    </div>
                    <div>
                      <p>{user.name}</p>
                      <p className="text-[10px] font-mono text-slate-400">@{user.username}</p>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-3 py-1 rounded-lg text-[10px] font-black uppercase border ${
                      user.role === 'Admin' ? 'bg-purple-100 text-purple-700 border-purple-200' :
                      user.role === 'SafetyOfficer' ? 'bg-blue-100 text-blue-700 border-blue-200' :
                      user.role === 'Supervisor' ? 'bg-indigo-100 text-indigo-700 border-indigo-200' :
                      'bg-green-100 text-green-700 border-green-200'
                    }`}>
                      {user.role}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex justify-end gap-2">
                      <button onClick={() => handleEditClick(user)} className="p-2 text-slate-400 hover:text-blue-600 transition-colors bg-slate-50 rounded-lg"><Edit size={16} /></button>
                      <button onClick={() => onDeleteUser(user.id)} className="p-2 text-slate-400 hover:text-red-600 transition-colors bg-slate-50 rounded-lg"><Trash2 size={16} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {isAddModalOpen && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white rounded-[2rem] shadow-2xl w-full max-w-md overflow-hidden animate-fade-in border border-slate-200">
            <div className="bg-indigo-600 p-6 flex justify-between items-center text-white">
              <h3 className="font-black uppercase tracking-widest flex items-center gap-2"><UserCog size={20} /> New User Access</h3>
              <button onClick={() => setIsAddModalOpen(false)}><X size={24} /></button>
            </div>
            <form onSubmit={handleAddSubmit} className="p-8 space-y-6">
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Legal Name</label>
                <input type="text" required className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-indigo-500 font-bold" value={newUser.name} onChange={(e) => setNewUser({...newUser, name: e.target.value})}/>
              </div>
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">System Username</label>
                <input type="text" required className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-indigo-500 font-bold" value={newUser.username} onChange={(e) => setNewUser({...newUser, username: e.target.value})}/>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">System Role</label>
                  <select className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 font-bold" value={newUser.role} onChange={(e) => setNewUser({...newUser, role: e.target.value as UserRole})}>
                    <option value="Staff">Staff</option>
                    <option value="SafetyOfficer">Safety Officer</option>
                    <option value="Supervisor">Supervisor</option>
                    <option value="Admin">Admin</option>
                  </select>
                </div>
                {newUser.role !== 'Admin' && (
                  <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Job Designation</label>
                    <input type="text" className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-indigo-500 font-bold" value={newUser.jobTitle} onChange={(e) => setNewUser({...newUser, jobTitle: e.target.value})}/>
                  </div>
                )}
              </div>
              <button type="submit" className="w-full bg-indigo-600 text-white font-black py-4 rounded-2xl shadow-xl transition-all active:scale-95 uppercase text-xs tracking-widest">Provision Account</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserManagement;
