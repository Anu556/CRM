import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/layout/Navbar';
import { 
  ChevronDown, 
  Calendar as CalendarIcon, 
  Search, 
  LayoutGrid, 
  List, 
  SlidersHorizontal, 
  Download, 
  MoreHorizontal,
  X,
  Plus,
  ChevronLeft,
  ChevronRight,
  Clock,
  CheckCircle
} from 'lucide-react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const courses = ["React Development", "Django Backend", "Full Stack Web", "AI/ML", "Data Science"];
const categories = ["Education", "IT & Software", "Business", "Marketing", "Health & Fitness"];

const LeadsPage = () => {
  const navigate = useNavigate();
  const [leads, setLeads] = useState([]);
  const [selectedIds, setSelectedIds] = useState([]);
  const { user } = useAuth();
  const [viewFilter, setViewFilter] = useState('all'); // all | my | today
  const [isViewDropdownOpen, setIsViewDropdownOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('Table');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isCalendarOpen, setIsCalendarOpen] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeStatus, setActiveStatus] = useState('all');
  const [message, setMessage] = useState({ type: '', text: '' });

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    course: '',
    category: '',
    description: '',
    status: 'new',
    created_at: new Date().toISOString()
  });

  
  const handleBulkDelete = async () => {
    if (!window.confirm("Are you sure you want to delete selected items?")) return;
    try {
      const token = localStorage.getItem('token');
      await Promise.all(selectedIds.map(id => axios.delete('/api/leads/' + id + '/', { headers: { Authorization: `Bearer ${token}` } })));
      setSelectedIds([]);
      fetchLeads();
      setMessage({ type: 'success', text: 'Deleted successfully!' });
      setTimeout(() => setMessage({ type: '', text: '' }), 2000);
    } catch (err) {
      console.error(err);
      setMessage({ type: 'error', text: 'Error deleting items.' });
    }
  };

  useEffect(() => {
    fetchLeads();
    const handleClickOutside = (e) => {
      if (!e.target.closest('#leads-view-dropdown')) setIsViewDropdownOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const fetchLeads = async () => {
    try {
      setFetchLoading(true);
      const token = localStorage.getItem('token');
      const response = await axios.get('/api/leads/', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setLeads(response.data);
    } catch (error) {
      console.error('Error fetching leads:', error);
    } finally {
      setFetchLoading(false);
    }
  };

  const handleCreateLead = async (e) => {
    e.preventDefault();
    
    // Indian Phone Validation
    const phoneRegex = /^[6789]\d{9}$/;
    if (!phoneRegex.test(formData.phone)) {
      setMessage({ type: 'error', text: 'Enter a valid 10-digit Indian phone number starting with 6,7,8 or 9.' });
      return;
    }

    try {
      const token = localStorage.getItem('token');
      await axios.post('/api/leads/', formData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMessage({ type: 'success', text: 'Lead created successfully!' });
      setTimeout(() => {
        setIsCreateModalOpen(false);
        setMessage({ type: '', text: '' });
      }, 1500);
      setFormData({
        name: '',
        email: '',
        phone: '',
        course: '',
        category: '',
        description: '',
        status: 'new',
        created_at: new Date().toISOString()
      });
      fetchLeads();
    } catch (error) {
      console.error('Error creating lead:', error);
      setMessage({ type: 'error', text: 'Failed to create lead. Please try again.' });
    }
  };

  const filteredLeads = leads.filter(lead => {
    const matchesSearch = 
      lead.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      lead.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (lead.phone && lead.phone.includes(searchTerm)) ||
      (lead.course && lead.course.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (lead.category && lead.category.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesStatus = activeStatus === 'all' || lead.status === activeStatus;

    const today = new Date().toISOString().split('T')[0];
    const matchesView =
      viewFilter === 'all' ? true :
      viewFilter === 'my' ? (lead.created_by === user?.username) :
      viewFilter === 'today' ? (lead.created_at?.startsWith(today)) :
      true;
    
    return matchesSearch && matchesStatus && matchesView;
  });

  const statusCounts = {
    new: leads.filter(l => l.status === 'new').length,
    not_contacted: leads.filter(l => l.status === 'not_contacted').length,
    attempted: leads.filter(l => l.status === 'attempted').length,
    warm: leads.filter(l => l.status === 'warm').length,
    cold: leads.filter(l => l.status === 'cold').length,
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true
    });
  };

  // Calendar Components
  const [currentDate, setCurrentDate] = useState(new Date());

  const renderCalendar = () => {
    const daysInMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).getDate();
    const firstDayOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1).getDay();
    const days = [];
    
    // Fill empty slots for previous month
    for (let i = 0; i < firstDayOfMonth; i++) {
      days.push(<div key={`empty-${i}`} className="h-24 border-b border-r border-gray-100 bg-gray-50/30"></div>);
    }

    // Fill days of current month
    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
      const dateStr = date.toISOString().split('T')[0];
      const dayLeads = leads.filter(l => l.next_follow_up === dateStr);
      
      days.push(
        <div 
          key={day} 
          className="h-24 border-b border-r border-gray-100 p-2 hover:bg-blue-50/50 cursor-pointer transition-colors group relative"
          onClick={() => {
            setFormData({ ...formData, next_follow_up: date.toISOString().split('T')[0] });
            setIsCreateModalOpen(true);
          }}
        >
          <span className="text-sm font-medium text-gray-500 group-hover:text-blue-600">{day}</span>
          <div className="mt-1 space-y-1">
            {dayLeads.map(lead => (
              <div key={lead.id} className="text-[10px] bg-blue-100 text-blue-700 px-1.5 py-0.5 rounded truncate">
                {lead.name}
              </div>
            ))}
          </div>
          <Plus size={14} className="absolute bottom-2 right-2 text-blue-400 opacity-0 group-hover:opacity-100 transition-opacity" />
        </div>
      );
    }

    return (
      <div className="grid grid-cols-7 border-t border-l border-gray-100">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => (
          <div key={d} className="py-2 text-center text-xs font-bold text-gray-400 uppercase tracking-wider bg-gray-50 border-b border-r border-gray-100">
            {d}
          </div>
        ))}
        {days}
      </div>
    );
  };

  const KanbanBoard = () => {
    const columns = [
      { id: 'new', title: 'New Leads', color: 'bg-emerald-500' },
      { id: 'not_contacted', title: 'Not Contacted', color: 'bg-blue-600' },
      { id: 'attempted', title: 'Attempted', color: 'bg-purple-600' },
      { id: 'warm', title: 'Warm Lead', color: 'bg-orange-500' },
      { id: 'cold', title: 'Cold Lead', color: 'bg-gray-500' },
    ];

    return (
      <div className="flex space-x-6 overflow-x-auto pb-4 h-full">
        {columns.map(col => {
          const colLeads = filteredLeads.filter(l => l.status === col.id);
          return (
            <div key={col.id} className="flex-none w-80 flex flex-col">
              <div className="flex items-center justify-between mb-4 px-2">
                <div className="flex items-center space-x-2">
                  <div className={`w-2 h-2 rounded-full ${col.color}`} />
                  <h3 className="text-sm font-black text-gray-900 uppercase tracking-wider">{col.title}</h3>
                </div>
                <span className="bg-gray-100 text-gray-500 px-2 py-0.5 rounded-md text-[10px] font-black">
                  {colLeads.length}
                </span>
              </div>
              
              <div className="flex-1 bg-gray-50/50 rounded-2xl p-3 space-y-3 min-h-[500px] border border-gray-100/50">
                {colLeads.map(lead => (
                  <div 
                    key={lead.id}
                    onClick={() => navigate(`/leads/${lead.id}`)}
                    className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 hover:shadow-md hover:border-blue-200 transition-all cursor-pointer group"
                  >
                    <div className="flex justify-between items-start mb-2">
                      <span className="text-[10px] font-black text-blue-600 uppercase tracking-tight bg-blue-50 px-2 py-0.5 rounded">
                        {lead.course || 'No Course'}
                      </span>
                      <MoreHorizontal size={14} className="text-gray-300 group-hover:text-gray-600" />
                    </div>
                    <h4 className="text-sm font-bold text-gray-900 mb-1">{lead.name}</h4>
                    <div className="flex items-center space-x-2 text-xs text-gray-400">
                      <Clock size={12} />
                      <span>{formatDate(lead.created_at).split(',')[0]}</span>
                    </div>
                  </div>
                ))}
                {colLeads.length === 0 && (
                  <div className="h-24 flex items-center justify-center border-2 border-dashed border-gray-200 rounded-xl text-gray-300 text-xs font-medium">
                    No leads here
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
      <Navbar />
      
      <main className="flex-1 p-6 space-y-6">
        <div className="flex items-center justify-between">
            <div className="relative" id="leads-view-dropdown">
              <div 
                className="flex items-center space-x-3 cursor-pointer group"
                onClick={() => setIsViewDropdownOpen(!isViewDropdownOpen)}
              >
                <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center text-blue-600 shadow-sm border border-blue-50">
                  <LayoutGrid size={24} />
                </div>
                <h1 className="text-2xl font-bold flex items-center space-x-2 text-gray-900 leading-tight">
                  <span>
                    {viewFilter === 'all' ? 'All Leads' : viewFilter === 'my' ? 'My Leads' : "Today's Leads"}
                  </span>
                  <ChevronDown className={`w-5 h-5 text-gray-400 transition-transform ${isViewDropdownOpen ? 'rotate-180' : ''}`} />
                </h1>
              </div>
              {isViewDropdownOpen && (
                <div className="absolute left-0 top-full mt-2 w-52 bg-white border border-gray-200 rounded-xl shadow-xl z-50 overflow-hidden">
                  {[
                    { value: 'all', label: 'All Leads' },
                    { value: 'my', label: 'My Leads' },
                    { value: 'today', label: "Today's Leads" },
                  ].map(opt => (
                    <button
                      key={opt.value}
                      onClick={() => { setViewFilter(opt.value); setIsViewDropdownOpen(false); }}
                      className={`w-full text-left px-5 py-3 text-sm font-semibold transition-colors ${
                        viewFilter === opt.value ? 'bg-blue-50 text-blue-600' : 'text-gray-700 hover:bg-gray-50'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          
          <div className="flex items-center space-x-3">
            <div 
              onClick={() => setIsCalendarOpen(true)}
              className="p-2.5 bg-white border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50 hover:border-gray-300 transition-all shadow-sm"
            >
              <CalendarIcon className="w-5 h-5 text-gray-600" />
            </div>
            <button 
              onClick={() => setIsCreateModalOpen(true)}
              className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-lg font-semibold shadow-md active:scale-95 transition-all"
            >
              <Plus size={18} />
              <span>Create Lead</span>
            </button>
            <div className="relative group">
              <button className="flex items-center space-x-2 bg-white border border-gray-200 px-4 py-2.5 rounded-lg font-medium text-gray-700 hover:bg-gray-50 hover:border-gray-300 transition-all shadow-sm">
                <span>Actions {selectedIds.length > 0 && `(${selectedIds.length})`}</span>
                <ChevronDown className="w-4 h-4" />
              </button>
              {user?.role === 'admin' && selectedIds.length > 0 && (
                <div className="absolute right-0 mt-2 w-48 bg-white border border-gray-200 rounded-lg shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-50 overflow-hidden">
                  <button 
                    onClick={handleBulkDelete}
                    className="w-full text-left px-4 py-3 text-sm font-semibold text-red-600 hover:bg-red-50 transition-colors"
                  >
                    Delete Selected
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden backdrop-blur-sm bg-white/80">
          {/* Filters and Controls */}
          <div className="p-5 border-b border-gray-100 flex items-center justify-between flex-wrap gap-4 bg-white">
            <div className="flex items-center space-x-4 flex-1 min-w-[300px]">
              <div className="relative flex-1 max-w-md group">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-gray-400 group-focus-within:text-blue-500 transition-colors" />
                <input 
                  type="text" 
                  placeholder="Search by Name, Course, Category..." 
                  className="w-full pl-11 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-300 focus:bg-white transition-all outline-none"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              
              <div className="flex bg-gray-100 p-1 rounded-xl">
                <button 
                  onClick={() => setActiveTab('Table')}
                  className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
                    activeTab === 'Table' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  <List size={18} />
                  <span>Table</span>
                </button>
                <button 
                  onClick={() => setActiveTab('Kanban')}
                  className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
                    activeTab === 'Kanban' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  <LayoutGrid size={18} />
                  <span>Kanban</span>
                </button>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              {[
                { label: 'New Lead', value: 'new', count: statusCounts.new, color: 'emerald' },
                { label: 'Not Contacted', value: 'not_contacted', count: statusCounts.not_contacted, color: 'blue' },
                { label: 'Attempted', value: 'attempted', count: statusCounts.attempted, color: 'purple' },
                { label: 'Warm Lead', value: 'warm', count: statusCounts.warm, color: 'orange' },
                { label: 'Cold Lead', value: 'cold', count: statusCounts.cold, color: 'gray' },
              ].map(stat => (
                <div 
                  key={stat.label} 
                  onClick={() => setActiveStatus(activeStatus === stat.value ? 'all' : stat.value)}
                  className={`flex items-center space-x-2 border rounded-xl px-3 py-1.5 bg-white shadow-sm transition-all cursor-pointer select-none ${
                    activeStatus === stat.value ? 'border-blue-500 ring-2 ring-blue-50 bg-blue-50/10' : 'border-gray-100 hover:border-gray-300'
                  }`}
                >
                  <span className={`text-[11px] font-bold uppercase tracking-wider ${
                    activeStatus === stat.value 
                    ? (stat.value === 'new' ? 'text-emerald-600' : 'text-blue-600') 
                    : 'text-gray-500'
                  }`}>
                    {stat.label}
                  </span>
                  <span className={`px-2 py-0.5 rounded-full text-xs font-black ${
                    activeStatus === stat.value 
                    ? (stat.value === 'new' ? 'bg-emerald-600 text-white' : 'bg-blue-600 text-white') 
                    : 'bg-gray-100 text-gray-600'
                  }`}>
                    {stat.count}
                  </span>
                </div>
              ))}
              
              {activeStatus !== 'all' && (
                <button 
                  onClick={() => setActiveStatus('all')}
                  className="text-xs font-bold text-blue-600 hover:underline px-2"
                >
                  Clear
                </button>
              )}
              
              <div className="w-px h-8 bg-gray-200 mx-2"></div>
              
              <button className="flex items-center space-x-2 text-sm font-semibold text-gray-700 hover:text-gray-900 border px-4 py-2 rounded-xl bg-white shadow-sm border-gray-200 hover:border-gray-300 transition-all">
                <SlidersHorizontal size={16} />
                <span>Columns</span>
              </button>
              <button className="flex items-center space-x-2 text-sm font-semibold text-gray-700 hover:text-gray-900 border px-4 py-2 rounded-xl bg-white shadow-sm border-gray-200 hover:border-gray-300 transition-all">
                <Download size={16} />
                <span>Export</span>
              </button>
            </div>
          </div>

          {/* Content (Table or Kanban) */}
          <div className="p-1">
            {activeTab === 'Table' ? (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-gray-50/50 border-b border-gray-100">
                      {user?.role === 'admin' && (
                        <th className="p-5 w-12 text-center">
                          <input 
                            type="checkbox" 
                            checked={filteredLeads.length > 0 && selectedIds.length === filteredLeads.length} 
                            onChange={(e) => e.target.checked ? setSelectedIds(filteredLeads.map(l => l.id)) : setSelectedIds([])} 
                            className="rounded-md border-gray-300 text-blue-600 focus:ring-blue-500 cursor-pointer" 
                          />
                        </th>
                      )}
                      <th className="p-5 text-[11px] font-black text-gray-400 uppercase tracking-[0.1em] text-center">Created on</th>
                      <th className="p-5 text-[11px] font-black text-gray-400 uppercase tracking-[0.1em] text-center">Lead Status</th>
                      <th className="p-5 text-[11px] font-black text-gray-400 uppercase tracking-[0.1em] text-center">Name</th>
                      <th className="p-5 text-[11px] font-black text-gray-400 uppercase tracking-[0.1em] text-center">Email</th>
                      <th className="p-5 text-[11px] font-black text-gray-400 uppercase tracking-[0.1em] text-center">Phone</th>
                      <th className="p-5 text-[11px] font-black text-gray-400 uppercase tracking-[0.1em] text-center">Course</th>
                      <th className="p-5 w-10"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {fetchLoading ? (
                      <tr>
                        <td colSpan="8" className="p-10 text-center text-gray-500 animate-pulse font-medium">Loading leads...</td>
                      </tr>
                    ) : filteredLeads.length === 0 ? (
                      <tr>
                        <td colSpan="8" className="p-10 text-center text-gray-400 italic">No leads match your search/filter.</td>
                      </tr>
                    ) : (
                      filteredLeads.map((lead) => (
                          <tr 
                            key={lead.id} 
                            className="hover:bg-blue-50/30 transition-colors group cursor-pointer"
                            onClick={() => navigate(`/leads/${lead.id}`)}
                          >
                            {user?.role === 'admin' && (
                              <td className="p-5 text-center" onClick={(e) => e.stopPropagation()}>
                                <input 
                                  type="checkbox" 
                                  checked={selectedIds.includes(lead.id)} 
                                  onChange={(e) => e.target.checked ? setSelectedIds([...selectedIds, lead.id]) : setSelectedIds(selectedIds.filter(id => id !== lead.id))} 
                                  className="rounded-md border-gray-300 text-blue-600 focus:ring-blue-500 cursor-pointer" 
                                />
                              </td>
                            )}
                          <td className="p-5 text-sm font-semibold text-gray-700 text-center">
                            <div className="flex flex-col items-center">
                              <span>{formatDate(lead.created_at).split(',')[0]}</span>
                              <span className="text-[10px] text-gray-400 font-normal">{formatDate(lead.created_at).split(',')[1]}</span>
                            </div>
                          </td>
                          <td className="p-5 text-center">
                            <span className={`inline-block px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${
                              lead.status === 'new' ? 'bg-emerald-50 text-emerald-600' :
                              lead.status === 'warm' ? 'bg-orange-100 text-orange-600' : 
                              lead.status === 'not_contacted' ? 'bg-blue-50 text-blue-600' :
                              'bg-gray-100 text-gray-600'
                            }`}>
                              {lead.status.replace('_', ' ')}
                            </span>
                          </td>
                          <td className="p-5 text-sm font-bold text-gray-900 text-center">{lead.name}</td>
                          <td className="p-5 text-sm text-gray-500 text-center">{lead.email}</td>
                          <td className="p-5 text-sm text-gray-600 font-medium text-center">{lead.phone}</td>
                          <td className="p-5 text-sm text-center">
                            <span className="px-2.5 py-1 bg-gray-100 rounded-lg text-gray-600 text-[11px] font-bold">{lead.course || '-'}</span>
                          </td>
                          <td className="p-5 text-right"><MoreHorizontal size={18} className="text-gray-300 cursor-pointer hover:text-gray-600 transition-colors ml-auto" /></td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="p-6 overflow-hidden">
                <KanbanBoard />
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Create Lead Modal */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-xl max-h-[90vh] flex flex-col overflow-hidden animate-in slide-in-from-bottom-4 duration-300">
            <div className="flex items-center justify-between p-6 border-b border-gray-100 bg-gray-50/50 shrink-0">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-blue-200">
                  <LayoutGrid size={20} />
                </div>
                <h2 className="text-xl font-bold text-gray-900">Create Lead</h2>
              </div>
              <button onClick={() => setIsCreateModalOpen(false)} className="p-2 hover:bg-gray-200 rounded-full transition-colors">
                <X size={20} className="text-gray-500" />
              </button>
            </div>
            
            <form onSubmit={handleCreateLead} className="flex flex-col flex-1 overflow-hidden">
              <div className="p-8 space-y-6 overflow-y-auto flex-1">
                <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-gray-700 ml-1">Name <span className="text-red-500">*</span></label>
                  <input 
                    required
                    type="text" 
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-4 focus:ring-blue-100 focus:border-blue-500 focus:bg-white text-gray-900 transition-all outline-none"
                    placeholder="Enter full name"
                    value={formData.name}
                    onChange={e => setFormData({...formData, name: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-gray-700 ml-1">Course</label>
                  <div className="relative text-gray-900">
                    <select 
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-4 focus:ring-blue-100 focus:border-blue-500 focus:bg-white text-gray-900 transition-all outline-none appearance-none"
                      value={formData.course}
                      onChange={e => setFormData({...formData, course: e.target.value})}
                    >
                      <option value="">Select Course</option>
                      {courses.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                    <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-gray-700 ml-1">Email <span className="text-red-500">*</span></label>
                  <input 
                    required
                    type="email" 
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-4 focus:ring-blue-100 focus:border-blue-500 focus:bg-white text-gray-900 transition-all outline-none"
                    placeholder="example@mail.com"
                    value={formData.email}
                    onChange={e => setFormData({...formData, email: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-gray-700 ml-1">Category</label>
                  <div className="relative text-gray-900">
                    <select 
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-4 focus:ring-blue-100 focus:border-blue-500 focus:bg-white text-gray-900 transition-all outline-none appearance-none"
                      value={formData.category}
                      onChange={e => setFormData({...formData, category: e.target.value})}
                    >
                      <option value="">Select Category</option>
                      {categories.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                    <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                  </div>
                </div>
                <div className="space-y-2 col-span-2">
                  <label className="text-sm font-bold text-gray-700 ml-1">Phone Number <span className="text-red-500">*</span></label>
                  <div className="flex space-x-2">
                    <div className="flex items-center bg-gray-100 px-4 py-3 border border-gray-200 rounded-xl font-bold text-gray-600">+ 91</div>
                    <input 
                      required
                      type="tel" 
                      className="flex-1 px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-4 focus:ring-blue-100 focus:border-blue-500 focus:bg-white text-gray-900 transition-all outline-none"
                      placeholder="1234567890"
                      maxLength={10}
                      value={formData.phone}
                      onChange={e => setFormData({...formData, phone: e.target.value.replace(/\D/g, '')})}
                    />
                  </div>
                </div>
                <div className="space-y-2 col-span-2">
                  <label className="text-sm font-bold text-gray-700 ml-1">Description</label>
                  <textarea 
                    rows={3}
                    className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-4 focus:ring-blue-100 focus:border-blue-500 focus:bg-white text-gray-900 transition-all outline-none resize-none"
                    placeholder="Enter details about this lead..."
                    value={formData.description}
                    onChange={e => setFormData({...formData, description: e.target.value})}
                  />
                </div>
              </div>
            </div>
              
              <div className="flex items-center justify-end space-x-4 p-6 border-t border-gray-100 bg-gray-50/50 shrink-0">
                <button 
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="px-8 py-3 border border-gray-200 rounded-xl font-bold text-gray-600 hover:bg-gray-50 hover:border-gray-300 transition-all shadow-sm"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="px-10 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold shadow-lg shadow-blue-200 active:scale-95 transition-all"
                >
                  Create
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Calendar Modal */}
      {isCalendarOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-in fade-in duration-300">
          <div className="bg-white rounded-[2rem] shadow-2xl w-full max-w-5xl overflow-hidden flex flex-col h-[85vh] animate-in zoom-in-95 duration-300">
            <div className="p-8 border-b border-gray-100 flex items-center justify-between bg-white">
              <div className="flex items-center space-x-6">
                <div className="flex items-center space-x-2">
                  <h2 className="text-3xl font-black text-gray-900 tracking-tight">
                    {currentDate.toLocaleString('default', { month: 'long', year: 'numeric' })}
                  </h2>
                </div>
                <div className="flex bg-gray-100 p-1 rounded-2xl border border-gray-200/50">
                  <button 
                    className="px-6 py-2 rounded-xl text-xs font-black uppercase tracking-widest transition-all bg-white text-blue-600 shadow-md ring-1 ring-gray-100"
                  >
                    Month
                  </button>
                </div>
              </div>
              
              <div className="flex items-center space-x-4">
                <div className="flex items-center bg-gray-50 rounded-2xl border border-gray-200/50 p-1">
                  <button 
                    onClick={() => setCurrentDate(new Date(currentDate.setMonth(currentDate.getMonth() - 1)))}
                    className="p-2 hover:bg-white hover:shadow-sm rounded-xl transition-all text-gray-500 hover:text-blue-600"
                  >
                    <ChevronLeft size={20} />
                  </button>
                  <button 
                    onClick={() => setCurrentDate(new Date())}
                    className="px-4 py-2 text-xs font-black uppercase tracking-widest text-gray-500 hover:text-blue-600 hover:bg-white hover:shadow-sm rounded-xl transition-all"
                  >
                    Today
                  </button>
                  <button 
                    onClick={() => setCurrentDate(new Date(currentDate.setMonth(currentDate.getMonth() + 1)))}
                    className="p-2 hover:bg-white hover:shadow-sm rounded-xl transition-all text-gray-500 hover:text-blue-600"
                  >
                    <ChevronRight size={20} />
                  </button>
                </div>
                <button onClick={() => setIsCalendarOpen(false)} className="p-2.5 bg-gray-100 hover:bg-gray-200 rounded-2xl transition-all group">
                  <X size={20} className="text-gray-500 group-hover:rotate-90 transition-transform duration-300" />
                </button>
              </div>
            </div>
            
            <div className="flex-1 overflow-auto bg-white p-8">
              {renderCalendar()}
            </div>
          </div>
        </div>
      )}
      {/* Toast Notification */}
      {message.text && (
        <div className="fixed top-6 right-6 z-[100] animate-in slide-in-from-right-8 fade-in-0 duration-300">
          <div className={`bg-white rounded-2xl shadow-2xl border p-4 flex items-center space-x-4 pr-12 ${
            message.type === 'error' ? 'border-red-100' : 'border-green-100'
          }`}>
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-white shadow-lg ${
              message.type === 'error' ? 'bg-red-500 shadow-red-100' : 'bg-green-500 shadow-green-100'
            }`}>
              {message.type === 'error' ? <X size={24} /> : <CheckCircle size={24} />}
            </div>
            <div>
              <p className="text-sm font-black text-gray-900 leading-tight">
                {message.type === 'error' ? 'Error' : 'Success!'}
              </p>
              <p className="text-xs font-bold text-gray-500">{message.text}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LeadsPage;
