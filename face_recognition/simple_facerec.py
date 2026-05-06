import face_recognition
import cv2
import os
import glob
import numpy as np


class SimpleFacerec:
    """
    Handles loading face encodings from the images/ folder
    and detecting/matching faces in video frames.
    
    Uses dlib's ResNet model via the face_recognition library.
    Each face is encoded as a 128-dimensional vector.
    Matching is done by computing Euclidean distance between vectors.
    """

    def __init__(self):
        self.known_face_encodings = []
        self.known_face_names     = []
        self.frame_resizing       = 0.25  # Resize for faster processing

    def load_encoding_images(self, images_path):
        """
        Load and encode all face images from the given folder.
        Filename format must be: Name_AadhaarNumber.ext
        """
        image_files = glob.glob(os.path.join(images_path, "*.*"))

        # Filter only image files
        image_files = [
            f for f in image_files
            if f.lower().endswith(('.png', '.jpg', '.jpeg'))
        ]

        if not image_files:
            print("⚠️  No face images found in images/ folder.")
            print("    Register missing persons on the web portal first.")
            return

        print(f"🔍 Encoding {len(image_files)} face image(s)...")

        success = 0
        for img_path in image_files:
            try:
                # Load image with OpenCV, convert BGR → RGB
                img     = cv2.imread(img_path)
                rgb_img = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)

                # Get face encodings — returns list, take first face found
                encodings = face_recognition.face_encodings(rgb_img)
                if not encodings:
                    print(f"  ⚠️  No face detected in: {os.path.basename(img_path)}")
                    continue

                # Store encoding and name (filename without extension)
                basename = os.path.basename(img_path)
                name, _  = os.path.splitext(basename)

                self.known_face_encodings.append(encodings[0])
                self.known_face_names.append(name)
                success += 1
                print(f"  ✅ Encoded: {name}")

            except Exception as e:
                print(f"  ❌ Error encoding {img_path}: {e}")

        print(f"✅ {success}/{len(image_files)} face(s) encoded and ready.\n")

    def detect_known_faces(self, frame):
        if not self.known_face_encodings:
            return np.array([]), []

        small_frame= cv2.resize(frame, (0, 0), fx=self.frame_resizing, fy=self.frame_resizing)
        rgb_small_frame = cv2.cvtColor(small_frame, cv2.COLOR_BGR2RGB)

        face_locations = face_recognition.face_locations(rgb_small_frame)
        face_encodings = face_recognition.face_encodings(rgb_small_frame, face_locations)

        face_names = []
        for face_encoding in face_encodings:
        # Compare with stricter tolerance
            matches = face_recognition.compare_faces(
                self.known_face_encodings,
                face_encoding,
                tolerance=0.50
            )
            name         = "Unknown"
            face_distances   = face_recognition.face_distance(self.known_face_encodings, face_encoding)
            best_match_index = np.argmin(face_distances)
            best_distance    = face_distances[best_match_index]

        # ── BOTH conditions must be true ──
        # 1. compare_faces says match
        # 2. distance is below strict threshold
            if matches[best_match_index] and best_distance < 0.50:
                name = self.known_face_names[best_match_index]
                print(f"  ✅ Match: {name} | Distance: {best_distance:.4f}")
            else:
                print(f"  ❌ No match | Best distance: {best_distance:.4f}")

            face_names.append(name)

        face_locations = np.array(face_locations)
        if len(face_locations) > 0:
            face_locations = face_locations / self.frame_resizing

        return face_locations.astype(int), face_names