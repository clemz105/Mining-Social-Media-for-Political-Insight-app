// src/components/SentimentList.js
import React, { useEffect, useState } from 'react';
import axios from 'axios';

const SentimentList = () => {
  const [sentiments, setSentiments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSentiments = async () => {
      try {
        const response = await axios.get('http://localhost:5000/api/sentiments');
        setSentiments(response.data);
      } catch (error) {
        console.error('Error fetching sentiments:', error);
      }
      setLoading(false);
    };

    fetchSentiments();
  }, []);

  return (
    <div className="container mt-4">
      <h2 className="mb-4">Sentiment Results</h2>
      {loading ? (
        <p>Loading sentiments...</p>
      ) : (
        <table className="table table-bordered">
          <thead>
            <tr>
              <th>Content</th>
              <th>Platform</th>
              <th>Predicted Sentiment</th>
              <th>Timestamp</th>
            </tr>
          </thead>
          <tbody>
            {sentiments.map((item, index) => (
              <tr key={index}>
                <td>{item.content}</td>
                <td>{item.platform}</td>
                <td>{item.sentiment}</td>
                <td>{new Date(item.timestamp).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default SentimentList;
