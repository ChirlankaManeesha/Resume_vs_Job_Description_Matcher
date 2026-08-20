import os
from reportlab.lib.pagesizes import letter
from reportlab.lib import colors
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, HRFlowable
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
import docx

def create_sample_pdf(txt_path: str, pdf_path: str):
    with open(txt_path, "r", encoding="utf-8") as f:
        lines = f.readlines()

    doc = SimpleDocTemplate(pdf_path, pagesize=letter, rightMargin=50, leftMargin=50, topMargin=50, bottomMargin=50)
    styles = getSampleStyleSheet()
    
    title_style = ParagraphStyle('Title', parent=styles['Heading1'], fontSize=16, leading=20, textColor=colors.HexColor("#0f172a"))
    h2_style = ParagraphStyle('H2', parent=styles['Heading2'], fontSize=12, leading=15, textColor=colors.HexColor("#1e293b"), spaceBefore=10, spaceAfter=4)
    body_style = ParagraphStyle('Body', parent=styles['Normal'], fontSize=9.5, leading=13, textColor=colors.HexColor("#334155"))

    story = []
    for line in lines:
        line_s = line.strip()
        if not line_s:
            story.append(Spacer(1, 6))
        elif line_s.isupper() and len(line_s) < 40 and not "@" in line_s:
            story.append(Paragraph(line_s, h2_style))
            story.append(HRFlowable(width="100%", thickness=0.5, color=colors.HexColor("#cbd5e1"), spaceAfter=6))
        elif "@" in line_s or "Phone:" in line_s:
            story.append(Paragraph(line_s, title_style))
        else:
            story.append(Paragraph(line_s, body_style))

    doc.build(story)
    print(f"Generated PDF: {pdf_path}")

def create_sample_docx(txt_path: str, docx_path: str):
    with open(txt_path, "r", encoding="utf-8") as f:
        lines = f.readlines()

    doc = docx.Document()
    for line in lines:
        line_s = line.strip()
        if not line_s:
            continue
        elif line_s.isupper() and len(line_s) < 40 and not "@" in line_s:
            doc.add_heading(line_s, level=2)
        else:
            doc.add_paragraph(line_s)

    doc.save(docx_path)
    print(f"Generated DOCX: {docx_path}")

if __name__ == "__main__":
    res_dir = "sample_data/resumes"
    java_txt = os.path.join(res_dir, "java_developer_sample.txt")
    py_txt = os.path.join(res_dir, "python_developer_sample.txt")

    create_sample_pdf(java_txt, os.path.join(res_dir, "java_developer_sample.pdf"))
    create_sample_docx(py_txt, os.path.join(res_dir, "python_developer_sample.docx"))
