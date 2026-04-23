import json
from datetime import datetime, timezone
from pathlib import Path


ROOT_DIR = Path(__file__).parent
JSON_DB_DIR = ROOT_DIR / "jsondb"
JSON_DB_DIR.mkdir(parents=True, exist_ok=True)

COURSES_PATH = JSON_DB_DIR / "courses.json"

COURSES_DATA = [
    {
        "course_id": "course_001",
        "title": "Pregnancy Basics: Your First Trimester",
        "description": "Essential information for the first three months of pregnancy",
        "content": "Learn about early pregnancy symptoms, prenatal care, nutrition, and what to expect in your first trimester.",
        "is_free": True,
        "price": 0.0,
        "duration": "2 hours",
        "category": "Pregnancy Basics",
        "rating": 4.8,
        "reviews_count": 0
    },
    {
        "course_id": "course_002",
        "title": "Healthy Eating During Pregnancy",
        "description": "Comprehensive nutrition guide for expectant mothers",
        "content": "Discover the best foods to eat, what to avoid, meal planning tips, and how to manage pregnancy cravings.",
        "is_free": True,
        "price": 0.0,
        "duration": "3 hours",
        "category": "Nutrition",
        "rating": 4.9,
        "reviews_count": 0
    },
    {
        "course_id": "course_003",
        "title": "Prenatal Yoga and Exercise",
        "description": "Safe exercises for a healthy pregnancy",
        "content": "Learn gentle yoga poses, stretches, and exercises that are safe during pregnancy to help you stay fit and prepare for labor.",
        "is_free": True,
        "price": 0.0,
        "duration": "2.5 hours",
        "category": "Fitness",
        "rating": 4.7,
        "reviews_count": 0
    },
    {
        "course_id": "course_004",
        "title": "Understanding Your Baby's Development",
        "description": "Week-by-week guide to fetal development",
        "content": "Track your baby's growth from conception to birth with detailed information about each developmental milestone.",
        "is_free": True,
        "price": 0.0,
        "duration": "4 hours",
        "category": "Baby Development",
        "rating": 5.0,
        "reviews_count": 0
    },
    {
        "course_id": "course_005",
        "title": "Preparing for Labor and Delivery",
        "description": "Everything you need to know about childbirth",
        "content": "Learn about different stages of labor, pain management options, delivery methods, and what to expect in the delivery room.",
        "is_free": True,
        "price": 0.0,
        "duration": "3.5 hours",
        "category": "Labor & Delivery",
        "rating": 4.9,
        "reviews_count": 0
    },
    {
        "course_id": "course_006",
        "title": "Advanced Birthing Techniques",
        "description": "Master specialized birthing methods",
        "content": "Explore advanced breathing techniques, natural pain management, hypnobirthing, and water birth preparation.",
        "is_free": False,
        "price": 49.99,
        "duration": "5 hours",
        "category": "Advanced Labor",
        "rating": 4.8,
        "reviews_count": 0
    },
    {
        "course_id": "course_007",
        "title": "Newborn Care Essentials",
        "description": "Complete guide to caring for your newborn",
        "content": "Learn everything about feeding, bathing, diapering, sleep schedules, and recognizing when to call the doctor.",
        "is_free": False,
        "price": 39.99,
        "duration": "4 hours",
        "category": "Newborn Care",
        "rating": 4.9,
        "reviews_count": 0
    },
    {
        "course_id": "course_008",
        "title": "Breastfeeding Success",
        "description": "Master the art of breastfeeding",
        "content": "Comprehensive training on proper latching, positioning, milk production, pumping, and troubleshooting common issues.",
        "is_free": False,
        "price": 44.99,
        "duration": "3 hours",
        "category": "Breastfeeding",
        "rating": 5.0,
        "reviews_count": 0
    },
    {
        "course_id": "course_009",
        "title": "Postpartum Recovery and Wellness",
        "description": "Taking care of yourself after delivery",
        "content": "Learn about physical recovery, emotional health, postpartum depression, nutrition, and returning to exercise.",
        "is_free": False,
        "price": 34.99,
        "duration": "2.5 hours",
        "category": "Postpartum",
        "rating": 4.7,
        "reviews_count": 0
    },
    {
        "course_id": "course_010",
        "title": "Parenting Foundations",
        "description": "Building strong parenting skills",
        "content": "Comprehensive course covering infant development, sleep training, creating routines, and building parent-child bonding.",
        "is_free": False,
        "price": 54.99,
        "duration": "6 hours",
        "category": "Parenting",
        "rating": 4.9,
        "reviews_count": 0
    }
]


def seed_courses() -> None:
    created_at = datetime.now(timezone.utc).isoformat()
    seeded = []
    for course in COURSES_DATA:
        row = dict(course)
        row["created_at"] = created_at
        seeded.append(row)

    with open(COURSES_PATH, "w", encoding="utf-8") as f:
        json.dump(seeded, f, ensure_ascii=True, indent=2)

    print(f"Seeded {len(seeded)} courses at {COURSES_PATH}")


if __name__ == "__main__":
    seed_courses()
