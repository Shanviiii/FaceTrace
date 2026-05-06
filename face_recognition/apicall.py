import os
import time
import requests
from dotenv import load_dotenv
from whatsapp import send_whatsapp_alert

load_dotenv()

BACKEND_URL = os.getenv("BACKEND_URL", "http://localhost:5000")
MAX_RETRIES = 3      # retry API calls up to 3 times
RETRY_DELAY = 2      # wait 2 seconds between retries


def parse_name_aadhaar(filename):
    """
    Filename format: AadhaarNumber_Name
    Example: '225142254406_Shanvi_Srivastava'
    """
    parts = filename.split('_')
    # New format: Aadhaar is first 12-digit part
    if parts[0].isdigit() and len(parts[0]) == 12:
        aadhaar     = parts[0]
        actual_name = ' '.join(parts[1:])
        return actual_name, aadhaar
    # Old format: Aadhaar is last part
    idx         = filename.rfind('_')
    aadhaar     = filename[idx + 1:]
    name_raw    = filename[:idx]
    actual_name = name_raw.replace("_", " ")
    return actual_name, aadhaar


def api_get_with_retry(url, retries=MAX_RETRIES):
    """
    GET request with retry logic.
    Retries up to MAX_RETRIES times on connection error.
    """
    for attempt in range(1, retries + 1):
        try:
            res = requests.get(url, timeout=8)
            return res
        except Exception as e:
            print(f"   ⚠️  Attempt {attempt}/{retries} failed: {e}")
            if attempt < retries:
                print(f"   🔄 Retrying in {RETRY_DELAY} seconds...")
                time.sleep(RETRY_DELAY)
    return None


def handle_detection(filename, location):
    """
    Called when a known face is detected in the camera feed.
    Steps:
    1. Parse name and Aadhaar from filename
    2. Check if status is MISSING (with retry)
    3. Log detection location (with retry)
    4. Fetch phone number (with retry)
    5. Send WhatsApp alert
    """
    actual_name, aadhaar = parse_name_aadhaar(filename)

    if not aadhaar:
        print(f"⚠️  Could not parse Aadhaar from: {filename}")
        return

    print(f"\n🎯 MATCH DETECTED: {actual_name} (Aadhaar: {aadhaar})")

    # ── Step 1: Check status ──────────────────────────────────────────────────
    print("   🔍 Checking case status...")
    status_res = api_get_with_retry(
        f"{BACKEND_URL}/api/missingpeople/getallpersons/{aadhaar}"
    )

    if status_res is None:
        print("   ❌ Could not reach backend after retries — skipping alert")
        return

    if status_res.status_code == 200:
        persons = status_res.json()
        if persons and len(persons) > 0:
            current_status = persons[0].get("status", "MISSING")
            if current_status != "MISSING":
                print(f"   ⏭️  Skipping — case is already {current_status}")
                return
            print(f"   ✅ Status confirmed: MISSING")
        else:
            print("   ⚠️  Person not found in database")
            return

    # ── Step 2: Log location ──────────────────────────────────────────────────
    print("   📍 Logging detection location...")
    try:
        loc_res = requests.post(
            f"{BACKEND_URL}/api/foundlocation/addlocation",
            json={
                "name":        actual_name,
                "adhaar":      aadhaar,
                "locationval": location
            },
            timeout=8
        )
        if loc_res.status_code == 201:
            print(f"   ✅ Location logged: {location.get('city', 'Unknown')}, {location.get('country', 'Unknown')}")
        else:
            print(f"   ⚠️  Location log failed: {loc_res.text}")
    except Exception as e:
        print(f"   ⚠️  Location log error: {e}")

    # ── Step 3: Fetch phone number ────────────────────────────────────────────
    print("   📱 Fetching phone number...")
    person_res = api_get_with_retry(
        f"{BACKEND_URL}/api/missingpeople/getallpersons/{aadhaar}"
    )

    if person_res is None:
        print("   ❌ Could not fetch phone number after retries")
        return

    if person_res.status_code == 200:
        persons = person_res.json()
        if persons and len(persons) > 0:
            phone = str(persons[0].get("phonenumber", "")).strip()
            if not phone:
                print("   ⚠️  No phone number registered for this person")
                return

            # ── Step 4: Send WhatsApp ─────────────────────────────────────────
            print("📍 LOCATION SENT TO WHATSAPP:", location)
            print(f"   📲 Sending WhatsApp alert to +91{phone}...")
            
            success = send_whatsapp_alert(phone, actual_name, aadhaar, location)
            if success:
                print(f"   ✅ WhatsApp alert sent successfully to +91{phone}")
            else:
                print(f"   ❌ WhatsApp alert failed — check UltraMsg credentials")
        else:
            print("   ⚠️  Person not found in database")
    else:
        print(f"   ❌ Could not fetch person: HTTP {person_res.status_code}")