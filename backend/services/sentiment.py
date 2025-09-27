from textblob import TextBlob

def analyze_sentiments(tweets):
    sentiment_data = []
    for text in tweets:
        blob = TextBlob(text)
        polarity = blob.sentiment.polarity
        sentiment = 'positive' if polarity > 0 else 'negative' if polarity < 0 else 'neutral'
        sentiment_data.append({
            'text': text,
            'sentiment': sentiment,
            'polarity': polarity
        })
    return sentiment_data
