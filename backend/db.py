
from pymongo import MongoClient

client = MongoClient("mongodb://localhost:27017")
db = client["overlay_db"]
overlays = db["overlays"]


count = overlays.count_documents({})
print("Documents in collection:", count)


result = overlays.insert_one({"name": "Test Overlay", "text": "Hello"})
print("Inserted ID:", result.inserted_id)
