import pytest
from app.parsers.document_parser import DocumentParser

def test_extract_txt():
    sample_bytes = "Software Developer with expertise in Java and React.".encode("utf-8")
    extracted = DocumentParser.extract_text_from_txt_bytes(sample_bytes)
    assert "Software Developer" in extracted
    assert "Java and React" in extracted

def test_extract_docx_roundtrip():
    import docx
    import io
    doc = docx.Document()
    doc.add_heading("Resume of John Doe", level=1)
    doc.add_paragraph("Skills: Python, FastAPI, Docker")
    buf = io.BytesIO()
    doc.save(buf)
    docx_bytes = buf.getvalue()

    extracted = DocumentParser.extract_text_from_docx_bytes(docx_bytes)
    assert "Resume of John Doe" in extracted
    assert "Python, FastAPI, Docker" in extracted
