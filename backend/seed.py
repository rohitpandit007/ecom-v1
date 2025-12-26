import json
import requests
from sqlalchemy.orm import Session
from .database import SessionLocal, engine
from . import models

def seed_data():
    models.Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    
    # Check if we already have data
    if db.query(models.Product).count() > 0:
        print("Database already seeded.")
        return

    print("Fetching products from DummyJSON...")
    try:
        response = requests.get("https://dummyjson.com/products?limit=100")
        data = response.json()
        
        for p in data["products"]:
            product = models.Product(
                title=p["title"],
                description=p["description"],
                price=p["price"],
                discountPercentage=p.get("discountPercentage", 0),
                rating=p.get("rating", 0),
                stock=p["stock"],
                brand=p.get("brand", "Generic"),
                category=p["category"],
                thumbnail=p["thumbnail"],
                images=p["images"]
            )
            db.add(product)
        
        db.commit()
        print(f"Successfully seeded {len(data['products'])} products.")
    except Exception as e:
        print(f"Error seeding data: {e}")
    finally:
        db.close()

if __name__ == "__main__":
    seed_data()
