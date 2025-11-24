import streamlit as st
from ultralytics import YOLO
from PIL import Image
import numpy as np

# Load your trained model
@st.cache_resource
def load_model():
    return YOLO("yolov8s_agri2_best.pt")

model = load_model()

st.title("AgriVision: Crop vs Weed Detector (YOLOv8)")

uploaded = st.file_uploader("Upload an image", type=["jpg", "jpeg", "png"])

if uploaded is not None:
    # Show original image
    image = Image.open(uploaded).convert("RGB")
    st.image(image, caption="Uploaded image", use_container_width=True)

    # Run YOLO inference
    with st.spinner("Running detection..."):
        results = model.predict(image, imgsz=1280, conf=0.25)

    res = results[0]

    # Render detections on the image
    annotated = res.plot()           # numpy array (BGR) with boxes and labels
    annotated = annotated[:, :, ::1] # still fine for streamlit, it's RGB-tolerant

    st.image(annotated, caption="Detections", use_container_width=True)

    # Show raw boxes + class/conf
    st.subheader("Detections")
    names = model.names  # {0: 'crop', 1: 'weed'}
    for box in res.boxes:
        cls_id = int(box.cls[0])
        cls_name = names[cls_id]
        conf = float(box.conf[0])
        st.write(f"- **{cls_name}** (confidence: {conf:.2f})")
