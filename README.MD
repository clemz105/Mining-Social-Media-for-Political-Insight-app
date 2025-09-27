## backend/requirements.txt
Flask
flask-cors
snscrape
textblob
scikit-learn
numpy
SQLAlchemy
mysql-connector-python





Here are the essential SQL queries for your implemented database schema, covering CRUD operations, analytics, and data retrieval:

### 1. **Basic CRUD Operations**

#### SocialMediaPost Table
```sql
-- Create a new post
INSERT INTO social_media_posts (platform, content, date, likes, shares, user)
VALUES ('twitter', 'Sample political content', '2023-10-15 14:30:00', 42, 12, 'user123');

-- Read posts with pagination
SELECT * FROM social_media_posts ORDER BY date DESC LIMIT 10 OFFSET 0;

-- Update a post
UPDATE social_media_posts SET likes = 50 WHERE id = 1;

-- Delete a post
DELETE FROM social_media_posts WHERE id = 1;
```

#### SentimentAnalysis Table
```sql
-- Create sentiment analysis
INSERT INTO sentiment_analysis (post_id, polarity, subjectivity, sentiment)
VALUES (1, 0.75, 0.6, '{"assessments": [(["positive"], 0.8, 0.75, None)]}');

-- Get sentiment with post details
SELECT p.content, s.polarity, s.subjectivity 
FROM social_media_posts p
JOIN sentiment_analysis s ON p.id = s.post_id;
```

#### PredictionResult Table
```sql
-- Store prediction
INSERT INTO prediction_results 
(candidate, prediction_date, prediction_window, predicted_sentiment, predicted_votes, confidence)
VALUES 
('Candidate A', NOW(), 7, 0.65, 1200000, 0.82);

-- Get latest predictions
SELECT * FROM prediction_results 
ORDER BY prediction_date DESC 
LIMIT 5;
```

### 2. **Analytics Queries**

#### Sentiment Trends by Platform
```sql
SELECT 
    p.platform,
    DATE(p.date) AS day,
    AVG(s.polarity) AS avg_sentiment,
    COUNT(*) AS post_count
FROM social_media_posts p
JOIN sentiment_analysis s ON p.id = s.post_id
GROUP BY p.platform, DATE(p.date)
ORDER BY day DESC;
```

#### Candidate Sentiment Over Time
```sql
SELECT 
    DATE(p.date) AS date,
    AVG(s.polarity) AS avg_sentiment,
    COUNT(*) AS mention_count
FROM social_media_posts p
JOIN sentiment_analysis s ON p.id = s.post_id
WHERE p.content LIKE '%Candidate A%'
GROUP BY DATE(p.date)
ORDER BY date;
```

#### Prediction Accuracy Analysis
```sql
SELECT 
    candidate,
    AVG(confidence) AS avg_confidence,
    COUNT(*) AS prediction_count
FROM prediction_results
GROUP BY candidate
ORDER BY avg_confidence DESC;
```

### 3. **Advanced Analytics**

#### Sentiment Correlation with Engagement
```sql
SELECT 
    CASE 
        WHEN polarity > 0.5 THEN 'Positive'
        WHEN polarity < -0.5 THEN 'Negative'
        ELSE 'Neutral'
    END AS sentiment_category,
    AVG(p.likes) AS avg_likes,
    AVG(p.shares) AS avg_shares
FROM social_media_posts p
JOIN sentiment_analysis s ON p.id = s.post_id
GROUP BY sentiment_category;
```

#### Most Influential Users
```sql
SELECT 
    user,
    COUNT(*) AS post_count,
    AVG(s.polarity) AS avg_sentiment,
    SUM(p.likes + p.shares) AS total_engagement
FROM social_media_posts p
JOIN sentiment_analysis s ON p.id = s.post_id
GROUP BY user
ORDER BY total_engagement DESC
LIMIT 10;
```

#### Daily Sentiment Trends for Dashboard
```sql
SELECT 
    DATE(p.date) AS date,
    p.platform,
    AVG(s.polarity) AS avg_sentiment,
    PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY s.polarity) AS median_sentiment,
    COUNT(*) AS post_count
FROM social_media_posts p
JOIN sentiment_analysis s ON p.id = s.post_id
WHERE p.date >= NOW() - INTERVAL 30 DAY
GROUP BY DATE(p.date), p.platform
ORDER BY date DESC;
```

### 4. **SQLAlchemy Equivalent Queries**

