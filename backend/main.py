import os
from dotenv import load_dotenv # type: ignore
import io
import cv2 # type: ignore
import base64
import numpy as np # type: ignore
import tensorflow as tf # type: ignore
from PIL import Image # type: ignore
from fastapi import FastAPI, File, UploadFile, Form  # type: ignore
from fastapi.responses import JSONResponse, FileResponse # type: ignore
from fastapi.middleware.cors import CORSMiddleware # type: ignore
from fpdf import FPDF # type: ignore
from pydantic import BaseModel # type: ignore
from groq import Groq  # type: ignore

load_dotenv()
GROQ_API_KEY = os.getenv("GROQ_API_KEY")
if not GROQ_API_KEY:
    raise ValueError("❌ Error: GROQ_API_KEY not found. Please create a .env file.")


app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 1. LOAD MODEL
print("Loading Model...")
try:
    MODEL = tf.keras.models.load_model("model.h5")
    CLASS_NAMES = ["Normal", "Glaucoma"]
    print("Model Loaded Successfully!")
except Exception as e:
    print(f"Model Error: {e}")

# --- HELPER: GROQ AI FUNCTION ---
def ask_groq(prompt):
    if "YOUR_GROQ_API_KEY" in GROQ_API_KEY:
        return "Error: Add Groq API Key in backend/main.py"
    
    try:
        client = Groq(api_key=GROQ_API_KEY)
        completion = client.chat.completions.create(
            model="llama-3.1-8b-instant",
            messages=[
                {"role": "system", "content": "You are a helpful expert ophthalmologist assistant."},
                {"role": "user", "content": prompt}
            ],
            temperature=0.7,
            max_tokens=300, # Increased slightly for translations
        )
        return completion.choices[0].message.content
    except Exception as e:
        return f"AI Error: {str(e)}"

# --- VISUAL FEATURES ---
def extract_vessels(img_array_uint8):
    g_channel = img_array_uint8[:, :, 1]
    clahe = cv2.createCLAHE(clipLimit=2.0, tileGridSize=(8,8))
    enhanced = clahe.apply(g_channel)
    vessels = cv2.adaptiveThreshold(
        enhanced, 255, cv2.ADAPTIVE_THRESH_GAUSSIAN_C, 
        cv2.THRESH_BINARY_INV, 11, 2
    )
    vessels_color = cv2.cvtColor(vessels, cv2.COLOR_GRAY2BGR)
    vessels_color[:, :, 0] = 0
    vessels_color[:, :, 2] = 0
    return vessels_color

def image_to_base64(numpy_img):
    _, buffer = cv2.imencode('.png', numpy_img)
    return base64.b64encode(buffer).decode('utf-8')

# --- PDF GENERATOR ---
class PDFReport(FPDF):
    def header(self):
        self.set_font('Arial', 'B', 15)
        self.cell(0, 10, 'Glaucoma Detection - Medical Report', 0, 1, 'C')
        self.ln(10)

def create_pdf(diagnosis, confidence, doctor_note):
    pdf = PDFReport()
    pdf.add_page()
    pdf.set_font("Arial", size=12)
    pdf.cell(200, 10, txt=f"Diagnosis: {diagnosis}", ln=True)
    pdf.cell(200, 10, txt=f"Confidence Score: {confidence}%", ln=True)
    pdf.ln(10)
    pdf.set_font("Arial", 'B', 12)
    pdf.cell(200, 10, txt="AI Doctor's Note:", ln=True)
    pdf.set_font("Arial", size=12)
    # Handle unicode/foreign chars loosely by encoding (FPDF has issues with Hindi, so we keep PDF simple or english-ish if needed, but report text sends back to UI correctly)
    try:
        pdf.multi_cell(0, 10, txt=doctor_note.encode('latin-1', 'replace').decode('latin-1'))
    except:
        pdf.multi_cell(0, 10, txt="Note: Report text contains special characters supported in web view.")
        
    filename = "report.pdf"
    pdf.output(filename)
    return filename

# --- PREDICTION ENDPOINT (UPDATED) ---
@app.post("/predict")
async def predict(
    file: UploadFile = File(...), 
    language: str = Form("English") # <--- RECEIVE LANGUAGE HERE
):
    contents = await file.read()
    image = Image.open(io.BytesIO(contents)).convert("RGB")
    
    img_resized = image.resize((256, 256))
    img_array = np.array(img_resized) / 255.0
    img_array = np.expand_dims(img_array, axis=0)
    
    preds = MODEL.predict(img_array)
    
    if preds.shape[-1] == 1:
        score = float(preds[0][0])
        if score > 0.5:
            prediction = "Glaucoma"
            confidence = score
        else:
            prediction = "Normal"
            confidence = 1 - score
    else:
        score = float(np.max(preds[0]))
        prediction = CLASS_NAMES[np.argmax(preds[0])]
        confidence = score

    # Visuals
    original_cv = np.array(image) 
    original_cv = cv2.cvtColor(original_cv, cv2.COLOR_RGB2BGR)
    vessels = extract_vessels(original_cv)
    vessel_b64 = image_to_base64(vessels)

    # Report Prompt (IN SELECTED LANGUAGE)
    prompt = f"""
    Patient Diagnosis: {prediction} (Confidence: {confidence*100:.2f}%). 
    Write a 3 sentence clinical analysis IN {language}. 
    Translate medical terms if appropriate for the language.
    """
    report_text = ask_groq(prompt)

    create_pdf(prediction, f"{confidence*100:.2f}", report_text)

    return {
        "class": prediction,
        "confidence": confidence * 100,
        "vessel_image": f"data:image/png;base64,{vessel_b64}",
        "doctor_report": report_text
    }

# --- CHAT ENDPOINT ---
class ChatRequest(BaseModel):
    message: str
    context_diagnosis: str
    context_confidence: str
    language: str = "English"

@app.post("/chat")
async def chat_with_doctor(request: ChatRequest):
    prompt = f"""
    Context: Patient diagnosed with {request.context_diagnosis} ({request.context_confidence}%).
    User Question: {request.message}
    TARGET LANGUAGE: {request.language}
    
    Instruction: Answer the user's question accurately. 
    CRITICAL: The answer MUST be translated into {request.language}.
    """
    reply = ask_groq(prompt)
    return {"reply": reply}

@app.get("/download-report")
def download_report():
    return FileResponse("report.pdf", media_type="application/pdf", filename="Patient_Report.pdf")