import requests
from datetime import datetime


MANUAL_FALLBACK = {
    "city":         "Lucknow",
    "region":       "Uttar Pradesh",
    "country":      "India",
    "country_code": "IN",
    "latitude":     "26.8467",
    "longitude":    "80.9462",
    "ip":           "0.0.0.0",
    "timezone":     "Asia/Kolkata",
    "organization": "Manual Entry"
}

TIMEOUT = 6  # seconds per request


import time

def getlocation():
    try:
        res = requests.get("http://localhost:5000/api/location/latest", timeout=3)
        data = res.json()

        print("GPS API DATA:", data)

        lat = data.get("latitude")
        lng = data.get("longitude")

        if lat and lng:
            print("📍 Using LIVE GPS from frontend")
            return {
                "city": "Live GPS",
                "region": "Uttar Pradesh",
                "country": "India",
                "latitude": str(lat),
                "longitude": str(lng)
            }

    except Exception as e:
        print("⚠️ GPS fetch failed:", e)

    print("📍 Falling back to manual location")
    return MANUAL_FALLBACK

# ─────────────────────────────────────────────────────────────────────────────
# API Implementations
# ─────────────────────────────────────────────────────────────────────────────

def _try_ip_api():
    """
    ip-api.com — best free API for Indian IPs.
    Returns city, regionName, country, lat, lon directly.
    No API key needed. Free for non-commercial use.
    """
    try:
        res  = requests.get(
            "http://ip-api.com/json/?fields=status,message,country,countryCode,regionName,city,lat,lon,timezone,org,query",
            timeout=TIMEOUT
        )
        data = res.json()

        if data.get("status") != "success":
            print(f"   ip-api.com: {data.get('message', 'failed')}")
            return None

        # Validate — skip if city is empty or generic
        city = data.get("city", "").strip()
        if not city or city.lower() in ("", "unknown"):
            print("   ip-api.com: city is empty/unknown")
            return None

        return {
            "city":         city,
            "region":       data.get("regionName", "Unknown"),
            "country":      data.get("country",    "Unknown"),
            "country_code": data.get("countryCode","UN"),
            "latitude":     str(data.get("lat",    "0.0")),
            "longitude":    str(data.get("lon",    "0.0")),
            "ip":           data.get("query",      "0.0.0.0"),
            "timezone":     data.get("timezone",   "Unknown"),
            "organization": data.get("org",        "Unknown"),
        }

    except requests.exceptions.ConnectionError:
        print("   ip-api.com: connection error")
        return None
    except requests.exceptions.Timeout:
        print("   ip-api.com: timed out")
        return None
    except Exception as e:
        print(f"   ip-api.com: {e}")
        return None


def _try_ipapi_co():
    """
    ipapi.co — good fallback, supports Indian IPs well.
    Free tier: 30,000 requests/month, no API key needed.
    """
    try:
        res  = requests.get(
            "https://ipapi.co/json/",
            headers={"User-Agent": "FaceTrace/2.0"},
            timeout=TIMEOUT
        )
        data = res.json()

        # Check for error response
        if data.get("error"):
            print(f"   ipapi.co: {data.get('reason', 'error')}")
            return None

        city = data.get("city", "").strip()
        if not city or city.lower() in ("", "unknown"):
            print("   ipapi.co: city is empty/unknown")
            return None

        return {
            "city":         city,
            "region":       data.get("region",       "Unknown"),
            "country":      data.get("country_name", "Unknown"),
            "country_code": data.get("country_code", "UN"),
            "latitude":     str(data.get("latitude",  "0.0")),
            "longitude":    str(data.get("longitude", "0.0")),
            "ip":           data.get("ip",            "0.0.0.0"),
            "timezone":     data.get("timezone",      "Unknown"),
            "organization": data.get("org",           "Unknown"),
        }

    except requests.exceptions.ConnectionError:
        print("   ipapi.co: connection error")
        return None
    except requests.exceptions.Timeout:
        print("   ipapi.co: timed out")
        return None
    except Exception as e:
        print(f"   ipapi.co: {e}")
        return None


def _try_geojs():
    """
    GeoJS — original API used in v1.0.
    Kept as last fallback.
    """
    try:
        # Step 1: Get IP
        ip_res = requests.get("https://get.geojs.io/v1/ip.json", timeout=TIMEOUT)
        ip     = ip_res.json().get("ip", "")
        if not ip:
            return None

        # Step 2: Get location for that IP
        geo_res = requests.get(f"https://get.geojs.io/v1/ip/geo/{ip}.json", timeout=TIMEOUT)
        data    = geo_res.json()

        city = data.get("city", "").strip()
        if not city or city.lower() in ("", "unknown"):
            print("   GeoJS: city is empty/unknown")
            return None

        return {
            "city":         city,
            "region":       data.get("region",       "Unknown"),
            "country":      data.get("country",      "Unknown"),
            "country_code": data.get("country_code", "UN"),
            "latitude":     str(data.get("latitude",  "0.0")),
            "longitude":    str(data.get("longitude", "0.0")),
            "ip":           ip,
            "timezone":     data.get("timezone",     "Unknown"),
            "organization": data.get("organization", "Unknown"),
        }

    except requests.exceptions.ConnectionError:
        print("   GeoJS: connection error")
        return None
    except requests.exceptions.Timeout:
        print("   GeoJS: timed out")
        return None
    except Exception as e:
        print(f"   GeoJS: {e}")
        return None
