// src/components/PostForm.js
import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../api';

const PostForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const [formData, setFormData] = useState({
    platform: '',
    content: '',
    date: '',
    likes: 0,
    shares: 0,
    user: '',
  });

  useEffect(() => {
    if (isEdit) {
      api.get(`/posts/${id}`)
        .then(res => setFormData(res.data))
        .catch(err => console.error('Error fetching post:', err));
    }
  }, [id, isEdit]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'likes' || name === 'shares' ? Number(value) : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (isEdit) {
        await api.put(`/posts/${id}`, formData);
        alert('Post updated successfully');
      } else {
        await api.post('/posts', formData);
        alert('Post created successfully');
      }
      navigate('/');
    } catch (error) {
      console.error('Error submitting post:', error);
      alert('An error occurred. Check console for details.');
    }
  };

  return (
    <div className="post-form-container">
      <style>
        {`
          .post-form-container {
            max-width: 800px;
            margin: 2rem auto;
            padding: 2rem;
            background: #fff;
            border-radius: 8px;
            box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
          }

          .post-form-container h2 {
            color: #2c3e50;
            margin-bottom: 1.5rem;
            font-size: 1.8rem;
            font-weight: 600;
            text-align: center;
            padding-bottom: 0.5rem;
            border-bottom: 2px solid #f0f2f5;
          }

          .post-form-container label {
            display: block;
            margin-bottom: 0.5rem;
            font-weight: 500;
            color: #4a5568;
          }

          .post-form-container .form-control {
            width: 100%;
            padding: 0.75rem 1rem;
            font-size: 1rem;
            border: 1px solid #e2e8f0;
            border-radius: 6px;
            transition: all 0.3s ease;
            background-color: #f8fafc;
          }

          .post-form-container .form-control:focus {
            outline: none;
            border-color: #4299e1;
            box-shadow: 0 0 0 3px rgba(66, 153, 225, 0.2);
            background-color: #fff;
          }

          .post-form-container textarea.form-control {
            min-height: 120px;
            resize: vertical;
          }

          .post-form-container .mb-3 {
            margin-bottom: 1.5rem;
          }

          .post-form-container button[type="submit"] {
            display: block;
            width: 100%;
            padding: 0.75rem;
            font-size: 1rem;
            font-weight: 600;
            color: #fff;
            background: linear-gradient(135deg, #48bb78 0%, #38a169 100%);
            border: none;
            border-radius: 6px;
            cursor: pointer;
            transition: all 0.3s ease;
            margin-top: 1rem;
          }

          .post-form-container button[type="submit"]:hover {
            transform: translateY(-2px);
            box-shadow: 0 4px 12px rgba(72, 187, 120, 0.2);
          }

          .post-form-container button[type="submit"]:active {
            transform: translateY(0);
          }

          @media (max-width: 768px) {
            .post-form-container {
              padding: 1.5rem;
              margin: 1rem;
            }
          }
        `}
      </style>

      <h2>{isEdit ? 'Edit Post' : 'Create New Post'}</h2>
      <form onSubmit={handleSubmit}>
        <div className="mb-3">
          <label>Platform</label>
          <input
            type="text"
            className="form-control"
            name="platform"
            value={formData.platform}
            onChange={handleChange}
            required
          />
        </div>

        <div className="mb-3">
          <label>Content</label>
          <textarea
            className="form-control"
            name="content"
            rows="5"
            value={formData.content}
            onChange={handleChange}
            required
          ></textarea>
        </div>

        <div className="mb-3">
          <label>Date</label>
          <input
            type="datetime-local"
            className="form-control"
            name="date"
            value={formData.date}
            onChange={handleChange}
            required
          />
        </div>

        <div className="mb-3">
          <label>Likes</label>
          <input
            type="number"
            className="form-control"
            name="likes"
            value={formData.likes}
            onChange={handleChange}
            min="0"
          />
        </div>

        <div className="mb-3">
          <label>Shares</label>
          <input
            type="number"
            className="form-control"
            name="shares"
            value={formData.shares}
            onChange={handleChange}
            min="0"
          />
        </div>

        <div className="mb-3">
          <label>User</label>
          <input
            type="text"
            className="form-control"
            name="user"
            value={formData.user}
            onChange={handleChange}
            required
          />
        </div>

        <button type="submit" className="btn btn-success">
          {isEdit ? 'Update Post' : 'Create Post'}
        </button>
      </form>
    </div>
  );
};

export default PostForm;