import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/layout/Navbar';
import { 
  Users, 
  Search, 
  Download, 
  MoreHorizontal,
  Plus,
  LayoutGrid,
  List,
  ChevronDown,
  Edit3,
  X,
  Clock,
  CheckCircle
} from 'lucide-react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const courses = ["React Development", "Django Backend", "Full Stack Web", "AI/ML", "Data Science"];
const categories = ["Education", "IT & Software", "Business", "Marketing", "Health & Fitness"];

const LearnersPage = () => {
  const navigate = useNavigate();
  const [learners, setLearners] = useState([]);
  const [selectedIds, setSelectedIds] = useState([]);
  const { user } = useAuth();
  const [viewFilter, setViewFilter] = useState('all'); // all | my | today
  const [isViewDropdownOpen, setIsViewDropdownOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [fetchLoading, setFetchLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('Table');
  const [activeStatus, setActiveStatus] = useState('all');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  // Form State matching Lead form
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    course: '',
    category: '',
    description: '',
    status: 'upcoming',
    created_at: new Date().toISOString()
  });

  
  const handleBulkDelete = async () => {
    if (!window.confirm("Are you sure you want to delete selected items?")) return;
    try {
      const token = localStorage.getItem('token');
      await Promise.all(selectedIds.map(id => axios.delete('/api/students/' + id + '/', { headers: { Authorization: `Bearer ${token}` } })));
      setSelectedIds([]);
      fetchLearners();
      setMessage({ type: 'success', text: 'Deleted successfully!' });
      setTimeout(() => setMessage({ type: '', text: '' }), 2000);
    } catch (err) {
      console.error(err);
      setMessage({ type: 'error', text: 'Error deleting items.' });
    }
  };

  useEffect(() => {
    fetchLearners();
    const handleClickOutside = (e) => {
      if (!e.target.closest('#learners-view-dropdown')) setIsViewDropdownOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const fetchLearners = async () => {
    try {
      setFetchLoading(true);
      const token = localStorage.getItem('token');
      const response = await axios.get('/api/students/', {
        headers: { Authorization: `Bearer ${token}` }
      });
      setLearners(response.data);
    } catch (error) {
      console.error('Error fetching learners:', error);
    } finally {
      setFetchLoading(false);
    }
  };

  const handleCreateLearner = async (e) => {
    e.preventDefault();

    // Indian Phone Validation
    const phoneRegex = /^[6789]\d{9}$/;
    if (!phoneRegex.test(formData.phone)) {
      setMessage({ type: 'error', text: 'Enter a valid 10-digit Indian phone number starting with 6,7,8 or 9.' });
      return;
    }

    try {
      const token = localStorage.getItem('token');
      await axios.post('/api/students/', formData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setMessage({ type: 'success', text: 'Learner created successfully!' });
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
        status: 'upcoming',
        created_at: new Date().toISOString()
      });
      fetchLearners();
    } catch (error) {
      console.error('Error creating learner:', error);
      setMessage({ type: 'error', text: 'Failed to create learner. Please try again.' });
    }
  };

  const statusCounts = {
    upcoming: learners.filter(l => l.status === 'upcoming').length,
    ongoing: learners.filter(l => l.status === 'ongoing').length,
    on_hold: learners.filter(l => l.status === 'on_hold').length,
    completed: learners.filter(l => l.status === 'completed').length,
  };

  const filteredLearners = learners.filter(l => {
    const matchesSearch = 
      l.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      l.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (l.phone && l.phone.includes(searchTerm)) ||
      (l.course && l.course.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesStatus = activeStatus === 'all' || l.status === activeStatus;

    const today = new Date().toISOString().split('T')[0];
    const matchesView =
      viewFilter === 'all' ? true :
      viewFilter === 'my' ? (l.created_by === user?.username) :
      viewFilter === 'today' ? (l.course && l.course.trim() !== '' && l.created_at?.startsWith(today)) :
      true;
    
    return matchesSearch && matchesStatus && matchesView;
  });

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  };

  const KanbanBoard = () => {
    const columns = [
      { id: 'upcoming', title: 'Upcoming', color: 'bg-blue-500' },
      { id: 'ongoing', title: 'Ongoing', color: 'bg-emerald-500' },
      { id: 'on_hold', title: 'On Hold', color: 'bg-orange-500' },
      { id: 'completed', title: 'Completed', color: 'bg-gray-500' },
    ];

    return (
      <div className="flex space-x-6 overflow-x-auto pb-4 h-full">
        {columns.map(col => {
          const colLearners = learners.filter(l => l.status === col.id);
          return (
            <div key={col.id} className="flex-none w-80 flex flex-col">
              <div className="flex items-center justify-between mb-4 px-2">
                <div className="flex items-center space-x-2">
                  <div className={`w-2 h-2 rounded-full ${col.color}`} />
                  <h3 className="text-sm font-black text-gray-900 uppercase tracking-wider">{col.title}</h3>
                </div>
                <span className="bg-gray-100 text-gray-500 px-2 py-0.5 rounded-md text-[10px] font-black">
                  {colLearners.length}
                </span>
              </div>
              
              <div className="flex-1 bg-gray-50/50 rounded-2xl p-3 space-y-3 min-h-[500px] border border-gray-100/50">
                {colLearners.map(learner => (
                  <div 
                    key={learner.id}
                    onClick={() => navigate(`/learners/${learner.id}`)}
                    className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 hover:shadow-md hover:border-blue-200 transition-all cursor-pointer group"
                  >
                    <div className="flex justify-between items-start mb-2">
                      <span className={`text-[10px] font-black uppercase tracking-tight px-2 py-0.5 rounded ${
                        learner.course ? 'bg-blue-50 text-blue-600' : 'bg-gray-50 text-gray-400'
                      }`}>
                        {learner.course || 'No Course'}
                      </span>
                      <MoreHorizontal size={14} className="text-gray-300 group-hover:text-gray-600" />
                    </div>
                    <h4 className="text-sm font-bold text-gray-900 mb-1">{learner.name}</h4>
                    <div className="flex items-center space-x-2 text-xs text-gray-400">
                      <Clock size={12} />
                      <span>{formatDate(learner.created_at)}</span>
                    </div>
                  </div>
                ))}
                {colLearners.length === 0 && (
                  <div className="h-24 flex items-center justify-center border-2 border-dashed border-gray-200 rounded-xl text-gray-300 text-xs font-medium">
                    No learners here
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
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="relative" id="learners-view-dropdown">
            <div
              className="flex items-center space-x-3 cursor-pointer group"
              onClick={() => setIsViewDropdownOpen(!isViewDropdownOpen)}
            >
              <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center text-white shadow-lg shadow-blue-100">
                <Users size={22} />
              </div>
              <div className="flex items-center space-x-2">
                <h1 className="text-2xl font-bold text-gray-900 leading-tight">
                  {viewFilter === 'all' ? 'All Learners' : viewFilter === 'my' ? 'My Learners' : "Today's Learners"}
                </h1>
                <ChevronDown size={20} className={`text-gray-400 transition-transform ${isViewDropdownOpen ? 'rotate-180' : ''}`} />
              </div>
            </div>
            {isViewDropdownOpen && (
              <div className="absolute left-0 top-full mt-2 w-52 bg-white border border-gray-200 rounded-xl shadow-xl z-50 overflow-hidden">
                {[
                  { value: 'all', label: 'All Learners' },
                  { value: 'my', label: 'My Learners' },
                  { value: 'today', label: "Today's Learners" },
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
            <button 
              onClick={() => setIsCreateModalOpen(true)}
              className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-lg font-bold shadow-md active:scale-95 transition-all"
            >
              <Plus size={18} />
              <span>Create Learner</span>
            </button>
            <div className="relative group">
              <button className="flex items-center space-x-2 bg-white border border-gray-200 px-5 py-2.5 rounded-lg font-bold text-gray-700 hover:bg-gray-50 hover:border-gray-300 transition-all shadow-sm">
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

        {/* Filters Row */}
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center space-x-4 flex-1 max-w-4xl">
            <div className="relative w-64 group">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-blue-500 transition-colors" />
              <input 
                type="text" 
                placeholder="Search" 
                className="w-full pl-10 pr-4 py-2 bg-white border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-300 transition-all shadow-sm"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            <div className="flex border border-gray-200 rounded-lg overflow-hidden bg-white shadow-sm">
              {[
                { id: 'upcoming', label: 'Upcoming', count: statusCounts.upcoming },
                { id: 'ongoing', label: 'Ongoing', count: statusCounts.ongoing },
                { id: 'on_hold', label: 'On Hold', count: statusCounts.on_hold },
                { id: 'completed', label: 'Completed', count: statusCounts.completed }
              ].map(status => (
                <button
                  key={status.id}
                  onClick={() => setActiveStatus(activeStatus === status.id ? 'all' : status.id)}
                  className={`flex items-center space-x-2 px-4 py-2 text-sm font-bold border-r last:border-r-0 transition-all ${
                    activeStatus === status.id 
                    ? 'bg-blue-600 text-white border-blue-600' 
                    : 'text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  <span>{status.label}</span>
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
                    activeStatus === status.id ? 'bg-white/20 text-white' : 'bg-pink-100 text-pink-600'
                  }`}>
                    {status.count}
                  </span>
                </button>
              ))}
            </div>
            {activeStatus !== 'all' && (
              <button 
                onClick={() => setActiveStatus('all')}
                className="text-xs font-bold text-blue-600 hover:underline ml-3"
              >
                Clear
              </button>
            )}
          </div>

          <div className="flex items-center space-x-4 bg-white p-1 rounded-lg border border-gray-200 shadow-sm">
            <button 
              onClick={() => setActiveTab('Table')}
              className={`flex items-center space-x-2 px-4 py-1.5 rounded-md text-xs font-black uppercase tracking-wider transition-all ${
                activeTab === 'Table' ? 'bg-blue-600 text-white shadow-sm' : 'text-gray-500 hover:bg-gray-50'
              }`}
            >
              <List size={16} />
              <span>Table</span>
            </button>
            <button 
              onClick={() => setActiveTab('Kanban')}
              className={`flex items-center space-x-2 px-4 py-1.5 rounded-md text-xs font-black uppercase tracking-wider transition-all ${
                activeTab === 'Kanban' ? 'bg-blue-600 text-white shadow-sm' : 'text-gray-500 hover:bg-gray-50'
              }`}
            >
              <LayoutGrid size={16} />
              <span>Kanban</span>
            </button>
          </div>
        </div>

        {/* Table/Kanban Section */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          {activeTab === 'Table' ? (
            <>
              <div className="p-4 border-b border-gray-100 flex items-center justify-end space-x-3 bg-white">
                <button className="flex items-center space-x-2 text-sm font-bold text-gray-700 hover:text-gray-900 border px-4 py-2 rounded-lg bg-white shadow-sm border-gray-200 hover:border-gray-300 transition-all">
                  <Edit3 size={16} />
                  <span>Edit Columns</span>
                </button>
                <button className="flex items-center space-x-2 text-sm font-bold text-gray-700 hover:text-gray-900 border px-4 py-2 rounded-lg bg-white shadow-sm border-gray-200 hover:border-gray-300 transition-all">
                  <Download size={16} />
                  <span>Export</span>
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-gray-50/50 border-y border-gray-100">
                      {user?.role === 'admin' && (
                        <th className="p-5 w-12 text-center">
                          <input 
                            type="checkbox" 
                            checked={filteredLearners.length > 0 && selectedIds.length === filteredLearners.length} 
                            onChange={(e) => e.target.checked ? setSelectedIds(filteredLearners.map(l => l.id)) : setSelectedIds([])} 
                            className="rounded-md border-gray-300 text-blue-600 focus:ring-blue-500 cursor-pointer" 
                          />
                        </th>
                      )}
                      <th className="p-5 text-[11px] font-black text-gray-400 uppercase tracking-[0.1em]">Name</th>
                      <th className="p-5 text-[11px] font-black text-gray-400 uppercase tracking-[0.1em] text-center border-l border-gray-100">Registered Date</th>
                      <th className="p-5 text-[11px] font-black text-gray-400 uppercase tracking-[0.1em] text-center border-l border-gray-100">Course</th>
                      <th className="p-5 text-[11px] font-black text-gray-400 uppercase tracking-[0.1em] text-center border-l border-gray-100">Phone</th>
                      <th className="p-5 w-10"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {fetchLoading ? (
                      <tr>
                        <td colSpan="6" className="p-10 text-center text-gray-500 animate-pulse font-medium">Loading learners...</td>
                      </tr>
                    ) : filteredLearners.length === 0 ? (
                      <tr>
                        <td colSpan="6" className="p-10 text-center text-gray-400 italic">No learners found.</td>
                      </tr>
                    ) : (
                      filteredLearners.map((learner) => (
                          <tr 
                            key={learner.id} 
                            className="hover:bg-blue-50/30 transition-colors group cursor-pointer"
                            onClick={() => navigate(`/learners/${learner.id}`)}
                          >
                            {user?.role === 'admin' && (
                              <td className="p-5 text-center" onClick={(e) => e.stopPropagation()}>
                                <input 
                                  type="checkbox" 
                                  checked={selectedIds.includes(learner.id)} 
                                  onChange={(e) => e.target.checked ? setSelectedIds([...selectedIds, learner.id]) : setSelectedIds(selectedIds.filter(id => id !== learner.id))} 
                                  className="rounded-md border-gray-300 text-blue-600 focus:ring-blue-500 cursor-pointer" 
                                />
                              </td>
                            )}
                          <td className="p-5 text-sm font-bold text-gray-900">{learner.name}</td>
                          <td className="p-5 text-sm font-semibold text-gray-500 text-center border-l border-gray-50">{formatDate(learner.created_at)}</td>
                          <td className="p-5 text-sm text-center border-l border-gray-50">
                            <span className="text-gray-400">{learner.course || '-'}</span>
                          </td>
                          <td className="p-5 text-sm text-gray-600 font-medium text-center border-l border-gray-50">{learner.phone}</td>
                          <td className="p-5 text-right"><MoreHorizontal size={18} className="text-gray-300 cursor-pointer hover:text-gray-600 transition-colors ml-auto" /></td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </>
          ) : (
            <div className="p-6">
              <KanbanBoard />
            </div>
          )}
        </div>
      </main>

      {/* Create Learner Modal */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-xl max-h-[90vh] flex flex-col overflow-hidden animate-in slide-in-from-bottom-4 duration-300">
            <div className="flex items-center justify-between p-6 border-b border-gray-100 bg-gray-50/50 shrink-0">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-blue-200">
                  <LayoutGrid size={20} />
                </div>
                <h2 className="text-xl font-bold text-gray-900">Create Learner</h2>
              </div>
              <button onClick={() => setIsCreateModalOpen(false)} className="p-2 hover:bg-gray-200 rounded-full transition-colors">
                <X size={20} className="text-gray-500" />
              </button>
            </div>
            
            <form onSubmit={handleCreateLearner} className="flex flex-col flex-1 overflow-hidden">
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
                    placeholder="Enter details about this learner..."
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

export default LearnersPage;
