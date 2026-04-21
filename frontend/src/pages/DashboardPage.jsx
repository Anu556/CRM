import React, { useState, useEffect } from 'react';
import Navbar from '../components/layout/Navbar';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { 
  BarChart3, 
  Handshake, 
  Activity, 
  UserX,
  RefreshCw
} from 'lucide-react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend
} from 'recharts';

const COLORS = ['#FF8A65', '#42A5F5', '#FFCA28', '#8B5CF6']; // 4 colors for 4 statuses

const DashboardPage = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  
  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await axios.get('/api/analytics/dashboard/', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setData(res.data);
      } catch (error) {
        console.error("Dashboard error:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardData();
    const interval = setInterval(fetchDashboardData, 30000); // 30s auto-refresh
    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
        <Navbar />
        <div className="flex-1 flex justify-center items-center">
          <div className="animate-pulse text-gray-500 font-bold">Loading Dashboard...</div>
        </div>
      </div>
    );
  }

  const { stats, today_timeline, analytics } = data || {};

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
      <Navbar />
      
      <main className="flex-1 p-6 space-y-6 max-w-7xl mx-auto w-full">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900">Dashboard Overview</h1>
          <button 
            onClick={() => window.location.reload()}
            className="flex items-center space-x-2 bg-white border border-gray-200 px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider text-gray-600 hover:bg-gray-100 transition-all shadow-sm group"
          >
            <RefreshCw size={14} className="group-active:rotate-180 transition-transform duration-500" />
            <span>Refresh</span>
          </button>
        </div>
        
        {/* Top Stat Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center space-x-4">
            <div className="w-12 h-12 rounded-full bg-indigo-50 flex items-center justify-center text-indigo-600">
              <BarChart3 size={24} />
            </div>
            <div>
              <p className="text-sm font-bold text-gray-400">Warm Lead</p>
              <h3 className="text-2xl font-black text-gray-900">{stats?.warm_leads || 0}</h3>
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center space-x-4">
            <div className="w-12 h-12 rounded-full bg-blue-50 flex items-center justify-center text-blue-600">
              <Handshake size={24} />
            </div>
            <div>
              <p className="text-sm font-bold text-gray-400">Attempted</p>
              <h3 className="text-2xl font-black text-gray-900">{stats?.attempted || 0}</h3>
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center space-x-4">
            <div className="w-12 h-12 rounded-full bg-purple-50 flex items-center justify-center text-purple-600">
              <Activity size={24} />
            </div>
            <div>
              <p className="text-sm font-bold text-gray-400">Cold Lead</p>
              <h3 className="text-2xl font-black text-gray-900">{stats?.cold_leads || 0}</h3>
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center space-x-4">
            <div className="w-12 h-12 rounded-full bg-blue-50 flex items-center justify-center text-blue-500">
              <UserX size={24} className="relative left-[-2px]"/>
            </div>
            <div>
              <p className="text-sm font-bold text-gray-400">Not Contacted</p>
              <h3 className="text-2xl font-black text-gray-900">{stats?.not_contacted || 0}</h3>
            </div>
          </div>
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Line Chart */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 lg:col-span-2 flex flex-col">
            <h2 className="text-xl font-bold text-gray-900 mb-6">Today Tasks</h2>
            <h4 className="text-sm font-bold text-gray-600 text-center mb-4">Today Leads</h4>
            <div className="flex-1 w-full h-[300px]">
              <div style={{ width: '100%', height: '300px', overflowX: 'auto', overflowY: 'hidden' }}>
                <LineChart width={700} height={300} data={today_timeline || []} margin={{ top: 10, right: 30, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                  <XAxis 
                    dataKey="name" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fontSize: 10, fill: '#9CA3AF', angle: -45, textAnchor: 'end' }} 
                    dy={10}
                    height={40}
                  />
                  <YAxis 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fontSize: 10, fill: '#9CA3AF' }}
                    allowDecimals={false}
                    domain={[0, 8]}
                    ticks={[0, 2, 4, 6, 8]}
                  />
                  <Tooltip 
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="leads" 
                    stroke="#6366F1" 
                    strokeWidth={2}
                    dot={{ r: 3, fill: '#6366F1', strokeWidth: 2, stroke: '#fff' }}
                    activeDot={{ r: 6, fill: '#6366F1', stroke: '#fff', strokeWidth: 2 }}
                  />
                </LineChart>
              </div>
            </div>
          </div>

          {/* Doughnut Chart */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col">
            <h2 className="text-xl font-bold text-gray-900 mb-6">Analytics</h2>
            <div className="flex-1 w-full h-[300px] flex items-center justify-center">
              <div style={{ width: '100%', height: '300px', display: 'flex', justifyContent: 'center' }}>
                <PieChart width={300} height={300}>
                  <Pie
                    data={analytics || []}
                    cx="50%"
                    cy="50%"
                    innerRadius={70}
                    outerRadius={100}
                    paddingAngle={5}
                    dataKey="value"
                    stroke="none"
                  >
                    {(analytics || []).map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  />
                  <Legend 
                    verticalAlign="bottom" 
                    height={36}
                    iconType="rect"
                    iconSize={12}
                    wrapperStyle={{ fontSize: '11px', fontWeight: 'bold', color: '#6B7280' }}
                  />
                </PieChart>
              </div>
            </div>
          </div>
          
        </div>
      </main>
    </div>
  );
};

export default DashboardPage;