For reference, here's how you would execute these in your Flask app:

```python
from models.db_model import SocialMediaPost, SentimentAnalysis, PredictionResult
from database.mysql import db
from sqlalchemy import func, case, text

# Example: Sentiment correlation with engagement
results = db.session.query(
    case(
        (SentimentAnalysis.polarity > 0.5, 'Positive'),
        (SentimentAnalysis.polarity < -0.5, 'Negative'),
        else_='Neutral'
    ).label('sentiment_category'),
    func.avg(SocialMediaPost.likes).label('avg_likes'),
    func.avg(SocialMediaPost.shares).label('avg_shares')
).join(SentimentAnalysis).group_by('sentiment_category').all()
```

### 5. **Index Optimization Suggestions**

Add these to your database migration or initial setup:
```sql
-- For faster sentiment analysis lookups
CREATE INDEX idx_sentiment_post_id ON sentiment_analysis(post_id);

-- For date-based queries
CREATE INDEX idx_posts_date ON social_media_posts(date);

-- For candidate mention searches
CREATE FULLTEXT INDEX idx_content_search ON social_media_posts(content);
```

These queries cover all the essential operations for your political opinion analysis system, from basic data management to advanced analytics for your dashboard visualizations.













# Mining Social Media Data for Political Opinions Trend and Electoral Prediction - Backend Implementation

Here's a complete, well-structured backend implementation for your project:

## 1. `app.py` (Flask entry point)

```python
from flask import Flask
from flask_cors import CORS
from database.mysql import db
from routes.api import api_blueprint

def create_app():
    app = Flask(__name__)
    CORS(app)
    
    # Database configuration
    app.config['SQLALCHEMY_DATABASE_URI'] = 'mysql+pymysql://username:password@localhost/political_trends'
    app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
    
    # Initialize database
    db.init_app(app)
    
    # Register blueprints
    app.register_blueprint(api_blueprint, url_prefix='/api')
    
    return app

if __name__ == '__main__':
    app = create_app()
    with app.app_context():
        db.create_all()  # Create tables if they don't exist
    app.run(debug=True, host='0.0.0.0', port=5000)
```

## 2. `routes/api.py` (API routes)

```python
from flask import Blueprint, request, jsonify
from services.scraper import scrape_social_media
from services.sentiment import analyze_sentiment
from services.predictor import predict_election_outcome
from models.db_model import SocialMediaPost, SentimentAnalysis, PredictionResult
from database.mysql import db
from datetime import datetime
import json

api_blueprint = Blueprint('api', __name__)

@api_blueprint.route('/analyze', methods=['POST'])
def analyze_trends():
    data = request.json
    platform = data.get('platform', 'twitter')
    query = data.get('query', '')
    limit = data.get('limit', 100)
    
    try:
        # Scrape social media
        posts = scrape_social_media(platform, query, limit)
        
        # Analyze sentiment for each post
        analyzed_posts = []
        for post in posts:
            sentiment = analyze_sentiment(post['content'])
            
            # Save to database
            new_post = SocialMediaPost(
                platform=platform,
                content=post['content'],
                date=datetime.strptime(post['date'], '%Y-%m-%d %H:%M:%S'),
                likes=post.get('likes', 0),
                shares=post.get('shares', 0),
                user=post.get('user', 'anonymous')
            )
            db.session.add(new_post)
            db.session.flush()
            
            new_sentiment = SentimentAnalysis(
                post_id=new_post.id,
                polarity=sentiment.polarity,
                subjectivity=sentiment.subjectivity,
                sentiment=json.dumps(sentiment.assessments)
            )
            db.session.add(new_sentiment)
            
            analyzed_posts.append({
                'content': post['content'],
                'sentiment': sentiment._asdict(),
                'metadata': post
            })
        
        db.session.commit()
        
        return jsonify({
            'status': 'success',
            'count': len(analyzed_posts),
            'posts': analyzed_posts
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({
            'status': 'error',
            'message': str(e)
        }), 500

@api_blueprint.route('/predict', methods=['POST'])
def predict():
    data = request.json
    candidate = data.get('candidate', '')
    days = data.get('days', 7)
    
    try:
        prediction = predict_election_outcome(candidate, days)
        
        # Save prediction to database
        new_prediction = PredictionResult(
            candidate=candidate,
            prediction_date=datetime.now(),
            prediction_window=days,
            predicted_sentiment=prediction['average_sentiment'],
            predicted_votes=prediction['predicted_votes'],
            confidence=prediction['confidence']
        )
        db.session.add(new_prediction)
        db.session.commit()
        
        return jsonify({
            'status': 'success',
            'prediction': prediction
        }), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({
            'status': 'error',
            'message': str(e)
        }), 500

@api_blueprint.route('/history/<candidate>', methods=['GET'])
def get_history(candidate):
    try:
        # Get sentiment history
        sentiments = SentimentAnalysis.query\
            .join(SocialMediaPost)\
            .filter(SocialMediaPost.content.like(f'%{candidate}%'))\
            .order_by(SocialMediaPost.date.desc())\
            .limit(100)\
            .all()
        
        # Get prediction history
        predictions = PredictionResult.query\
            .filter_by(candidate=candidate)\
            .order_by(PredictionResult.prediction_date.desc())\
            .limit(10)\
            .all()
            
        return jsonify({
            'status': 'success',
            'sentiments': [{
                'date': s.post.date.isoformat(),
                'polarity': s.polarity,
                'subjectivity': s.subjectivity
            } for s in sentiments],
            'predictions': [{
                'date': p.prediction_date.isoformat(),
                'predicted_votes': p.predicted_votes,
                'confidence': p.confidence
            } for p in predictions]
        }), 200
        
    except Exception as e:
        return jsonify({
            'status': 'error',
            'message': str(e)
        }), 500
```

