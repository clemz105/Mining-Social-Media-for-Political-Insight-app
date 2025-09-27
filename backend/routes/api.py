from flask import Blueprint, request, jsonify
from services.scraper import scrape_tweets
from services.sentiment import analyze_sentiments
from services.predictor import predict_outcome
from services.dataset_loader import load_csv_from_github
from models.post_model import insert_post, get_all_posts
from datetime import datetime

api_blueprint = Blueprint('api', __name__)

@api_blueprint.route('/analyze', methods=['GET'])
def analyze():
    query = request.args.get('query')
    if not query:
        return jsonify({'error': 'Missing query parameter'}), 400

    tweets = scrape_tweets(query)
    analyzed = analyze_sentiments(tweets)

    for result in analyzed:
        insert_post(
            platform='twitter',
            content=result['text'],
            date=datetime.now(),
            likes=0,
            shares=0,
            user='scraped',
            sentiment=result['sentiment'],
            polarity=result['polarity']
        )

    return jsonify(analyzed)

@api_blueprint.route('/predict', methods=['POST'])
def predict():
    data = request.get_json()
    features = data.get('features')
    if not features:
        return jsonify({'error': 'Missing features'}), 400

    prediction = predict_outcome(features)
    return jsonify({'prediction': prediction})

@api_blueprint.route('/dataset', methods=['POST'])
def load_dataset():
    data = request.get_json()
    url = data.get('url')
    if not url:
        return jsonify({'error': 'Missing dataset URL'}), 400

    df = load_csv_from_github(url)
    if isinstance(df, dict) and df.get("error"):
        return jsonify(df), 500
    return df.to_json(orient='records')

@api_blueprint.route('/posts', methods=['GET'])
def fetch_posts():
    return jsonify(get_all_posts())
