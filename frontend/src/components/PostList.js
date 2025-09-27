// src/components/PostList.js
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';
import './PostList.css'; 

const PostList = () => {
  const [posts, setPosts] = useState([]);

  // Fetch all posts
  const fetchPosts = async () => {
    try {
      const response = await api.get('/posts');
      setPosts(response.data);
    } catch (error) {
      console.error('Error fetching posts:', error);
    }
  };

  // Delete a post
  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this post?')) return;
    try {
      await api.delete(`/posts/${id}`);
      setPosts(posts.filter((post) => post.id !== id));
    } catch (error) {
      console.error('Error deleting post:', error);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, []);

   return (
    <div className="post-list-container">
      <h2 className="post-list-header">Social Media Posts</h2>
      <table className="post-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Platform</th>
            <th>Content</th>
            <th>Date</th>
            <th>Likes</th>
            <th>Shares</th>
            <th>User</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {posts.length === 0 ? (
            <tr><td colSpan="8" className="no-posts-message">No posts available</td></tr>
          ) : (
            posts.map((post) => (
              <tr key={post.id}>
                <td>{post.id}</td>
                <td>{post.platform}</td>
                <td>{post.content}</td>
                <td>{new Date(post.date).toLocaleString()}</td>
                <td>{post.likes}</td>
                <td>{post.shares}</td>
                <td>{post.user}</td>
                <td className="action-buttons">
                  <Link to={`/edit/${post.id}`} className="btn btn-sm btn-edit mx-1">Edit</Link>
                  <button onClick={() => handleDelete(post.id)} className="btn btn-sm btn-delete mx-1">Delete</button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
};

export default PostList;
