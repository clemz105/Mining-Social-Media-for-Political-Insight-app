// src/components/PredictionResult.js
import React, { useState } from 'react';
// import PredictionForm from './PredictionForm';
import axios from 'axios';

const PredictionResult = () => {
  const [content, setContent] = useState('');
  const [prediction, setPrediction] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handlePredict = async (e) => {
    e.preventDefault();
    setLoading(true);
    setPrediction('');
    setError('');

    try {
      const response = await axios.post('http://localhost:5000/api/predict', {
        content
      });
      setPrediction(response.data.predicted_sentiment);
    } catch (err) {
      setError('Failed to get prediction. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mt-5">
      <h3 className="mb-3 text-center">Predict Sentiment of a Post</h3>
      <form onSubmit={handlePredict}>
        <div className="form-group mb-3">
          <textarea
            className="form-control"
            placeholder="Enter political post content..."
            rows="4"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            required
          />
        </div>
        {/* <PredictionForm onPrediction={setResult} /> */}
        <button className="btn btn-primary w-100" type="submit" disabled={loading}>
          {loading ? 'Predicting...' : 'Predict Sentiment'}
        </button>
      </form>

      {prediction && (
        <div className="alert alert-success mt-4 text-center">
          <strong>Predicted Sentiment:</strong> {prediction.toUpperCase()}
        </div>
      )}

      {error && (
        <div className="alert alert-danger mt-4 text-center">
          {error}
        </div>
      )}
    </div>
  );
};

export default PredictionResult;
