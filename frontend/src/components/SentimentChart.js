// frontend/src/components/SentimentChart.js
// import React, { useEffect, useState } from 'react';
// import axios from 'axios';
// import {
//   LineChart, Line, CartesianGrid, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer
// } from 'recharts';

// function SentimentChart() {
//   const [chartData, setChartData] = useState([]);
//   const [error, setError] = useState('');

//   useEffect(() => {
//     axios.get('http://localhost:5000/api/trends')
//       .then(res => setChartData(res.data))
//       .catch(err => setError('Failed to fetch sentiment trends.'));
//   }, []);

//   return (
//     <div className="chart-container">
//       <h2>Sentiment Trend Analysis</h2>
//       {error && <p className="error">{error}</p>}
//       {chartData.length === 0 ? (
//         <p>Loading chart...</p>
//       ) : (
//         <ResponsiveContainer width="100%" height={400}>
//           <LineChart data={chartData}>
//             <CartesianGrid stroke="#ccc" />
//             <XAxis dataKey="date" />
//             <YAxis />
//             <Tooltip />
//             <Legend />
//             <Line type="monotone" dataKey="positive" stroke="#00C49F" name="Positive" />
//             <Line type="monotone" dataKey="negative" stroke="#FF8042" name="Negative" />
//             <Line type="monotone" dataKey="neutral" stroke="#8884d8" name="Neutral" />
//           </LineChart>
//         </ResponsiveContainer>
//       )}
//     </div>
//   );
// }

// export default SentimentChart;




// src/components/SentimentChart.js
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';

const COLORS = ['#0088FE', '#00C49F', '#FF8042'];

const SentimentChart = () => {
  const [sentiments, setSentiments] = useState([]);

  useEffect(() => {
    const fetchSentiments = async () => {
      try {
        const response = await axios.get('http://localhost:5000/api/sentiments');
        const sentimentCounts = {
          positive: 0,
          negative: 0,
          neutral: 0
        };

        response.data.forEach(post => {
          if (post.sentiment in sentimentCounts) {
            sentimentCounts[post.sentiment]++;
          }
        });

        const chartData = Object.keys(sentimentCounts).map(key => ({
          name: key.charAt(0).toUpperCase() + key.slice(1),
          value: sentimentCounts[key]
        }));

        setSentiments(chartData);
      } catch (error) {
        console.error('Error fetching sentiment data:', error);
      }
    };

    fetchSentiments();
  }, []);

  return (
    <div className="container mt-5">
      <h2 className="mb-4 text-center">Sentiment Analysis Chart</h2>
      <ResponsiveContainer width="100%" height={400}>
        <PieChart>
          <Pie
            data={sentiments}
            dataKey="value"
            nameKey="name"
            cx="50%"
            cy="50%"
            outerRadius={150}
            label
          >
            {sentiments.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip />
          <Legend verticalAlign="bottom" height={36}/>
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
};

export default SentimentChart;
