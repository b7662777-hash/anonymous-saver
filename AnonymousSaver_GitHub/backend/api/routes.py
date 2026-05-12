from fastapi import APIRouter, UploadFile, File, Form, HTTPException
from fastapi.responses import Response
from core.pdf_processor import process_pdf
from core.themes import Themes

router = APIRouter()

@router.get("/themes")
def get_themes():
    return [
        {
            "id": t.value.id, 
            "name": t.value.name, 
            "bg_color": t.value.bg_color, 
            "text_color": t.value.text_color
        } for t in Themes
    ]

@router.post("/process")
async def process_document(
    file: UploadFile = File(...),
    theme_id: str = Form("amoled_black"),
    preview: bool = Form(False)
):
    if not file.filename.lower().endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF files are supported")
        
    try:
        pdf_bytes = await file.read()
        processed_bytes = process_pdf(pdf_bytes, theme_id, preview_only=preview)
        
        return Response(
            content=processed_bytes,
            media_type="application/pdf",
            headers={
                "Content-Disposition": f'attachment; filename="dark_{file.filename}"',
                "Access-Control-Expose-Headers": "Content-Disposition"
            }
        )
    except Exception as e:
        import traceback
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))
