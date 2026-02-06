
import React, { useState, useEffect } from 'react';
import { Worker, RealTimeAnalysis } from '../types';
import { analyzeRealTimeSafety } from '../services/gemini';
import { 
  Heart, Thermometer, User, MapPin, ShieldCheck, 
  ShieldAlert, Activity, Radio, AlertTriangle, 
  Phone, Siren, Cpu, Settings, Zap, Clock, TrendingDown
} from 'lucide-react';

interface Props {
  initialWorkers: Worker[];
}

const SafetyMonitoring: React.FC<Props> = ({ initialWorkers }) => {
  const [workers, setWorkers] = useState<Worker[]>(initialWorkers);
  const [analysis, setAnalysis] = useState<any | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [lastScan, setLastScan] = useState<Date | null>(null);
  const [showHardwareGuide, setShowHardwareGuide] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setWorkers(prev => prev.map(w => {
        // Natural fatigue accumulation over time (simulation)
        const fatigueIncr = Math.random() > 0.7 ? 1 : 0;
        const hrFluctuation = Math.floor(Math.random() * 5) - 2;
        const tempFluctuation = (Math.random() * 0.1) - 0.05;
        
        let newHr = w.vitals.heartRate + hrFluctuation;
        let newTemp = w.vitals.bodyTemp + tempFluctuation;
        let newFatigue = Math.min(100, w.fatigueLevel + fatigueIncr);
        
        if (newHr < 60) newHr = 60; if (newHr > 170) newHr = 170;
        if (newTemp < 36.2) newTemp = 36.2; if (newTemp > 39.5) newTemp = 39.5;

        let status: any = 'Active';
        if (newFatigue > 60 || newHr > 120) status = 'Warning';
        if (newFatigue > 85 || newTemp > 38.8) status = 'Critical';
        
        return {
          ...w,
          fatigueLevel: newFatigue,
          vitals: {
            ...w.vitals,
            heartRate: newHr,
            bodyTemp: Number(newTemp.toFixed(1))
          },
          status: status
        };
      }));
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  const handleScan = async () => {
    setIsScanning(true);
    try {
      const result = await analyzeRealTimeSafety(workers);
      setAnalysis(result);
      setLastScan(new Date());
    } catch (e) {
      alert("AI Diagnostics offline.");
    } finally {
      setIsScanning(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Warning': return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'Critical': return 'bg-red-100 text-red-800 border-red-200 animate-pulse';
      default: return 'bg-green-100 text-green-800 border-green-200';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-black text-slate-800 tracking-tight uppercase">Real-Time Protection</h2>
          <p className="text-slate-500 text-sm font-medium italic">OLFU Valenzuela Campus • Bio-Metric Intelligence Stream</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setShowHardwareGuide(!showHardwareGuide)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border font-bold text-xs transition-all ${
              showHardwareGuide ? 'bg-indigo-600 text-white border-indigo-500' : 'bg-white text-slate-600 border-slate-200'
            }`}
          >
            <Cpu size={16} /> SCHEMATIC
          </button>
          <button
            onClick={handleScan}
            disabled={isScanning}
            className="flex items-center gap-2 bg-green-700 text-white px-5 py-2.5 rounded-xl shadow-lg transition-all disabled:opacity-70 font-black text-xs uppercase"
          >
            {isScanning ? <Activity className="animate-spin" size={16} /> : <Radio size={16} />}
            {isScanning ? 'DIAGNOSING...' : 'AI FATIGUE SCAN'}
          </button>
        </div>
      </div>

      {showHardwareGuide && (
        <div className="bg-slate-900 rounded-2xl p-6 text-white border border-indigo-500/30 animate-fade-in">
          <h3 className="font-black uppercase tracking-widest text-sm text-indigo-100 mb-4">Wristband Wiring Guide</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 font-mono text-[10px]">
             <div className="bg-white/5 p-4 rounded-xl border border-white/10">
               <p className="text-indigo-400 font-bold mb-2">BUS CONFIG</p>
               <p>SDA: GPIO 4</p>
               <p>SCL: GPIO 5</p>
               <p>3.3V RAILS: SHARED</p>
             </div>
             <div className="bg-white/5 p-4 rounded-xl border border-white/10">
               <p className="text-red-400 font-bold mb-2">VITALS NODE</p>
               <p>MAX30102: GND/VCC/I2C</p>
               <p>SAMPLE RATE: 100Hz</p>
               <p>LED CURRENT: 7.6mA</p>
             </div>
             <div className="bg-white/5 p-4 rounded-xl border border-white/10">
               <p className="text-orange-400 font-bold mb-2">HAPTICS</p>
               <p>MOTOR: GPIO 18</p>
               <p>DRIVER: 2N2222 NPN</p>
               <p>FREQ: 50Hz PWM</p>
             </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-4">
          {workers.map((worker) => (
            <div key={worker.id} className={`p-5 rounded-2xl border-2 bg-white transition-all ${
              worker.status === 'Critical' ? 'border-red-500 shadow-xl' : 
              worker.status === 'Warning' ? 'border-orange-300 shadow-sm' : 'border-slate-100'
            }`}>
              <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-3">
                  <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-xl font-black ${
                    worker.status === 'Critical' ? 'bg-red-100 text-red-600' : 'bg-green-100 text-green-700'
                  }`}>
                    {worker.name.charAt(0)}
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-800">{worker.name}</h3>
                    <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">{worker.role}</p>
                  </div>
                </div>
                <span className={`px-2 py-1 rounded-full text-[10px] font-black border ${getStatusColor(worker.status)}`}>
                  {worker.status.toUpperCase()}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-4 p-4 bg-slate-50 rounded-2xl border border-slate-100">
                <div className="text-center">
                  <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Heart</p>
                  <p className={`text-lg font-black ${worker.vitals.heartRate > 110 ? 'text-orange-600' : 'text-slate-800'}`}>
                    {Math.round(worker.vitals.heartRate)} <span className="text-[8px] opacity-50">BPM</span>
                  </p>
                </div>
                <div className="text-center border-x border-slate-200">
                  <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Temp</p>
                  <p className={`text-lg font-black ${worker.vitals.bodyTemp > 38 ? 'text-red-600' : 'text-slate-800'}`}>
                    {worker.vitals.bodyTemp}°
                  </p>
                </div>
                <div className="text-center">
                  <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Fatigue</p>
                  <p className={`text-lg font-black ${worker.fatigueLevel > 70 ? 'text-red-600' : 'text-slate-800'}`}>
                    {worker.fatigueLevel}%
                  </p>
                </div>
              </div>

              {/* Fatigue Progress Bar */}
              <div className="mt-4">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-[10px] font-bold text-slate-400 uppercase">Physical Reserve</span>
                  <span className="text-[10px] font-black text-slate-800">{100 - worker.fatigueLevel}%</span>
                </div>
                <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                   <div 
                    className={`h-full transition-all duration-1000 ${worker.fatigueLevel > 80 ? 'bg-red-500' : worker.fatigueLevel > 50 ? 'bg-orange-500' : 'bg-green-500'}`} 
                    style={{ width: `${100 - worker.fatigueLevel}%` }}
                   ></div>
                </div>
              </div>

              {worker.status === 'Critical' && (
                <button className="w-full mt-4 bg-red-600 text-white py-2.5 rounded-xl font-black text-xs uppercase flex items-center justify-center gap-2 shadow-lg shadow-red-900/20">
                  <Phone size={16} /> EMERGENCY DISPATCH
                </button>
              )}
            </div>
          ))}
        </div>

        <div className="lg:col-span-1 space-y-4">
          <div className="bg-slate-900 text-white p-6 rounded-3xl shadow-2xl relative overflow-hidden border border-green-500/30">
            <h3 className="font-black text-lg mb-6 flex items-center gap-2">
              <ShieldAlert className="text-green-400" /> AI Diagnostic Hub
            </h3>
            
            {!analysis ? (
              <div className="py-12 text-center text-slate-500">
                <Radio className="mx-auto mb-4 animate-pulse" size={40} />
                <p className="text-xs font-bold uppercase tracking-widest">Awaiting Bio-Metric Handshake</p>
              </div>
            ) : (
              <div className="space-y-4 animate-fade-in">
                {analysis.alerts.map((alert: any, i: number) => (
                  <div key={i} className={`p-4 rounded-2xl border ${
                    alert.priority === 'High' ? 'bg-red-500/10 border-red-500/40' : 'bg-orange-500/10 border-orange-500/40'
                  }`}>
                    <div className="flex justify-between items-start mb-2">
                       <span className="text-[10px] font-black uppercase text-white/70">{alert.type}</span>
                       <span className={`text-[8px] font-black px-2 py-0.5 rounded-full border ${alert.priority === 'High' ? 'border-red-400' : 'border-orange-400'}`}>
                         {alert.priority}
                       </span>
                    </div>
                    <p className="text-sm font-medium leading-tight mb-3">{alert.description}</p>
                    
                    {alert.fatigueDiagnostic && (
                      <div className="bg-black/40 p-3 rounded-xl border border-white/5">
                        <p className="text-[9px] font-bold text-green-400 uppercase tracking-tighter mb-1">Gemini Root Cause:</p>
                        <p className="text-xs text-white/90 font-bold">{alert.fatigueDiagnostic.primaryReason}</p>
                        <div className="mt-2 flex items-center gap-2">
                          <TrendingDown size={12} className="text-red-400" />
                          <span className="text-[9px] text-white/50">Stress Probability: {alert.fatigueDiagnostic.score}%</span>
                        </div>
                      </div>
                    )}
                  </div>
                ))}

                <div className="pt-4 border-t border-white/10">
                   <h4 className="text-[10px] font-black text-green-400 uppercase mb-3 flex items-center gap-2">
                     <Zap size={12} /> Response Directive
                   </h4>
                   <ul className="space-y-2">
                     {analysis.recommendedActions.map((action: string, i: number) => (
                       <li key={i} className="text-xs text-white/80 font-medium flex items-start gap-2">
                         <div className="w-4 h-4 rounded bg-white/10 flex items-center justify-center text-[9px] font-black shrink-0">{i+1}</div>
                         {action}
                       </li>
                     ))}
                   </ul>
                </div>
              </div>
            )}
            
            {lastScan && (
              <p className="mt-6 text-[10px] text-center font-bold text-white/30 uppercase tracking-widest flex items-center justify-center gap-1">
                <Clock size={10} /> Last Diagnostic: {lastScan.toLocaleTimeString()}
              </p>
            )}
          </div>

          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
             <h3 className="font-black text-slate-800 text-xs uppercase tracking-widest mb-4">Safety Zone Heatmap</h3>
             <div className="space-y-2">
                {analysis?.zoneAnalysis?.map((zone: any, i: number) => (
                  <div key={i} className="flex justify-between items-center p-3 bg-slate-50 rounded-xl border border-slate-100">
                    <div className="flex items-center gap-2">
                      <MapPin size={12} className="text-slate-400" />
                      <span className="text-xs font-bold text-slate-700">{zone.zoneName}</span>
                    </div>
                    <span className="text-[9px] font-black text-green-600 uppercase">{zone.safetyStatus}</span>
                  </div>
                ))}
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SafetyMonitoring;
