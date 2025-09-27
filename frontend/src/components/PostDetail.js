import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import './PostDetail.css';

const PostDetail = ({ id }) => {
  const [post, setPost] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    axios.get(`http://localhost:5000/api/posts/${id}`)
      .then(res => setPost(res.data))
      .catch(err => setError('Failed to fetch post details.'));
  }, [id]);

  if (error) {
    return <p className="error-message">{error}</p>;
  }

  if (!post) {
    return <p className="loading-message">Loading post details...</p>;
  }

  const getSentimentClass = () => {
    if (post.sentiment) {
      if (post.sentiment.toLowerCase().includes('positive')) return 'sentiment-positive';
      if (post.sentiment.toLowerCase().includes('negative')) return 'sentiment-negative';
      return 'sentiment-neutral';
    }
    return '';
  };

  return (
    <div className="post-detail-container">
      <h2 className="post-header">Post from {post.platform}</h2>
      
      <div className="post-meta">
        <div className="post-meta-item">
          <strong>User</strong>
          {post.user}
        </div>
        <div className="post-meta-item">
          <strong>Date</strong>
          {new Date(post.date).toLocaleString()}
        </div>
        <div className="post-meta-item">
          <strong>Likes</strong>
          {post.likes}
        </div>
        <div className="post-meta-item">
          <strong>Shares</strong>
          {post.shares}
        </div>
      </div>

      <div className="post-content">
        <p>{post.content}</p>
      </div>

      <div className="post-meta">
        <div className="post-meta-item">
          <strong>Sentiment</strong>
          <span className={getSentimentClass()}>{post.sentiment}</span>
        </div>
        <div className="post-meta-item">
          <strong>Polarity</strong>
          {post.polarity}
        </div>
      </div>

      <div className="actions">
        <Link to={`/edit/${post.id}`} className="action-link">Edit</Link>
        <Link to="/" className="action-link">Back to List</Link>
      </div>
    </div>
  );
};

export default PostDetail;