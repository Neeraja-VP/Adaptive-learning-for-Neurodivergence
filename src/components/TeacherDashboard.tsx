import React from 'react';
import { useStore } from '../store/useStore';
import { motion } from 'motion/react';
import { 
  Users, 
  TrendingUp, 
  Clock, 
  AlertTriangle,
  Calendar,
  ChevronRight
} from 'lucide-react';

export const TeacherDashboard = () => {
  const { name } = useStore();
  
  const stats = [
    { label: 'Avg. Attention', value: '82%', icon: TrendingUp, color: 'text-emerald-500 bg-emerald-50' },
    { label: 'Learning Time', value: '4.5h', icon: Clock, color: 'text-blue-500 bg-blue-50' },
    { label: 'Struggle Areas', value: '2', icon: AlertTriangle, color: 'text-rose-500 bg-rose-50' },
    { label: 'Active Streak', value: '5d', icon: Calendar, color: 'text-amber-500 bg-amber-50' },
  ];

  return (
    <div className="bg-white rounded-3xl p-8 shadow-sm border border-slate-100 mt-8">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-indigo-100 rounded-xl flex items-center justify-center">
            <Users className="text-indigo-600 w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900">Cognitive Twin Insights</h2>
            <p className="text-sm text-slate-500">Teacher & Parent Overview for {name}</p>
          </div>
        </div>
        <button className="text-sm font-bold text-indigo-600 hover:underline">Download Report</button>
      </div>

      <div className="grid grid-cols-12 gap-8 mb-8">
        <div className="col-span-8 grid grid-cols-2 gap-4">
          {stats.map((stat, i) => (
            <div key={i} className="p-6 rounded-3xl border border-slate-100 bg-slate-50/50">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-4 ${stat.color}`}>
                <stat.icon className="w-5 h-5" />
              </div>
              <p className="text-3xl font-bold text-slate-900">{stat.value}</p>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">{stat.label}</p>
            </div>
          ))}
        </div>

        <div className="col-span-4 bg-indigo-600 rounded-[40px] p-8 text-white relative overflow-hidden">
          <div className="relative z-10">
            <h3 className="text-xl font-bold mb-2">Learning Tree</h3>
            <p className="text-indigo-100 text-sm mb-6">{name}'s knowledge is growing!</p>
            
            <div className="relative h-40 flex items-end justify-center">
              {/* Simple SVG Tree */}
              <svg viewBox="0 0 100 100" className="w-32 h-32">
                <motion.path 
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 2 }}
                  d="M50 90 L50 40 M50 60 L30 40 M50 50 L70 30" 
                  stroke="white" 
                  strokeWidth="4" 
                  fill="none" 
                />
                <motion.circle initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 1 }} cx="50" cy="35" r="10" fill="white" fillOpacity="0.3" />
                <motion.circle initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 1.2 }} cx="30" cy="35" r="8" fill="white" fillOpacity="0.3" />
                <motion.circle initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 1.4 }} cx="70" cy="25" r="12" fill="white" fillOpacity="0.3" />
              </svg>
            </div>
            
            <div className="mt-4 text-center">
              <p className="text-2xl font-bold">Level 14</p>
              <p className="text-[10px] uppercase font-bold tracking-widest opacity-70">Knowledge Rank</p>
            </div>
          </div>
          <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-white/10 rounded-full blur-3xl" />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-8">
        <div className="space-y-4">
          <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">Attention Trends</h3>
          <div className="h-48 bg-slate-50 rounded-2xl border border-slate-100 flex items-end justify-between p-6 gap-2">
            {[40, 70, 45, 90, 65, 80, 85].map((h, i) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-2">
                <motion.div 
                  initial={{ height: 0 }}
                  animate={{ height: `${h}%` }}
                  className={`w-full rounded-t-lg ${h > 70 ? 'bg-indigo-500' : h > 50 ? 'bg-indigo-300' : 'bg-indigo-200'}`}
                />
                <span className="text-[8px] font-bold text-slate-400">M T W T F S S</span>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">AI Recommendations</h3>
          <div className="space-y-3">
            <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-100 flex items-center justify-between group cursor-pointer hover:bg-emerald-100 transition-colors">
              <div className="flex gap-3 items-center">
                <div className="w-2 h-2 bg-emerald-500 rounded-full" />
                <p className="text-sm font-medium text-emerald-900">Increase visual aids for Physics</p>
              </div>
              <ChevronRight className="w-4 h-4 text-emerald-400 group-hover:translate-x-1 transition-transform" />
            </div>
            <div className="p-4 bg-blue-50 rounded-2xl border border-blue-100 flex items-center justify-between group cursor-pointer hover:bg-blue-100 transition-colors">
              <div className="flex gap-3 items-center">
                <div className="w-2 h-2 bg-blue-500 rounded-full" />
                <p className="text-sm font-medium text-blue-900">Schedule breaks every 20 minutes</p>
              </div>
              <ChevronRight className="w-4 h-4 text-blue-400 group-hover:translate-x-1 transition-transform" />
            </div>
            <div className="p-4 bg-purple-50 rounded-2xl border border-purple-100 flex items-center justify-between group cursor-pointer hover:bg-purple-100 transition-colors">
              <div className="flex gap-3 items-center">
                <div className="w-2 h-2 bg-purple-500 rounded-full" />
                <p className="text-sm font-medium text-purple-900">Try gamified assessments for History</p>
              </div>
              <ChevronRight className="w-4 h-4 text-purple-400 group-hover:translate-x-1 transition-transform" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
