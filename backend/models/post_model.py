from database.db import get_connection

def insert_post(platform, content, date, likes, shares, user, sentiment, polarity):
    conn = get_connection()
    cursor = conn.cursor()
    query = """
        INSERT INTO social_media_posts 
        (platform, content, date, likes, shares, user, sentiment, polarity)
        VALUES (%s, %s, %s, %s, %s, %s, %s, %s)
    """
    cursor.execute(query, (platform, content, date, likes, shares, user, sentiment, polarity))
    conn.commit()
    cursor.close()
    conn.close()

def get_all_posts():
    conn = get_connection()
    cursor = conn.cursor(dictionary=True)
    cursor.execute("SELECT * FROM social_media_posts")
    results = cursor.fetchall()
    cursor.close()
    conn.close()
    return results
