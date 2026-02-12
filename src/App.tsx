import React, { useState } from 'react';
import { DBProvider } from './db/provider';
import { WaiterMode } from './components/WaiterMode';
import { Dashboard } from './components/Dashboard';
import { Mic, LayoutDashboard, Settings, Coffee } from 'lucide-react';
import './App.css';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'waiter' | 'dashboard' | 'settings'>('waiter');

  return (
    <DBProvider>
      <div className="app-container">
        <aside className="sidebar glass">
          <div className="brand">
            <Coffee size={32} color="var(--accent-primary)" />
            <span className="brand-name">Awaz</span>
          </div>
          <nav className="side-nav">
            <button
              className={activeTab === 'waiter' ? 'active' : ''}
              onClick={() => setActiveTab('waiter')}
            >
              <Mic size={20} />
              <span>Waiter Mode</span>
            </button>
            <button
              className={activeTab === 'dashboard' ? 'active' : ''}
              onClick={() => setActiveTab('dashboard')}
            >
              <LayoutDashboard size={20} />
              <span>Dashboard</span>
            </button>
            <button
              className={activeTab === 'settings' ? 'active' : ''}
              onClick={() => setActiveTab('settings')}
            >
              <Settings size={20} />
              <span>Settings</span>
            </button>
          </nav>
          <div className="sidebar-footer">
            <div className="user-badge">
              <div className="avatar">AD</div>
              <div className="user-info">
                <span className="name">Admin</span>
                <span className="role">Hotel Owner</span>
              </div>
            </div>
          </div>
        </aside>

        <main className="content">
          {activeTab === 'waiter' && <WaiterMode />}
          {activeTab === 'dashboard' && <Dashboard />}
          {activeTab === 'settings' && (
            <div className="settings animate-fade-in">
              <h1>Settings</h1>
              <p>Device AI and Menu Configuration coming soon.</p>
            </div>
          )}
        </main>
      </div>
    </DBProvider>
  );
};

export default App;
