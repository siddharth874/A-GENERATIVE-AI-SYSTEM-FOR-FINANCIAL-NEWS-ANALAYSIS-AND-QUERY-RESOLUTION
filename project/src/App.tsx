import { useState } from 'react';
import { Newspaper, MessageCircleQuestion, TrendingUp } from 'lucide-react';
import { NewsDashboard } from './components/NewsDashboard';
import { QueryInterface } from './components/QueryInterface';

type Tab = 'news' | 'query';

function App() {
  const [activeTab, setActiveTab] = useState<Tab>('news');

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-600 rounded-lg">
                <TrendingUp className="w-8 h-8 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">FinanceAI</h1>
                <p className="text-sm text-gray-600">Financial News Analysis & Query System</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      <nav className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex gap-2">
            <button
              onClick={() => setActiveTab('news')}
              className={`flex items-center gap-2 px-6 py-4 font-medium transition-all border-b-2 ${
                activeTab === 'news'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              <Newspaper className="w-5 h-5" />
              News Dashboard
            </button>
            <button
              onClick={() => setActiveTab('query')}
              className={`flex items-center gap-2 px-6 py-4 font-medium transition-all border-b-2 ${
                activeTab === 'query'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              <MessageCircleQuestion className="w-5 h-5" />
              AI Query Assistant
            </button>
          </div>
        </div>
      </nav>

      <main>
        {activeTab === 'news' && <NewsDashboard />}
        {activeTab === 'query' && <QueryInterface />}
      </main>
    </div>
  );
}

export default App;
