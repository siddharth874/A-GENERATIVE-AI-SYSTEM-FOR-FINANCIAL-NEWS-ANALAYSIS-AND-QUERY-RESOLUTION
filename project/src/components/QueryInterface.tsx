import { useState, useEffect } from 'react';
import { Send, Loader, MessageSquare, Clock } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { UserQuery } from '../lib/types';

export function QueryInterface() {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [recentQueries, setRecentQueries] = useState<UserQuery[]>([]);
  const [currentResponse, setCurrentResponse] = useState<UserQuery | null>(null);

  const fetchRecentQueries = async () => {
    const { data, error } = await supabase
      .from('user_queries')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(10);

    if (!error && data) {
      setRecentQueries(data);
    }
  };

  useEffect(() => {
    fetchRecentQueries();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    setLoading(true);
    setCurrentResponse(null);

    try {
      const apiUrl = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/query-news`;
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ query: query.trim() }),
      });

      if (!response.ok) {
        throw new Error('Failed to process query');
      }

      const result = await response.json();
      setCurrentResponse(result);
      setQuery('');
      fetchRecentQueries();
    } catch (error) {
      console.error('Error processing query:', error);
      alert('Failed to process query. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const suggestedQueries = [
    'What are the latest trends in tech stocks?',
    'Summarize recent crypto market movements',
    'What companies reported positive earnings?',
    'Any bearish news about major banks?',
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-900 mb-2">AI Query Assistant</h1>
        <p className="text-gray-600">Ask questions about financial news and get AI-powered insights</p>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-8">
        <form onSubmit={handleSubmit} className="mb-6">
          <div className="relative">
            <textarea
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Ask anything about financial news..."
              rows={3}
              className="w-full px-4 py-3 pr-12 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
              disabled={loading}
            />
            <button
              type="submit"
              disabled={loading || !query.trim()}
              className="absolute bottom-3 right-3 p-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <Loader className="w-5 h-5 animate-spin" />
              ) : (
                <Send className="w-5 h-5" />
              )}
            </button>
          </div>
        </form>

        {!currentResponse && !loading && (
          <div>
            <p className="text-sm font-medium text-gray-700 mb-3">Suggested queries:</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {suggestedQueries.map((suggested, idx) => (
                <button
                  key={idx}
                  onClick={() => setQuery(suggested)}
                  className="text-left px-4 py-2 bg-gray-50 hover:bg-gray-100 rounded-lg text-sm text-gray-700 transition-colors"
                >
                  {suggested}
                </button>
              ))}
            </div>
          </div>
        )}

        {currentResponse && (
          <div className="border-t pt-6">
            <div className="flex items-start gap-3 mb-4">
              <MessageSquare className="w-6 h-6 text-blue-600 flex-shrink-0 mt-1" />
              <div className="flex-1">
                <p className="font-medium text-gray-900 mb-2">{currentResponse.query_text}</p>
                <div className="bg-blue-50 rounded-lg p-4">
                  <p className="text-gray-800 whitespace-pre-wrap">{currentResponse.response}</p>
                </div>
                {currentResponse.relevant_articles.length > 0 && (
                  <div className="mt-3">
                    <p className="text-sm text-gray-600">
                      Based on {currentResponse.relevant_articles.length} relevant article(s)
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {recentQueries.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Recent Queries</h2>
          <div className="space-y-4">
            {recentQueries.map((item) => (
              <div key={item.id} className="border-b pb-4 last:border-b-0 last:pb-0">
                <div className="flex items-start justify-between mb-2">
                  <p className="font-medium text-gray-900">{item.query_text}</p>
                  <div className="flex items-center gap-1 text-sm text-gray-500">
                    <Clock className="w-4 h-4" />
                    {formatDate(item.created_at)}
                  </div>
                </div>
                <p className="text-sm text-gray-700 line-clamp-2">{item.response}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
