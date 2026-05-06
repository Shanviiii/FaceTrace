import streamlit as st
import numpy as np
import cv2
import time
import requests
from simple_facerec  import SimpleFacerec
from imagesapi       import fetch_and_save_images
from apicall         import handle_detection
from getlocationinfo import getlocation

# ── Page Config ───────────────────────────────────────────────
st.set_page_config(
    page_title="FaceTrace — Surveillance",
    page_icon="◈",
    layout="wide"
)

# ── Session State ─────────────────────────────────────────────
if 'surveillance_active' not in st.session_state:
    st.session_state.surveillance_active = False

if 'total_detections' not in st.session_state:
    st.session_state.total_detections = 0

# ── Backend Check ─────────────────────────────────────────────
def check_backend():
    try:
        r = requests.get("http://localhost:5000/", timeout=3)
        return r.status_code == 200
    except:
        return False

backend_ok = check_backend()

# ── Sidebar ───────────────────────────────────────────────────
with st.sidebar:
    st.markdown("## 🛡 FaceTrace System")
    app_mode = st.selectbox("", ["🎥 Detection Mode", "ℹ️ How It Works"])

    st.markdown("---")
    st.markdown("### ⚡ System Status")
    st.success("Backend Connected" if backend_ok else "Backend Offline")

    st.markdown("### 📍 Location Service")
    if "gps_location" in st.session_state:
        st.success("Live GPS Active")
    else:
        st.warning("Waiting for GPS permission")

# ── Title ─────────────────────────────────────────────────────
st.markdown("## 🔍 FaceTrace Surveillance")

# ── Buttons ───────────────────────────────────────────────────
col1, col2 = st.columns(2)

with col1:
    start_clicked = st.button(
        "▶ Start Surveillance",
        disabled=st.session_state.surveillance_active
    )

with col2:
    stop_clicked = st.button(
        "⏹ Stop",
        disabled=not st.session_state.surveillance_active
    )

if start_clicked:
    st.session_state.surveillance_active = True
    st.session_state.total_detections = 0
    st.rerun()

if stop_clicked:
    st.session_state.surveillance_active = False
    st.rerun()

if not st.session_state.surveillance_active:
    st.info("Click Start to begin")
    st.stop()

# ── Load Data ─────────────────────────────────────────────────
count = fetch_and_save_images()

sfr = SimpleFacerec()
sfr.load_encoding_images("images/")

# ── GET LOCATION (FIXED) ──────────────────────────────────────
my_location = getlocation()
st.session_state["gps_location"] = my_location

st.success(f"📍 Location: {my_location.get('latitude')}, {my_location.get('longitude')}")

# Map link
if my_location.get("latitude"):
    st.markdown(
        f"[🗺 Open in Maps](https://www.google.com/maps?q={my_location['latitude']},{my_location['longitude']})"
    )

# ── Stats ─────────────────────────────────────────────────────
col1, col2, col3 = st.columns(3)

faces_box = col1.empty()
detect_box = col2.empty()
location_box = col3.empty()

faces_box.metric("Faces Loaded", count)
detect_box.metric("Detections", st.session_state.total_detections)
location_box.metric("Location", my_location.get("city", "Live"))

# ── UI Containers ─────────────────────────────────────────────
st.markdown("### 🎥 Live Camera Feed")
frame_area = st.empty()
log_area = st.empty()

# ── Camera ────────────────────────────────────────────────────
cap = cv2.VideoCapture(0)
detected_set = set()

while st.session_state.surveillance_active:

    ret, frame = cap.read()
    if not ret:
        break

    face_locations, face_names = sfr.detect_known_faces(frame)

    for face_loc, name in zip(face_locations, face_names):
        y1, x2, y2, x1 = face_loc

        if name != "Unknown":
            display_name = name

            if name not in detected_set:
                detected_set.add(name)

                current_location = getlocation()
                st.session_state.total_detections += 1


                detect_box.metric("Detections", st.session_state.total_detections)

                
                log_area.markdown(f"🚨 Detected: {display_name}")

                handle_detection(name, current_location)

            cv2.rectangle(frame, (x1, y1), (x2, y2), (0, 255, 0), 2)

    frame_area.image(frame, channels="BGR")

cap.release()