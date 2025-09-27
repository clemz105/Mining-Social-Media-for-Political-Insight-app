import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import SearchBar from '../components/SearchBar';
import SentimentChart from '../components/SentimentChart';
import TrendGraph from '../components/TrendGraph';
import WordCloud from '../components/WordCloud';
import { analyzeTrends, predictOutcome, getHistory, checkAuth } from '../api';

const Dashboard = () => {
  const [posts, setPosts] = useState([]);
  const [sentiments, setSentiments] = useState([]);
  const [history, setHistory] = useState(null);
  const [prediction, setPrediction] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const verifyAuth = async () => {
      try {
        await checkAuth();
      } catch (err) {
        navigate('/login');
      }
    };
    verifyAuth();
  }, [navigate]);

  const handleSearch = async (platform, query, limit) => {
    setLoading(true);
    setError(null);
    try {
      const result = await analyzeTrends(platform, query, limit);
      setPosts(result.posts);
      setSentiments(result.posts.map(p => p.sentiment));
      const historyData = await getHistory(query);
      setHistory(historyData);
      setPrediction(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handlePredict = async (candidate, days) => {
    setLoading(true);
    setError(null);
    try {
      const result = await predictOutcome(candidate, days);
      setPrediction(result.prediction);
      const historyData = await getHistory(candidate);
      setHistory(historyData);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-center mb-8">Political Opinion Trends & Electoral Predictions</h1>
      
      <div className="mb-8">
        <SearchBar onSearch={handleSearch} onPredict={handlePredict} />
      </div>

      {loading && (
        <div className="text-center py-8">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-500"></div>
          <p className="mt-2">Loading data...</p>
        </div>
      )}

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}

      {prediction && (
        <div className="bg-white p-6 rounded-lg shadow-md mb-8">
          <h2 className="text-2xl font-semibold mb-4">Prediction Results for {prediction.candidate}</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-blue-50 p-4 rounded-lg">
              <h3 className="text-lg font-medium text-blue-800">Predicted Votes</h3>
              <p className="text-3xl font-bold">{prediction.predicted_votes.toLocaleString()}</p>
            </div>
            <div className="bg-purple-50 p-4 rounded-lg">
              <h3 className="text-lg font-medium text-purple-800">Average Sentiment</h3>
              <p className="text-3xl font-bold">{prediction.average_sentiment.toFixed(2)}</p>
            </div>
            <div className={`p-4 rounded-lg ${
              prediction.confidence > 0.7 ? 'bg-green-50' : 
              prediction.confidence > 0.4 ? 'bg-yellow-50' : 'bg-red-50'
            }`}>
              <h3 className="text-lg font-medium">Confidence</h3>
              <p className="text-3xl font-bold">{(prediction.confidence * 100).toFixed(0)}%</p>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        <div>
          <SentimentChart data={sentiments} />
        </div>
        <div>
          <WordCloud posts={posts} />
        </div>
      </div>

      <div className="mb-8">
        <TrendGraph history={history} />
      </div>

      {posts.length > 0 && (
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-xl font-semibold mb-4">Recent Posts</h2>
          <div className="space-y-4">
            {posts.slice(0, 5).map((post, index) => (
              <div key={index} className="border-b pb-4 last:border-0 last:pb-0">
                <p className="text-gray-700 mb-2">{post.content}</p>
                <div className="flex justify-between text-sm text-gray-500">
                  <span>Sentiment: {post.sentiment.polarity.toFixed(2)}</span>
                  <span>{post.metadata.user} • {post.metadata.date}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;