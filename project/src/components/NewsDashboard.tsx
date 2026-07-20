import { useEffect, useState } from 'react';
import { RefreshCw, Filter, Plus } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { ArticleWithAnalysis } from '../lib/types';
import { NewsCard } from './NewsCard';
import { AddArticleModal } from './AddArticleModal';

export function NewsDashboard() {
  const [articles, setArticles] = useState<ArticleWithAnalysis[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [showAddModal, setShowAddModal] = useState(false);

  const categories = ['all', 'stocks', 'crypto', 'forex', 'commodities', 'economy', 'earnings'];

  const fetchArticles = async () => {
    setLoading(true);
    try {
      let query = supabase
        .from('news_articles')
        .select('*, analysis:news_analysis(*)')
        .order('published_at', { ascending: false })
        .limit(50);

      if (selectedCategory !== 'all') {
        query = query.eq('category', selectedCategory);
      }

      const { data, error } = await query;

      if (error) throw error;

      const articlesWithAnalysis: ArticleWithAnalysis[] = data.map((article) => ({
        ...article,
        analysis: Array.isArray(article.analysis) && article.analysis.length > 0
          ? article.analysis[0]
          : undefined,
      }));

      setArticles(articlesWithAnalysis);
    } catch (error) {
      console.error('Error fetching articles:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchArticles();
  }, [selectedCategory]);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-4xl font-bold text-gray-900">Financial News Analysis</h1>
          <div className="flex gap-3">
            <button
              onClick={() => setShowAddModal(true)}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Plus className="w-5 h-5" />
              Add News
            </button>
            <button
              onClick={fetchArticles}
              className="flex items-center gap-2 px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition-colors"
            >
              <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
          </div>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <Filter className="w-5 h-5 text-gray-600" />
          <span className="text-sm font-medium text-gray-700">Filter by category:</span>
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                selectedCategory === category
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {category.charAt(0).toUpperCase() + category.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <RefreshCw className="w-8 h-8 animate-spin text-blue-600" />
        </div>
      ) : articles.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-gray-600 text-lg">No articles found. Add your first news article to get started!</p>
        </div>
      ) : (
        <div className="grid gap-6">
          {articles.map((article) => (
            <NewsCard key={article.id} article={article} />
          ))}
        </div>
      )}

      {showAddModal && (
        <AddArticleModal
          onClose={() => setShowAddModal(false)}
          onSuccess={() => {
            setShowAddModal(false);
            fetchArticles();
          }}
        />
      )}
    </div>
  );
}
