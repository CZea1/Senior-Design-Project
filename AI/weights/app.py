import streamlit as st
from ultralytics import YOLO
from PIL import Image

# --- Page Config ---
st.set_page_config(
    page_title="Corn Growth AI Demo",
    page_icon="🌽",
    layout="wide"
)

# --- Header ---
st.title("🌽 Corn Growth & Health Detector")
st.markdown("Upload an image of corn to detect its **Growth Stage (1-5)** or **Health Status**.")

# --- Sidebar ---
st.sidebar.header("Model Settings")
confidence = st.sidebar.slider("Confidence Threshold", 0.0, 1.0, 0.25, 0.05)
model_path = "best.pt"  # Ensure this file is in the same folder

# --- Load Model (Cached so it doesn't reload every time) ---
@st.cache_resource
def load_model(path):
    return YOLO(path)

try:
    model = load_model(model_path)
    st.sidebar.success("✅ Model Loaded Successfully")
except Exception as e:
    st.sidebar.error(f"Error loading model: {e}")
    st.stop()

# --- Main Interface ---
col1, col2 = st.columns(2)

with col1:
    st.subheader("1. Upload Image")
    uploaded_file = st.file_uploader("Choose an image...", type=["jpg", "jpeg", "png"])

if uploaded_file is not None:
    # Open the image
    image = Image.open(uploaded_file)
    
    # Display Input
    with col1:
        st.image(image, caption="Original Image", use_container_width=True)

    # --- Run Inference ---
    # Run the model on the uploaded image
    results = model.predict(image, conf=confidence)

    # Plot the results on the image (returns a numpy array)
    res_plotted = results[0].plot()
    
    # --- Display Output ---
    with col2:
        st.subheader("2. AI Analysis")
        st.image(res_plotted, caption="Detected Output", use_container_width=True)

        # --- Show Statistics ---
        st.divider()
        st.write("### 📊 Detection Counts")
        
        # Count the classes
        boxes = results[0].boxes
        if len(boxes) > 0:
            class_counts = {}
            names = model.names
            
            for cls in boxes.cls:
                class_name = names[int(cls)]
                class_counts[class_name] = class_counts.get(class_name, 0) + 1
            
            # Display counts nicely
            for name, count in class_counts.items():
                st.info(f"**{name}**: {count} detected")
        else:
            st.warning("No corn detected.")

else:
    with col2:
        st.info("Waiting for image upload...")