## 3. `services/scraper.py` (Social media scraping)

```python
import snscrape.modules.twitter as sntwitter
import snscrape.modules.facebook as snfacebook
from datetime import datetime
from typing import List, Dict

def scrape_social_media(platform: str, query: str, limit: int = 100) -> List[Dict]:
    """
    Scrape social media posts based on platform and query
    """
    posts = []
    
    if platform.lower() == 'twitter':
        scraper = sntwitter.TwitterSearchScraper(query)
        for i, tweet in enumerate(scraper.get_items()):
            if i >= limit:
                break
            posts.append({
                'content': tweet.content,
                'date': tweet.date.strftime('%Y-%m-%d %H:%M:%S'),
                'likes': tweet.likeCount,
                'shares': tweet.retweetCount,
                'user': tweet.user.username
            })
    
    elif platform.lower() == 'facebook':
        scraper = snfacebook.FacebookPostScraper(query)
        for i, post in enumerate(scraper.get_items()):
            if i >= limit:
                break
            posts.append({
                'content': post.text,
                'date': post.date.strftime('%Y-%m-%d %H:%M:%S'),
                'likes': post.likes,
                'shares': post.shares,
                'user': post.user
            })
    
    else:
        raise ValueError(f"Unsupported platform: {platform}")
    
    return posts
```

## 4. `services/sentiment.py` (Sentiment analysis)

```python
from textblob import TextBlob
from collections import namedtuple

SentimentResult = namedtuple('SentimentResult', ['polarity', 'subjectivity', 'assessments'])

def analyze_sentiment(text: str) -> SentimentResult:
    """
    Analyze sentiment of text using TextBlob
    Returns polarity (-1 to 1), subjectivity (0 to 1), and assessments
    """
    blob = TextBlob(text)
    return SentimentResult(
        polarity=blob.sentiment.polarity,
        subjectivity=blob.sentiment.subjectivity,
        assessments=blob.sentiment_assessments.assessments
    )
```

## 5. `services/predictor.py` (Prediction logic)

