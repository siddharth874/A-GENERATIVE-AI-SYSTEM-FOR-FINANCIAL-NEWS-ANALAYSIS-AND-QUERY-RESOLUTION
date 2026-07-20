import { TrendingUp, TrendingDown, Minus, ExternalLink, Calendar, Building2 } from 'lucide-react';
import { ArticleWithAnalysis } from '../lib/types';

interface NewsCardProps {
  article: ArticleWithAnalysis;
}

export function NewsCard({ article }: NewsCardProps) {
  const getSentimentIcon = (sentiment: string) => {
    switch (sentiment) {
      case 'positive':
        return <TrendingUp className="w-5 h-5 text-green-600" />;
      case 'negative':
        return <TrendingDown className="w-5 h-5 text-red-600" />;
      default:
        return <Minus className="w-5 h-5 text-gray-600" />;
    }
  };

  const getSentimentColor = (sentiment: string) => {
    switch (sentiment) {
      case 'positive':
        return 'bg-green-50 border-green-200';
      case 'negative':
        return 'bg-red-50 border-red-200';
      default:
        return 'bg-gray-50 border-gray-200';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className={`border rounded-lg p-6 transition-all hover:shadow-lg ${article.analysis ? getSentimentColor(article.analysis.sentiment) : 'bg-white border-gray-200'}`}>
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <span className="px-3 py-1 bg-blue-100 text-blue-800 text-xs font-semibold rounded-full">
              {article.category}
            </span>
            {article.analysis && (
              <div className="flex items-center gap-1">
                {getSentimentIcon(article.analysis.sentiment)}
                <span className="text-sm font-medium capitalize">{article.analysis.sentiment}</span>
              </div>
            )}
          </div>
          <h3 className="text-xl font-bold text-gray-900 mb-2">{article.title}</h3>
          <div className="flex items-center gap-4 text-sm text-gray-600 mb-3">
            <div className="flex items-center gap-1">
              <Building2 className="w-4 h-4" />
              <span>{article.source}</span>
            </div>
            <div className="flex items-center gap-1">
              <Calendar className="w-4 h-4" />
              <span>{formatDate(article.published_at)}</span>
            </div>
          </div>
        </div>
      </div>

      {article.tickers.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-3">
          {article.tickers.map((ticker) => (
            <span key={ticker} className="px-2 py-1 bg-gray-200 text-gray-800 text-xs font-mono rounded">
              ${ticker}
            </span>
          ))}
        </div>
      )}

      <p className="text-gray-700 mb-4 line-clamp-3">{article.content}</p>

      {article.analysis && (
        <div className="border-t pt-4 mt-4">
          <h4 className="font-semibold text-gray-900 mb-2">AI Analysis</h4>
          <p className="text-sm text-gray-700 mb-3">{article.analysis.summary}</p>

          {article.analysis.key_insights.length > 0 && (
            <div className="mb-3">
              <p className="text-sm font-medium text-gray-900 mb-1">Key Insights:</p>
              <ul className="list-disc list-inside space-y-1">
                {article.analysis.key_insights.map((insight, idx) => (
                  <li key={idx} className="text-sm text-gray-700">{insight}</li>
                ))}
              </ul>
            </div>
          )}

          {article.analysis.market_impact && (
            <div className="bg-white bg-opacity-50 rounded p-3">
              <p className="text-sm font-medium text-gray-900 mb-1">Market Impact:</p>
              <p className="text-sm text-gray-700">{article.analysis.market_impact}</p>
            </div>
          )}
        </div>
      )}

      {article.url && (
        <a
          href={article.url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-sm text-blue-600 hover:text-blue-800 mt-3"
        >
          Read full article <ExternalLink className="w-4 h-4" />
        </a>
      )}
    </div>
  );
}
