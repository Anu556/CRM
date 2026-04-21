import { Link, useLocation } from 'react-router-dom';
import { Search, Phone, Plus, Bell, MessageSquare, Shield, Briefcase } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const Navbar = () => {
  const location = useLocation();
  const { user, logout } = useAuth();
  const navItems = [
    { name: 'Dashboard', path: '/dashboard' },
    { name: 'Leads', path: '/leads' },
    { name: 'Opportunities', path: '/opportunities' },
    { name: 'Learners', path: '/learners' }
  ];

  return (
    <nav className="flex items-center justify-between px-6 py-3 bg-white border-b border-gray-200">
      <div className="flex items-center space-x-8">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 bg-red-600 rounded flex items-center justify-center text-white font-bold italic">
            AI
          </div>
          <span className="text-xl font-bold tracking-tight text-gray-800 uppercase">
            AIdeas
          </span>
        </div>

        <div className="flex items-center space-x-6 h-full pt-1">
          {navItems.map((item) => {
            const isActive = location.pathname.startsWith(item.path);
            return (
              <Link
                key={item.name}
                to={item.path}
                className={`text-sm font-semibold transition-all relative py-2 ${
                  isActive ? 'text-purple-600' : 'text-gray-500 hover:text-gray-900'
                }`}
              >
                {item.name}
                {isActive && (
                  <div className="absolute -bottom-[13px] left-0 right-0 h-0.5 bg-purple-600 rounded-full" />
                )}
              </Link>
            );
          })}
        </div>
      </div>

      <div className="flex items-center space-x-3">
        {/* User Role Badge */}
        <div className={`h-9 px-4 rounded-full flex items-center justify-center font-bold text-xs uppercase tracking-wider space-x-1.5 shadow-sm border ${
          user?.role === 'admin' ? 'bg-red-50 text-red-700 border-red-100' : 'bg-blue-50 text-blue-700 border-blue-100'
        }`}>
          {user?.role === 'admin' ? <Shield size={14} className="text-red-500" /> : <Briefcase size={14} className="text-blue-500" />}
          <span>{user?.role || 'User'}</span>
        </div>

        {/* Clear Logout Button */}
        <button 
          onClick={() => { logout(); window.location.reload(); }}
          className="h-9 px-4 bg-gray-50 text-gray-600 border border-gray-200 rounded-lg text-xs font-bold uppercase tracking-wider hover:bg-gray-100 hover:text-red-600 hover:border-red-200 transition-all shadow-sm active:scale-95"
        >
          Logout
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