```python
import numpy as np
import pandas as pd
from keras.models import load_model
from sklearn.preprocessing import MinMaxScaler
from datetime import datetime, timedelta
from models.db_model import SocialMediaPost, SentimentAnalysis
from database.mysql import db
import joblib
import os

# Load model and scaler
model_path = os.path.join(os.path.dirname(__file__), 'lstm_model.h5')
scaler_path = os.path.join(os.path.dirname(__file__), 'scaler.pkl')

model = load_model(model_path)
scaler = joblib.load(scaler_path)

def prepare_prediction_data(candidate: str, days: int = 7) -> pd.DataFrame:
    """
    Prepare historical sentiment data for prediction
    """
    # Get sentiment data for the candidate
    sentiments = db.session.query(
        SocialMediaPost.date,
        SentimentAnalysis.polarity
    ).join(SentimentAnalysis)\
     .filter(SocialMediaPost.content.like(f'%{candidate}%'))\
     .order_by(SocialMediaPost.date.asc())\
     .all()
    
    if not sentiments:
        raise ValueError(f"No sentiment data found for candidate: {candidate}")
    
    # Create DataFrame with daily average sentiment
    df = pd.DataFrame([(s.date.date(), s.polarity) for s in sentiments], 
                      columns=['date', 'polarity'])
    daily_avg = df.groupby('date').mean().reset_index()
    
    # Fill missing dates with linear interpolation
    date_range = pd.date_range(start=daily_avg['date'].min(), 
                              end=daily_avg['date'].max())
    daily_avg = daily_avg.set_index('date').reindex(date_range).rename_axis('date').reset_index()
    daily_avg['polarity'] = daily_avg['polarity'].interpolate()
    
    return daily_avg

def predict_election_outcome(candidate: str, days: int = 7) -> dict:
    """
    Predict election outcome based on sentiment trends
    """
    # Prepare data
    data = prepare_prediction_data(candidate)
    scaled_data = scaler.transform(data[['polarity']])
    
    # Prepare sequence for LSTM
    sequence_length = 30  # Should match training sequence length
    if len(scaled_data) < sequence_length:
        raise ValueError(f"Insufficient data for prediction. Need at least {sequence_length} days of data.")
    
    last_sequence = scaled_data[-sequence_length:]
    last_sequence = last_sequence.reshape(1, sequence_length, 1)
    
    # Make predictions
    predictions = []
    current_sequence = last_sequence.copy()
    
    for _ in range(days):
        next_pred = model.predict(current_sequence)
        predictions.append(next_pred[0, 0])
        # Update sequence with new prediction
        current_sequence = np.roll(current_sequence, -1, axis=1)
        current_sequence[0, -1, 0] = next_pred[0, 0]
    
    # Inverse transform predictions
    predictions = scaler.inverse_transform(np.array(predictions).reshape(-1)
    
    # Calculate confidence (based on prediction variance)
    confidence = max(0, min(1, 1 - np.std(predictions) / 2))
    
    # Convert to votes (example conversion - adjust based on your model)
    avg_sentiment = np.mean(predictions)
    predicted_votes = int(1_000_000 * (0.5 + avg_sentiment / 2))  # Example scaling
    
    return {
        'candidate': candidate,
        'predicted_votes': predicted_votes,
        'average_sentiment': float(avg_sentiment),
        'confidence': float(confidence),
        'daily_predictions': [
            {
                'date': (datetime.now() + timedelta(days=i+1)).strftime('%Y-%m-%d'),
                'sentiment': float(predictions[i])
            } for i in range(days)
        ]
    }
```

## 6. `services/lstm_model.py` (LSTM model training)

```python
import pandas as pd
import numpy as np
from keras.models import Sequential
from keras.layers import LSTM, Dense, Dropout
from sklearn.preprocessing import MinMaxScaler
from sklearn.model_selection import train_test_split
import joblib
import requests
from io import StringIO

def download_dataset(url: str = "https://raw.githubusercontent.com/example/political-sentiment-dataset/main/dataset.csv") -> pd.DataFrame:
    """
    Download dataset from GitHub
    """
    response = requests.get(url)
    response.raise_for_status()
    return pd.read_csv(StringIO(response.text))

def preprocess_data(df: pd.DataFrame) -> pd.DataFrame:
    """
    Preprocess data for LSTM training
    """
    # Convert date and sort
    df['date'] = pd.to_datetime(df['date'])
    df = df.sort_values('date')
    
    # Handle missing values
    df['sentiment'] = df['sentiment'].interpolate()
    
    # Normalize sentiment scores
    scaler = MinMaxScaler(feature_range=(0, 1))
    df['sentiment_scaled'] = scaler.fit_transform(df[['sentiment']])
    
    return df, scaler

def create_sequences(data: np.ndarray, sequence_length: int = 30) -> tuple:
    """
    Create input sequences and corresponding targets
    """
    X, y = [], []
    for i in range(len(data) - sequence_length - 1):
        X.append(data[i:(i + sequence_length), 0])
        y.append(data[i + sequence_length, 0])
    return np.array(X), np.array(y)

def build_model(input_shape: tuple) -> Sequential:
    """
    Build LSTM model
    """
    model = Sequential()
    model.add(LSTM(50, return_sequences=True, input_shape=input_shape))
    model.add(Dropout(0.2))
    model.add(LSTM(50, return_sequences=False))
    model.add(Dropout(0.2))
    model.add(Dense(1))
    
    model.compile(optimizer='adam', loss='mean_squared_error')
    return model

def train_model():
    """
    Main function to train and save the LSTM model
    """
    # Download and preprocess data
    df = download_dataset()
    df, scaler = preprocess_data(df)
    
    # Create sequences
    X, y = create_sequences(df[['sentiment_scaled']].values)
    
    # Reshape for LSTM
    X = X.reshape(X.shape[0], X.shape[1], 1)
    
    # Split data
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, shuffle=False)
    
    # Build and train model
    model = build_model((X.shape[1], X.shape[2]))
    model.fit(X_train, y_train, 
              epochs=20, 
              batch_size=32, 
              validation_data=(X_test, y_test))
    
    # Save model and scaler
    model.save('lstm_model.h5')
    joblib.dump(scaler, 'scaler.pkl')
    
    print("Model training complete and saved.")

if __name__ == '__main__':
    train_model()
```

