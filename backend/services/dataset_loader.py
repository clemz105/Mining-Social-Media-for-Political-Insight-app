import pandas as pd

def load_csv_from_github(url):
    try:
        df = pd.read_csv(url)
        return df
    except Exception as e:
        return {"error": str(e)}

# Example usage:
csv_url = "https://raw.githubusercontent.com/clemz105/social_media_data/refs/heads/main/social_media_data.csv"
dataframe = load_csv_from_github(csv_url)

# Optional: print or inspect the data
print(dataframe.head())
