// src/App.js
// import React from 'react';
// import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

// import Navbar from './components/Navbar';
// import PostList from './components/PostList';
// import PostForm from './components/PostForm';
// import SentimentList from './components/SentimentList';
// import PredictionForm from './components/PredictionForm';
// import SentimentChart from './components/SentimentChart';
// import Dashboard from './components/Dashboard'; // Assuming you have a Dashboard component

// function App() {
//   return (
//     <Router>
//       <Navbar />
//       <div className="container mt-4">
//         <Routes>
//           <Route path="/" element={<Dashboard />} />
//           <Route path="/posts" element={<PostList />} />
//           <Route path="/create" element={<PostForm />} />
//           <Route path="/edit/:id" element={<PostForm />} />
//           <Route path="/sentiment" element={<SentimentList />} />
//           <Route path="/predict" element={<PredictionForm />} />
//           <Route path="/chart" element={<SentimentChart />} />
//         </Routes>
//       </div>
//     </Router>
//   );
// }

// export default App;





// src/App.js
import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';

import PostList from './components/PostList';
import PostForm from './components/PostForm';
import PredictionResult from './components/PredictionResult';
import SentimentChart from './components/SentimentChart';

const App = () => {
  return (
    <Router>
      <nav className="navbar navbar-expand-lg navbar-dark bg-dark px-4">
        <Link className="navbar-brand" to="/">Political Post Analyzer</Link>
        <div className="collapse navbar-collapse">
          <ul className="navbar-nav ms-auto">
            <li className="nav-item">
              <Link className="nav-link" to="/">Posts</Link>
            </li>
            <li className="nav-item">
              <Link className="nav-link" to="/create">Create Post</Link>
            </li>
            <li className="nav-item">
              <Link className="nav-link" to="/predict">Predict Sentiment</Link>
            </li>
            <li className="nav-item">
              <Link className="nav-link" to="/chart">View Chart</Link>
            </li>
          </ul>
        </div>
      </nav>

      <main className="container py-4">
        <Routes>
          <Route path="/" element={<PostList />} />
          <Route path="/create" element={<PostForm />} />
          <Route path="/edit/:id" element={<PostForm />} />
          <Route path="/predict" element={<PredictionResult />} />
          <Route path="/chart" element={<SentimentChart />} />
        </Routes>
      </main>
    </Router>
  );
};

export default App;