## 7. `models/db_model.py` (Database models)

```python
from database.mysql import db
from datetime import datetime

class SocialMediaPost(db.Model):
    __tablename__ = 'social_media_posts'
    
    id = db.Column(db.Integer, primary_key=True)
    platform = db.Column(db.String(50), nullable=False)
    content = db.Column(db.Text, nullable=False)
    date = db.Column(db.DateTime, nullable=False)
    likes = db.Column(db.Integer, default=0)
    shares = db.Column(db.Integer, default=0)
    user = db.Column(db.String(100))
    
    sentiment = db.relationship('SentimentAnalysis', backref='post', uselist=False)
    
    def __repr__(self):
        return f'<Post {self.id} from {self.platform}>'

class SentimentAnalysis(db.Model):
    __tablename__ = 'sentiment_analysis'
    
    id = db.Column(db.Integer, primary_key=True)
    post_id = db.Column(db.Integer, db.ForeignKey('social_media_posts.id'), unique=True)
    polarity = db.Column(db.Float, nullable=False)
    subjectivity = db.Column(db.Float, nullable=False)
    sentiment = db.Column(db.JSON)  # Stores assessments as JSON
    
    def __repr__(self):
        return f'<Sentiment {self.id} for post {self.post_id}>'

class PredictionResult(db.Model):
    __tablename__ = 'prediction_results'
    
    id = db.Column(db.Integer, primary_key=True)
    candidate = db.Column(db.String(100), nullable=False)
    prediction_date = db.Column(db.DateTime, default=datetime.utcnow)
    prediction_window = db.Column(db.Integer, nullable=False)  # in days
    predicted_sentiment = db.Column(db.Float, nullable=False)
    predicted_votes = db.Column(db.Integer, nullable=False)
    confidence = db.Column(db.Float, nullable=False)
    
    def __repr__(self):
        return f'<Prediction {self.id} for {self.candidate}>'
```

## 8. `database/mysql.py` (Database setup)

```python
from flask_sqlalchemy import SQLAlchemy

db = SQLAlchemy()
```

## 9. `requirements.txt`

```
flask==2.3.2
flask-cors==3.0.10
flask-sqlalchemy==3.0.3
pymysql==1.0.2
snscrape==0.6.2.20230320
textblob==0.17.1
numpy==1.24.3
pandas==1.5.3
scikit-learn==1.2.2
tensorflow==2.12.0
keras==2.12.0
joblib==1.2.0
requests==2.28.2
python-dotenv==1.0.0
```

## Key Features:

1. **Modular Structure**: Well-organized into routes, services, models, and database components
2. **API Endpoints**:
   - `/analyze`: Scrape and analyze social media sentiment
   - `/predict`: Make electoral predictions
   - `/history/<candidate>`: Get historical data

3. **Data Processing**:
   - Social media scraping (Twitter, Facebook)
   - Sentiment analysis with TextBlob
   - LSTM-based time series prediction

4. **Database Integration**:
   - MySQL with SQLAlchemy ORM
   - Stores posts, sentiment analyses, and predictions

5. **Machine Learning**:
   - LSTM model for time series forecasting
   - Model training pipeline with data preprocessing
   - Prediction confidence scoring

To set up:
1. Install dependencies with `pip install -r requirements.txt`
2. Set up MySQL database and update connection string in `app.py`
3. Run `python services/lstm_model.py` to train the initial model
4. Start the Flask app with `python app.py`

The backend is ready to handle social media data scraping, sentiment analysis, and electoral predictions with a RESTful API interface."# Mining-Social-Media-for-Political-Insight-app" 
