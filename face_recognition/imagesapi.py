import os
import io
import requests
from PIL import Image
from dotenv import load_dotenv

load_dotenv()

BACKEND_URL = os.getenv("BACKEND_URL", "http://localhost:5000")
IMAGES_DIR  = "./images/"

def clear_images():
    """Delete all existing images from the images folder before re-fetching."""
    count = 0
    for filename in os.listdir(IMAGES_DIR):
        if filename.endswith(('.png', '.jpg', '.jpeg')):
            os.unlink(os.path.join(IMAGES_DIR, filename))
            count += 1
    if count > 0:
        print(f"🗑️  Cleared {count} old image(s) from images/")


def fetch_and_save_images():
    """
    Fetch all MISSING persons from the backend API and save
    their photos to the images/ folder for face encoding.

    Image filename format: Name_AadhaarNumber.png
    This format is critical — the AI reads name & aadhaar from the filename.
    """
    try:
        print("📥 Fetching missing persons from database...")

        # Only fetch MISSING persons — no point encoding FOUND/CLOSED
        url      = f"{BACKEND_URL}/api/missingpeople/getallpersons?status=MISSING"
        response = requests.get(url, timeout=10)

        if response.status_code != 200:
            print(f"❌ Backend error: {response.status_code}")
            return 0

        persons = response.json()

        if not persons:
            print("ℹ️  No missing persons registered yet.")
            return 0

        # Clear old images first
        clear_images()

        saved = 0
        for person in persons:
            try:
                # Get image bytes from the response
                image_data = person.get("image", {}).get("data", {}).get("data", [])
                if not image_data:
                    print(f"⚠️  No image for {person.get('name', 'Unknown')}")
                    continue

                # Convert byte array to image
                img_bytes = bytes(image_data)
                img       = Image.open(io.BytesIO(img_bytes))

                # Save as name_aadhaar.png
                name    = person.get("name",          "Unknown").replace(" ", "_")
                aadhaar = person.get("adhaar_number", "000000000000")
                filename = f"{aadhaar}_{name}.png"
                filepath = os.path.join(IMAGES_DIR, filename)

                img.save(filepath)
                saved += 1
                print(f"  ✅ Saved: {filename}")

            except Exception as e:
                print(f"  ⚠️  Could not save image for {person.get('name')}: {e}")

        print(f"✅ {saved} face image(s) ready for encoding.\n")
        return saved

    except requests.exceptions.ConnectionError:
        print("❌ Cannot connect to backend. Make sure Node.js server is running on port 5000.")
        return 0
    except Exception as e:
        print(f"❌ Error fetching images: {e}")
        return 0
