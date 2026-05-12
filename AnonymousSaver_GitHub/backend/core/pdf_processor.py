import fitz
import cv2
import numpy as np
from .themes import get_theme, ThemeColors
import io

def apply_theme_to_image(img: np.ndarray, theme: ThemeColors) -> np.ndarray:
    """Applies the dark theme color mappings to a numpy RGB image."""
    # Convert to HSV to isolate color (Hue/Saturation) from lightness (Value)
    hsv = cv2.cvtColor(img, cv2.COLOR_RGB2HSV)
    s = hsv[:, :, 1].astype(np.float32) / 255.0
    v = hsv[:, :, 2].astype(np.float32) / 255.0
    
    # Convert theme colors for interpolation
    bg = np.array(theme.bg_color, dtype=np.float32)
    text = np.array(theme.text_color, dtype=np.float32)
    
    # Smoothly map lightness (V) from text_color (dark) to bg_color (light)
    # This PERFECTLY preserves anti-aliasing of text
    mapped_color = (1.0 - v[:, :, np.newaxis]) * text + v[:, :, np.newaxis] * bg
    
    # Soft mask based on saturation. Grayscale (text/bg) gets inverted, 
    # highly colored elements (charts/pictures) stay original but darkened.
    blend = np.clip((0.2 - s) / 0.2, 0.0, 1.0)[:, :, np.newaxis]
    
    # Gamma darken original images slightly for dark mode aesthetics
    gamma = 1.2
    original_darkened = np.power(img.astype(np.float32) / 255.0, gamma) * 255.0
    
    # Combine the inverted text and darkened images
    out_img = blend * mapped_color + (1.0 - blend) * original_darkened
    return np.clip(out_img, 0, 255).astype(np.uint8)

def process_pdf(input_pdf_bytes: bytes, theme_id: str, preview_only: bool = False) -> bytes:
    theme = get_theme(theme_id)
    doc = fitz.open(stream=input_pdf_bytes, filetype="pdf")
    out_doc = fitz.open()
    
    # For preview, only process the first page
    pages_to_process = [0] if preview_only else range(len(doc))
    
    for page_num in pages_to_process:
        page = doc[page_num]
        
        # Render page to image. zoom=2.0 provides much better text readability.
        zoom = 2.0
        mat = fitz.Matrix(zoom, zoom)
        pix = page.get_pixmap(matrix=mat, alpha=False)
        
        # Convert to numpy array (RGB)
        img = np.frombuffer(pix.samples, dtype=np.uint8).reshape(pix.h, pix.w, pix.n)
        
        # Process the image
        processed_img = apply_theme_to_image(img, theme)
        
        # Create new page in output PDF
        out_page = out_doc.new_page(width=page.rect.width, height=page.rect.height)
        
        # Compress and insert image as JPEG to drastically reduce file size
        # Convert RGB back to BGR for cv2 imencode (Quality 85 maintains crisp text)
        success, encoded_img = cv2.imencode('.jpg', cv2.cvtColor(processed_img, cv2.COLOR_RGB2BGR), [cv2.IMWRITE_JPEG_QUALITY, 85])
        if success:
            out_page.insert_image(out_page.rect, stream=encoded_img.tobytes())
            
            # Overlay invisible text to preserve selectability using optimized TextWriter
            words = page.get_text("words")
            if words:
                tw = fitz.TextWriter(page.rect)
                font = fitz.Font("helv")
                for w in words:
                    x0, y0, x1, y1, word = w[:5]
                    rect = fitz.Rect(x0, y0, x1, y1)
                    fontsize = rect.height * 0.8
                    try:
                        tw.append((x0, y1), word, fontsize=fontsize, font=font)
                    except Exception:
                        pass
                try:
                    tw.write_text(out_page, render_mode=3, color=(0, 0, 0))
                except Exception:
                    pass

    # garbage=4 strips unused objects, deflate=True compresses streams massively
    out_bytes = out_doc.write(garbage=4, deflate=True)
    doc.close()
    out_doc.close()
    return out_bytes
