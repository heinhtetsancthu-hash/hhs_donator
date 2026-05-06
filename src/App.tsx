/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import { useState } from 'react';
import { Settings, Heart, Flower, Home, BarChart3, List } from 'lucide-react';
import { motion } from 'motion/react';
import DonatorListPage from './components/DonatorListPage';
import ReportPage from './components/ReportPage';
import SettingsPage from './components/SettingsPage';

export default function App() {
  const [currentPage, setCurrentPage] = useState<'home' | 'donator-list' | 'settings' | 'report'>('home');

  const renderContent = () => {
    switch (currentPage) {
      case 'home':
        return (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center space-y-8 flex flex-col items-center justify-center h-full p-8"
          >
            <div className="flex justify-center">
              <Flower className="w-16 h-16 text-soft-gold" />
            </div>
            
            <h2 className="font-sans text-[42px] font-bold text-[#5c5c5c] uppercase tracking-widest">
              လူငယ်ပရဟိတ
            </h2>
            <p className="font-sans text-[24px] text-stone/70">
              အောင်သုခ ရပ်ကွက် ၊ ထန်းတပင်မြို့နယ် ၊ ပဲခူးတိုင်း
            </p>
            
            <h1 className="font-serif text-5xl md:text-6xl text-stone italic">
              Buddha Wisdom
            </h1>
            
            <p className="max-w-md text-lg text-stone/80 leading-relaxed">
              "Peace comes from within. Do not seek it without."
            </p>
          </motion.div>
        );
      case 'donator-list':
        return <DonatorListPage onNavigate={setCurrentPage} />;
      case 'report':
        return <ReportPage onBack={() => setCurrentPage('home')} />;
      case 'settings':
        return <SettingsPage onBack={() => setCurrentPage('home')} />;
      default:
        return null;
    }
  };

  return (
    <div className="flex h-screen bg-warm-beige">
      {/* LEFT SIDEBAR */}
      <nav className="w-64 bg-white border-r border-stone/10 p-6 flex flex-col gap-6">
        <h2 className="text-xl font-bold text-stone mb-4">Buddha Wisdom</h2>
        <div className="space-y-2">
          <button onClick={() => setCurrentPage('home')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${currentPage === 'home' ? 'bg-soft-gold text-white' : 'hover:bg-stone/5 text-stone'}`}>
            <Home className="w-5 h-5"/> Home
          </button>
          <button onClick={() => setCurrentPage('donator-list')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${currentPage === 'donator-list' ? 'bg-soft-gold text-white' : 'hover:bg-stone/5 text-stone'}`}>
            <List className="w-5 h-5"/> Donator List
          </button>
          <button onClick={() => setCurrentPage('report')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${currentPage === 'report' ? 'bg-soft-gold text-white' : 'hover:bg-stone/5 text-stone'}`}>
            <BarChart3 className="w-5 h-5"/> Report
          </button>
          <button onClick={() => setCurrentPage('settings')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${currentPage === 'settings' ? 'bg-soft-gold text-white' : 'hover:bg-stone/5 text-stone'}`}>
            <Settings className="w-5 h-5"/> Settings
          </button>
        </div>
      </nav>

      {/* MAIN CONTENT */}
      <main className="flex-1 overflow-y-auto">
        {renderContent()}
      </main>
    </div>
  );
}
