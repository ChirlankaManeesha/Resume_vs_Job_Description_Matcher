import os
import fitz  # PyMuPDF
import docx
from fastapi import HTTPException, UploadFile
import logging

logger = logging.getLogger("matcher.parser")

class DocumentParser:
    @staticmethod
    def extract_text_from_pdf_bytes(pdf_bytes: bytes) -> str:
        """Extracts text from PDF byte stream using PyMuPDF"""
        try:
            doc = fitz.open(stream=pdf_bytes, filetype="pdf")
            if len(doc) == 0:
                raise ValueError("PDF document contains 0 pages.")
            
            full_text = []
            for page_num in range(len(doc)):
                page = doc[page_num]
                text = page.get_text("text")
                if text:
                    full_text.append(text)
            doc.close()
            
            extracted = "\n".join(full_text).strip()
            if not extracted:
                raise ValueError("PDF file appears to be scanned or contains no extractable text.")
            return extracted
        except Exception as e:
            logger.error(f"Error parsing PDF bytes: {e}")
            raise HTTPException(status_code=400, detail=f"Failed to extract text from PDF: {str(e)}")

    @staticmethod
    def extract_text_from_docx_bytes(docx_bytes: bytes) -> str:
        """Extracts text from DOCX byte stream using python-docx"""
        import io
        try:
            doc_file = io.BytesIO(docx_bytes)
            doc = docx.Document(doc_file)
            full_text = []
            
            # Extract paragraphs
            for para in doc.paragraphs:
                if para.text.strip():
                    full_text.append(para.text.strip())
            
            # Extract tables
            for table in doc.tables:
                for row in table.rows:
                    row_text = [cell.text.strip() for cell in row.cells if cell.text.strip()]
                    if row_text:
                        full_text.append(" | ".join(row_text))
            
            extracted = "\n".join(full_text).strip()
            if not extracted:
                raise ValueError("DOCX file contains no extractable text.")
            return extracted
        except Exception as e:
            logger.error(f"Error parsing DOCX bytes: {e}")
            raise HTTPException(status_code=400, detail=f"Failed to extract text from DOCX: {str(e)}")

    @staticmethod
    def extract_text_from_txt_bytes(txt_bytes: bytes) -> str:
        """Decodes plain text bytes with fallback encodings"""
        encodings = ["utf-8", "latin-1", "windows-1252", "ascii"]
        for enc in encodings:
            try:
                text = txt_bytes.decode(enc).strip()
                if text:
                    return text
            except UnicodeDecodeError:
                continue
        raise HTTPException(status_code=400, detail="Failed to decode text file with standard encodings.")

    @classmethod
    async def parse_upload_file(cls, file: UploadFile, max_size_mb: int = 10) -> str:
        """Validates file format, size, and extracts text content"""
        if not file.filename:
            raise HTTPException(status_code=400, detail="Uploaded file has no filename.")
        
        contents = await file.read()
        file_size_mb = len(contents) / (1024 * 1024)
        
        if len(contents) == 0:
            raise HTTPException(status_code=400, detail=f"Uploaded file '{file.filename}' is empty.")
        
        if file_size_mb > max_size_mb:
            raise HTTPException(
                status_code=400,
                detail=f"File size ({file_size_mb:.2f} MB) exceeds allowed limit ({max_size_mb} MB)."
            )
        
        filename_lower = file.filename.lower()
        if filename_lower.endswith(".pdf"):
            return cls.extract_text_from_pdf_bytes(contents)
        elif filename_lower.endswith(".docx") or filename_lower.endswith(".doc"):
            return cls.extract_text_from_docx_bytes(contents)
        elif filename_lower.endswith(".txt"):
            return cls.extract_text_from_txt_bytes(contents)
        else:
            raise HTTPException(
                status_code=400,
                detail=f"Unsupported file format '{file.filename}'. Allowed formats: .pdf, .docx, .txt"
            )
