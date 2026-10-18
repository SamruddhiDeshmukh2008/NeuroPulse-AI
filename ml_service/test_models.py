import os
import joblib

base_dir = os.path.dirname(os.path.abspath(__file__))
art_dir = os.path.join(base_dir, "model_artifacts")

print("Loading text_model.pkl...")
tm = joblib.load(os.path.join(art_dir, "text_model.pkl"))
print("Text model loaded:", type(tm))

print("Loading anomaly_model.pkl...")
am = joblib.load(os.path.join(art_dir, "anomaly_model.pkl"))
print("Anomaly model loaded:", type(am))

# Test predict on text
test_texts = [
    "I am having a wonderful day and feeling full of energy",
    "I feel completely hopeless and cannot stop crying all night"
]
for text in test_texts:
    prob = tm.predict_proba([text])[0]
    pred = tm.predict([text])[0]
    print(f"Text: '{text[:30]}...' -> Pred: {pred}, Probabilities: {prob}")

print("ALL TESTS PASSED SUCCESSFULLY!")
