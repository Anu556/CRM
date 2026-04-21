import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Navbar from '../components/layout/Navbar';
import { 
  ChevronLeft, 
  User, 
  Mail, 
  Phone, 
  BookOpen, 
  Tag, 
  Edit2, 
  Save, 
  X,
  CheckCircle,
  Clock,
  Search,
  Plus
} from 'lucide-react';
import axios from 'axios';

const LeadDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [lead, setLead] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState({});
  const [editedData, setEditedData] = useState({});
  const [activeTab, setActiveTab] = useState('Details');
  const [showSuccess, setShowSuccess] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  const courses = ["React Development", "Django Backend", "Full Stack Web", "AI/ML", "Data Science", "Python Programming"];
  const categories = ["Education", "IT & Software", "Business", "Marketing", "Health & Fitness", "Design"];
  const statuses = ["new", "not_contacted", "attempted", "warm", "cold", "interested", "not_interested"];
  const stages = [
    { value: 'new', label: 'New' },
    { value: 'required_analysis', label: 'Required Analysis' },
    { value: 'counsel', label: 'Counsel' },
    { value: 'opportunity', label: 'Opportunity' },
    { value: 'won', label: 'Won' }
  ];
  const coldLeadReasons = ["Not Interested", "Price Too High", "Found Another Course", "Not Reachable", "Invalid Number", "Underage", "Duplicate"];

  useEffect(() => {
    fetchLeadDetails();
  }, [id]);

  const fetchLeadDetails = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await axios.get(`/api/leads/${id}/`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setLead(response.data);
      setEditedData(response.data);
    } catch (error) {
      console.error('Error fetching lead details:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleConvert = async () => {
    try {
      const token = localStorage.getItem('token');
      await axios.post(`/api/leads/${id}/convert/`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setSuccessMessage('Successfully converted to opportunities');
      setShowSuccess(true);
      setTimeout(() => {
        setShowSuccess(false);
        navigate('/opportunities');
      }, 2000);
    } catch (error) {
      console.error('Error converting lead:', error);
      alert('Failed to convert lead to opportunity.');
    }
  };

  const handleEdit = (field) => {
    setIsEditing({ ...isEditing, [field]: true });
  };

  const handleChange = (field, value) => {
    setEditedData({ ...editedData, [field]: value });
  };

  const handleSaveAll = async () => {
    try {
      const token = localStorage.getItem('token');
      await axios.patch(`/api/leads/${id}/`, editedData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setLead(editedData);
      setIsEditing({});
      setSuccessMessage('Changes saved successfully!');
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
    } catch (error) {
      console.error('Error saving lead details:', error);
      setSuccessMessage('Failed to save changes.');
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
    }
  };

  if (loading) return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="flex items-center justify-center h-[calc(100vh-64px)]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    </div>
  );

  if (!lead) return <div>Lead not found.</div>;

  const DetailField = ({ label, field, type = 'text', options = null }) => {
    const editing = isEditing[field];
    const value = editedData[field] || '';

    return (
      <div className="group relative py-4 border-b border-gray-100 last:border-0 hover:bg-gray-50/50 px-2 transition-colors rounded-lg">
        <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2 ml-1">
          {label}
        </label>
        <div className="flex items-center justify-between">
          <div className="flex-1">
            {editing ? (
              type === 'select' ? (
                <select 
                  className="w-full bg-white border border-blue-300 rounded-lg px-3 py-2 text-sm focus:ring-4 focus:ring-blue-100 outline-none font-medium"
                  value={value}
                  onChange={(e) => handleChange(field, e.target.value)}
                  autoFocus
                >
                  <option value="">Select {label}</option>
                  {options.map(opt => (
                    <option key={typeof opt === 'string' ? opt : opt.value} value={typeof opt === 'string' ? opt : opt.value}>
                      {typeof opt === 'string' ? opt.replace('_', ' ') : opt.label}
                    </option>
                  ))}
                </select>
              ) : type === 'textarea' ? (
                <textarea 
                  className="w-full bg-white border border-blue-300 rounded-lg px-3 py-2 text-sm focus:ring-4 focus:ring-blue-100 outline-none font-medium"
                  value={value}
                  onChange={(e) => handleChange(field, e.target.value)}
                  rows={3}
                  autoFocus
                />
              ) : (
                <input 
                  type={type}
                  className="w-full bg-white border border-blue-300 rounded-lg px-3 py-2 text-sm focus:ring-4 focus:ring-blue-100 outline-none font-medium"
                  value={value}
                  onChange={(e) => handleChange(field, e.target.value)}
                  autoFocus
                />
              )
            ) : (
              <p className="text-base font-bold text-gray-800 ml-1">
                {field === 'status' || field === 'stage' ? 
                  (options?.find(o => o.value === value)?.label || value.replace('_', ' ')) : 
                  value || '-'}
              </p>
            )}
          </div>
          {!editing && (
            <button 
              onClick={() => handleEdit(field)}
              className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg opacity-0 group-hover:opacity-100 transition-all"
            >
              <Edit2 size={16} />
            </button>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans selection:bg-blue-100">
      <Navbar />
      
      <main className="flex-1 overflow-auto">
        {/* Header Section */}
        <div className="bg-white border-b border-gray-200 sticky top-0 z-10 shadow-sm">
          <div className="max-w-7xl mx-auto px-6 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <button 
                  onClick={() => navigate('/leads')}
                  className="flex items-center space-x-1 text-sm font-bold text-gray-600 hover:text-gray-900 transition-colors bg-gray-50 px-3 py-2 rounded-xl border border-gray-100"
                >
                  <ChevronLeft size={18} />
                  <span>Back</span>
                </button>
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-blue-100 font-bold">
                    <User size={20} />
                  </div>
                  <h1 className="text-2xl font-black text-gray-900 tracking-tight">{lead.name}</h1>
                </div>
              </div>
              <button 
                onClick={handleConvert}
                className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-xl font-bold shadow-lg shadow-blue-200 transition-all active:scale-95 text-sm uppercase tracking-wide"
              >
                Convert
              </button>
            </div>

            {/* Quick Summary Row */}
            <div className="mt-8 grid grid-cols-5 gap-6 pb-4 pt-6 border-t border-gray-50">
              <div className="flex items-center space-x-3 group">
                <div className="p-2.5 bg-gray-50 rounded-xl text-gray-400 group-hover:text-blue-600 group-hover:bg-blue-50 transition-all">
                  <Mail size={18} />
                </div>
                <div>
                  <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest leading-none mb-1">Email</p>
                  <p className="text-sm font-bold text-gray-800 break-all">{lead.email}</p>
                </div>
              </div>
              <div className="flex items-center space-x-3 group">
                <div className="p-2.5 bg-gray-50 rounded-xl text-gray-400 group-hover:text-blue-600 group-hover:bg-blue-50 transition-all">
                  <Phone size={18} />
                </div>
                <div>
                  <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest leading-none mb-1">Phone</p>
                  <p className="text-sm font-bold text-gray-800">{lead.phone || '-'}</p>
                </div>
              </div>
              <div className="flex items-center space-x-3 group">
                <div className="p-2.5 bg-gray-50 rounded-xl text-gray-400 group-hover:text-blue-600 group-hover:bg-blue-50 transition-all">
                  <BookOpen size={18} />
                </div>
                <div>
                  <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest leading-none mb-1">Course</p>
                  <p className="text-sm font-bold text-gray-800">{lead.course || '-'}</p>
                </div>
              </div>
              <div className="flex items-center space-x-3 group">
                <div className="p-2.5 bg-gray-50 rounded-xl text-gray-400 group-hover:text-blue-600 group-hover:bg-blue-50 transition-all">
                   <Clock size={18} />
                </div>
                <div>
                  <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest leading-none mb-1">Lead Stage</p>
                  <p className="text-sm font-black text-purple-600 uppercase tracking-tight">
                    {stages.find(s => s.value === lead.stage)?.label || lead.stage?.replace('_', ' ') || '-'}
                  </p>
                </div>
              </div>
              <div className="flex items-center space-x-3 group">
                <div className="p-2.5 bg-gray-50 rounded-xl text-gray-400 group-hover:text-blue-600 group-hover:bg-blue-50 transition-all">
                  <Tag size={18} />
                </div>
                <div>
                  <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest leading-none mb-1">Lead Status</p>
                  <p className={`text-sm font-black uppercase tracking-tight ${lead.status === 'warm' ? 'text-orange-500' : 'text-blue-500'}`}>
                    {lead.status?.replace('_', ' ')}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-6 py-8">
          {/* Tabs */}
          <div className="flex space-x-8 border-b border-gray-200 mb-8">
            {['Details', 'Activities', 'Notes', 'Ask AI'].map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`pb-4 text-sm font-black uppercase tracking-widest transition-all relative ${
                  activeTab === tab 
                    ? 'text-blue-600' 
                    : 'text-gray-400 hover:text-gray-600'
                }`}
              >
                {tab}
                {activeTab === tab && (
                  <div className="absolute bottom-0 left-0 right-0 h-1 bg-blue-600 rounded-full" />
                )}
              </button>
            ))}
          </div>

          {activeTab === 'Details' && (
            <div className="space-y-8 animate-in fade-in duration-500">
              <div className="bg-white rounded-[2rem] shadow-sm border border-gray-100 overflow-hidden">
                <div className="grid grid-cols-2 gap-x-12 p-8">
                  <div className="space-y-2">
                    <DetailField label="Name" field="name" />
                    <DetailField label="Email" field="email" type="email" />
                    <DetailField label="Contact Number" field="phone" type="tel" />
                    <DetailField label="Course" field="course" type="select" options={courses} />
                    <DetailField label="Lead Stage" field="stage" type="select" options={stages} />
                    <DetailField label="Lead Status" field="status" type="select" options={statuses} />
                    <DetailField label="Category" field="category" type="select" options={categories} />
                  </div>
                  <div className="space-y-2">
                    <DetailField label="Price List" field="price_list" />
                    <DetailField label="Lead Source" field="source" />
                    <DetailField label="Lead Source URL" field="source_url" type="url" />
                    <DetailField label="Next Follow Up" field="next_follow_up" type="date" />
                    <DetailField label="Cold Lead Reason" field="cold_lead_reason" type="select" options={coldLeadReasons} />
                    <DetailField label="Lead Score" field="lead_score" type="number" />
                  </div>
                </div>

                <div className="p-8 border-t border-gray-100 bg-gray-50/30">
                  <DetailField label="Description" field="description" type="textarea" />
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end space-x-4 pt-4">
                <button 
                  onClick={() => navigate('/leads')}
                  className="px-10 py-3.5 border border-gray-200 rounded-2xl font-black uppercase tracking-widest text-xs text-gray-500 hover:bg-white hover:border-gray-300 transition-all shadow-sm active:scale-95"
                >
                  Cancel
                </button>
                <button 
                  onClick={handleSaveAll}
                  className="px-12 py-3.5 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl font-black uppercase tracking-widest text-xs shadow-xl shadow-blue-200 transition-all active:scale-95 flex items-center space-x-2"
                >
                  <Save size={18} />
                  <span>Save Changes</span>
                </button>
              </div>
            </div>
          )}

          {activeTab !== 'Details' && (
            <div className="flex flex-col items-center justify-center py-20 bg-white rounded-[2rem] border border-gray-100 border-dashed">
              <div className="p-4 bg-gray-50 rounded-2xl text-gray-300 mb-4">
                {activeTab === 'Activities' && <Clock size={40} />}
                {activeTab === 'Notes' && <Edit2 size={40} />}
                {activeTab === 'Ask AI' && <Search size={40} />}
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-1">{activeTab} Section</h3>
              <p className="text-gray-400 text-sm italic font-medium">Coming soon in the next update!</p>
            </div>
          )}
        </div>
      </main>

      {/* Success Notification */}
      {showSuccess && (
        <div className="fixed top-6 right-6 z-[100] animate-in slide-in-from-right-8 fade-in-0 duration-300">
          <div className={`bg-white rounded-2xl shadow-2xl border p-4 flex items-center space-x-4 pr-12 ${
            successMessage.includes('Failed') ? 'border-red-100' : 'border-green-100'
          }`}>
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-white shadow-lg ${
              successMessage.includes('Failed') ? 'bg-red-500 shadow-red-100' : 'bg-green-500 shadow-green-100'
            }`}>
              {successMessage.includes('Failed') ? <X size={24} /> : <CheckCircle size={24} />}
            </div>
            <div>
              <p className="text-sm font-black text-gray-900 leading-tight">
                {successMessage.includes('Failed') ? 'Error' : 'Success!'}
              </p>
              <p className="text-xs font-bold text-gray-500">{successMessage}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LeadDetailsPage;
