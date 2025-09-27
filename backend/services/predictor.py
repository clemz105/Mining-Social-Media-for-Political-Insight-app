from sklearn.linear_model import LogisticRegression
import numpy as np

# Dummy model for demo
model = LogisticRegression()
model.fit([[0], [1], [2]], [0, 1, 1])

def predict_outcome(features):
    features_array = np.array(features).reshape(1, -1)
    prediction = model.predict(features_array)
    return int(prediction[0])
