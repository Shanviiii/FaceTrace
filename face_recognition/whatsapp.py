import requests
import os
from dotenv import load_dotenv
from datetime import datetime

load_dotenv()

ULTRAMSG_TOKEN    = os.getenv("ULTRAMSG_TOKEN",    "")
ULTRAMSG_INSTANCE = os.getenv("ULTRAMSG_INSTANCE", "")

def send_whatsapp_alert(phone_number, name, aadhaar, location):
    """
    Send a WhatsApp alert to the registered contact when a
    missing person is detected by the surveillance system.

    Args:
        phone_number : str  — registered phone number (10 digits, India)
        name         : str  — name of detected person
        aadhaar      : str  — Aadhaar number
        location     : dict — geo location data from GeoJS
    """
    if not ULTRAMSG_TOKEN or not ULTRAMSG_INSTANCE:
        print("⚠️  WhatsApp credentials not set in .env file")
        return False

    # Extract location fields
    city      = location.get("city",      "Unknown")
    region    = location.get("region",    "Unknown")
    country   = location.get("country",   "Unknown")
    latitude  = location.get("latitude",  "N/A")
    longitude = location.get("longitude", "N/A")

    # Format timestamp
    timestamp = datetime.now().strftime("%d %b %Y at %I:%M %p")

    # Compose message
    maps_link = f"https://www.google.com/maps?q={latitude},{longitude}"
    message = (
        f"🔔 *FaceTrace Alert — Person Located!*\n\n"
        f"👤 *Name:* {name}\n"
        f"🪪 *Aadhaar:* {aadhaar}\n\n"
        f"📍 *Location Detected:*\n"
        f"   • City: {city}\n"
        f"   • Region: {region}\n"
        f"   • Country: {country}\n"
        f"   • Coordinates: {latitude}, {longitude}\n\n"
        f"📍 View on Map: {maps_link}\n\n"
        f"🕐 *Time:* {timestamp}\n\n"
        f"Please take immediate action.\n"
        f"— FaceTrace Surveillance System"
    )

    try:
        url     = f"https://api.ultramsg.com/{ULTRAMSG_INSTANCE}/messages/chat"
        payload = {
            "token": ULTRAMSG_TOKEN,
            "to": f"+91{phone_number}",
            "body":  message,
            "priority": "1"
        }
        headers  = {"content-type": "application/x-www-form-urlencoded"}
        response = requests.post(url, data=payload, headers=headers, timeout=10)
        print(f"📤 Sending to: +91{phone_number}")
        print(f"📥 UltraMsg response: {response.status_code} — {response.text}")

        if response.status_code == 200:
            print(f"✅ WhatsApp alert sent to +91{phone_number} for {name}")
            return True
        else:
            print(f"❌ WhatsApp send failed: {response.text}")
            return False

    except Exception as e:
        print(f"❌ WhatsApp error: {e}")
        return False
