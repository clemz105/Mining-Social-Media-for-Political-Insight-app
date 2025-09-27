// frontend/src/components/Dashboard.js
import React from 'react';
import { Link } from 'react-router-dom';

function Dashboard() {
  return (
    <div className="dashboard">
      <h1>Welcome to the Political Sentiment Analyzer</h1>
      <p>
        This tool helps you create, analyze, and visualize political social media content based on sentiment.
      </p>
      <div className="dashboard-links">
        <Link to="/create" className="btn">Create New Post</Link>
        <Link to="/" className="btn">View All Posts</Link>
        <Link to="/chart" className="btn">View Sentiment Chart</Link>
      </div>
    </div>
  );
}

export default Dashboard;
