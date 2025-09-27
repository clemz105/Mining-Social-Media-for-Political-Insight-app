// src/components/PredictionForm.js
import React, { useState } from 'react';
import axios from 'axios';

const PredictionForm = ({ onPrediction }) => {
  const [content, setContent] = useState('');
  const [platform, setPlatform] = useState('twitter');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async e => {
    e.preventDefault();
    if (!content) return;

    setLoading(true);
    try {
      const response = await axios.post('http://localhost:5000/api/predict', {
        content,
        platform,
      });
      onPrediction(response.data);
    } catch (error) {
      console.error('Prediction error:', error);
      alert('Error making prediction');
    }
    setLoading(false);
  };

  return (
    <form onSubmit={handleSubmit} className="mb-4">
      <div className="mb-3">
        <label className="form-label">Platform</label>
        <select
          className="form-select"
          value={platform}
          onChange={e => setPlatform(e.target.value)}
        >
          <option value="twitter">Twitter</option>
          <option value="facebook">Facebook</option>
          <option value="instagram">Instagram</option>
        </select>
      </div>
      <div className="mb-3">
        <label className="form-label">Content</label>
        <textarea
          className="form-control"
          rows="4"
          value={content}
          onChange={e => setContent(e.target.value)}
          placeholder="Paste or write political post content here..."
        ></textarea>
      </div>
      <button type="submit" className="btn btn-primary" disabled={loading}>
        {loading ? 'Analyzing...' : 'Predict Sentiment'}
      </button>
    </form>
  );
};

export default PredictionForm;
