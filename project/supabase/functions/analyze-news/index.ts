import { createClient } from 'npm:@supabase/supabase-js@2.57.4';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Client-Info, Apikey',
};

interface AnalysisRequest {
  article_id: string;
}

interface Article {
  id: string;
  title: string;
  content: string;
  category: string;
  tickers: string[];
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const { article_id }: AnalysisRequest = await req.json();

    const { data: article, error: fetchError } = await supabase
      .from('news_articles')
      .select('*')
      .eq('id', article_id)
      .single();

    if (fetchError || !article) {
      throw new Error('Article not found');
    }

    const analysis = analyzeArticle(article as Article);

    const { data: savedAnalysis, error: insertError } = await supabase
      .from('news_analysis')
      .insert({
        article_id: article.id,
        sentiment: analysis.sentiment,
        sentiment_score: analysis.sentiment_score,
        key_entities: analysis.key_entities,
        summary: analysis.summary,
        key_insights: analysis.key_insights,
        market_impact: analysis.market_impact,
      })
      .select()
      .single();

    if (insertError) {
      throw insertError;
    }

    return new Response(
      JSON.stringify({ success: true, analysis: savedAnalysis }),
      {
        headers: {
          ...corsHeaders,
          'Content-Type': 'application/json',
        },
      }
    );
  } catch (error) {
    console.error('Error analyzing article:', error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : 'Unknown error' }),
      {
        status: 500,
        headers: {
          ...corsHeaders,
          'Content-Type': 'application/json',
        },
      }
    );
  }
});

function analyzeArticle(article: Article) {
  const content = article.content.toLowerCase();
  const title = article.title.toLowerCase();
  const fullText = `${title} ${content}`;

  const positiveWords = ['surge', 'gains', 'profit', 'growth', 'success', 'breakthrough', 'rally', 'soar', 'record', 'beat', 'exceed', 'positive', 'boost', 'rise', 'increase', 'strong', 'bullish'];
  const negativeWords = ['fall', 'loss', 'decline', 'crash', 'drop', 'plunge', 'weak', 'miss', 'concern', 'worry', 'risk', 'threat', 'bearish', 'downturn', 'recession', 'layoff', 'cut'];

  let positiveCount = 0;
  let negativeCount = 0;

  positiveWords.forEach(word => {
    const regex = new RegExp(`\\b${word}\\b`, 'gi');
    positiveCount += (fullText.match(regex) || []).length;
  });

  negativeWords.forEach(word => {
    const regex = new RegExp(`\\b${word}\\b`, 'gi');
    negativeCount += (fullText.match(regex) || []).length;
  });

  const totalSentimentWords = positiveCount + negativeCount;
  let sentiment: 'positive' | 'negative' | 'neutral';
  let sentimentScore: number;

  if (totalSentimentWords === 0) {
    sentiment = 'neutral';
    sentimentScore = 0;
  } else {
    sentimentScore = (positiveCount - negativeCount) / totalSentimentWords;
    if (sentimentScore > 0.2) {
      sentiment = 'positive';
    } else if (sentimentScore < -0.2) {
      sentiment = 'negative';
    } else {
      sentiment = 'neutral';
    }
  }

  const sentences = content.split(/[.!?]+/).filter(s => s.trim().length > 20);
  const summary = sentences.slice(0, 3).join('. ').trim() + '.';

  const companies = extractEntities(fullText, ['apple', 'microsoft', 'google', 'amazon', 'meta', 'tesla', 'nvidia', 'netflix', 'intel', 'amd']);
  const keyInsights: string[] = [];

  if (article.tickers.length > 0) {
    keyInsights.push(`Article mentions ${article.tickers.length} ticker(s): ${article.tickers.join(', ')}`);
  }

  if (sentiment === 'positive') {
    keyInsights.push('Overall positive market sentiment detected');
  } else if (sentiment === 'negative') {
    keyInsights.push('Cautionary signals present in the analysis');
  }

  if (companies.length > 0) {
    keyInsights.push(`Key companies mentioned: ${companies.slice(0, 3).join(', ')}`);
  }

  const marketImpact = generateMarketImpact(sentiment, article.category, companies);

  return {
    sentiment,
    sentiment_score: Number(sentimentScore.toFixed(2)),
    key_entities: {
      companies,
      people: [],
      locations: [],
    },
    summary,
    key_insights: keyInsights,
    market_impact: marketImpact,
  };
}

function extractEntities(text: string, entities: string[]): string[] {
  const found: string[] = [];
  entities.forEach(entity => {
    if (text.includes(entity)) {
      found.push(entity.charAt(0).toUpperCase() + entity.slice(1));
    }
  });
  return found;
}

function generateMarketImpact(sentiment: string, category: string, companies: string[]): string {
  const impacts = {
    positive: [
      `This ${category} news could drive increased investor confidence.`,
      `Market participants may view this positively, potentially leading to upward price movement.`,
      `The positive sentiment could attract more investment in this sector.`,
    ],
    negative: [
      `This development may create selling pressure in the ${category} sector.`,
      `Investors should monitor this situation as it could impact market valuations.`,
      `The negative sentiment may lead to cautious positioning by market participants.`,
    ],
    neutral: [
      `This news is likely to have a limited immediate impact on market direction.`,
      `Market participants will likely await further developments before reacting.`,
      `The ${category} sector may see mixed reactions to this information.`,
    ],
  };

  const baseImpact = impacts[sentiment as keyof typeof impacts][0];
  const companyNote = companies.length > 0 
    ? ` ${companies[0]} and related companies may see increased trading activity.`
    : '';

  return baseImpact + companyNote;
}
