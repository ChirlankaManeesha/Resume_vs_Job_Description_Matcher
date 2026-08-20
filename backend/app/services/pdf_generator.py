import io
from datetime import datetime
from reportlab.lib.pagesizes import letter
from reportlab.lib import colors
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, HRFlowable
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle

class PDFReportGenerator:
    @classmethod
    def generate_report(cls, match_data: dict) -> io.BytesIO:
        """Generates a professional PDF report from match analysis data"""
        buffer = io.BytesIO()
        doc = SimpleDocTemplate(
            buffer,
            pagesize=letter,
            rightMargin=40,
            leftMargin=40,
            topMargin=40,
            bottomMargin=40
        )

        styles = getSampleStyleSheet()
        
        # Custom typography styles
        title_style = ParagraphStyle(
            'ReportTitle',
            parent=styles['Heading1'],
            fontName='Helvetica-Bold',
            fontSize=20,
            leading=24,
            textColor=colors.HexColor("#0f172a")
        )
        subtitle_style = ParagraphStyle(
            'ReportSubtitle',
            parent=styles['Normal'],
            fontName='Helvetica',
            fontSize=10,
            leading=14,
            textColor=colors.HexColor("#64748b")
        )
        h2_style = ParagraphStyle(
            'SectionH2',
            parent=styles['Heading2'],
            fontName='Helvetica-Bold',
            fontSize=13,
            leading=16,
            textColor=colors.HexColor("#1e293b"),
            spaceBefore=10,
            spaceAfter=6
        )
        body_style = ParagraphStyle(
            'ReportBody',
            parent=styles['Normal'],
            fontName='Helvetica',
            fontSize=9.5,
            leading=13,
            textColor=colors.HexColor("#334155")
        )
        bold_body_style = ParagraphStyle(
            'ReportBoldBody',
            parent=styles['Normal'],
            fontName='Helvetica-Bold',
            fontSize=9.5,
            leading=13,
            textColor=colors.HexColor("#0f172a")
        )

        story = []

        # Header Title
        story.append(Paragraph("AI-Powered Resume Match Report", title_style))
        story.append(Paragraph(
            f"Generated on {datetime.now().strftime('%B %d, %Y at %H:%M')} | Candidate Privacy Protected",
            subtitle_style
        ))
        story.append(Spacer(1, 10))
        story.append(HRFlowable(width="100%", thickness=1.5, color=colors.HexColor("#3b82f6"), spaceAfter=15))

        # Overall Score Banner Table
        overall_score = match_data.get("overall_score", 0)
        classification = match_data.get("classification", "Evaluation")
        job_title = match_data.get("job_title", "Position")
        resume_name = match_data.get("resume_filename", "Resume")

        banner_data = [
            [
                Paragraph(f"<b>Target Position:</b> {job_title}<br/><b>Resume File:</b> {resume_name}", body_style),
                Paragraph(f"<font size=22 color='#2563eb'><b>{overall_score}%</b></font><br/><b>{classification}</b>", ParagraphStyle('CenterScore', parent=body_style, alignment=1))
            ]
        ]
        banner_table = Table(banner_data, colWidths=[360, 160])
        banner_table.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, -1), colors.HexColor("#f8fafc")),
            ('BOX', (0, 0), (-1, -1), 1, colors.HexColor("#e2e8f0")),
            ('PADDING', (0, 0), (-1, -1), 10),
            ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
        ]))
        story.append(banner_table)
        story.append(Spacer(1, 12))

        # Section Score Breakdown Table
        story.append(Paragraph("1. Dimension Score Breakdown", h2_style))
        breakdown_data = [
            ["Evaluation Dimension", "Weight", "Calculated Score", "Status"],
            ["Technical Skills", "40%", f"{match_data.get('skill_match', 0)}%", "Aligned" if match_data.get('skill_match', 0) >= 70 else "Gap Detected"],
            ["Experience Alignment", "25%", f"{match_data.get('experience_match', 0)}%", match_data.get('experience_status', 'Evaluated')],
            ["Responsibility Similarity", "20%", f"{match_data.get('responsibility_match', 0)}%", f"{match_data.get('responsibility_match', 0)}% Overlap"],
            ["Education Alignment", "10%", f"{match_data.get('education_match', 0)}%", match_data.get('education_status', 'Evaluated')],
            ["ATS Compatibility", "Audit", f"{match_data.get('ats_score', 0)}%", "High" if match_data.get('ats_score', 0) >= 80 else "Review"]
        ]
        breakdown_table = Table(breakdown_data, colWidths=[180, 80, 120, 140])
        breakdown_table.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor("#0f172a")),
            ('TEXTCOLOR', (0, 0), (-1, 0), colors.white),
            ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
            ('FONTSIZE', (0, 0), (-1, 0), 9),
            ('BOTTOMPADDING', (0, 0), (-1, 0), 6),
            ('BACKGROUND', (0, 1), (-1, -1), colors.HexColor("#ffffff")),
            ('GRID', (0, 0), (-1, -1), 0.5, colors.HexColor("#cbd5e1")),
            ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
            ('ROWBACKGROUNDS', (0, 1), (-1, -1), [colors.white, colors.HexColor("#f8fafc")])
        ]))
        story.append(breakdown_table)
        story.append(Spacer(1, 12))

        # Skills Summary
        story.append(Paragraph("2. Skills Analysis", h2_style))
        matched = ", ".join(match_data.get("matched_skills", [])) or "None identified"
        missing = ", ".join(match_data.get("missing_skills", [])) or "No major skill gaps identified"
        additional = ", ".join(match_data.get("additional_skills", [])[:8]) or "None"

        skills_content = [
            [Paragraph("<b>Matching Skills:</b>", bold_body_style), Paragraph(matched, body_style)],
            [Paragraph("<b>Missing / Gap Skills:</b>", bold_body_style), Paragraph(missing, body_style)],
            [Paragraph("<b>Additional Skills:</b>", bold_body_style), Paragraph(additional, body_style)],
        ]
        skills_table = Table(skills_content, colWidths=[130, 390])
        skills_table.setStyle(TableStyle([
            ('VALIGN', (0, 0), (-1, -1), 'TOP'),
            ('PADDING', (0, 0), (-1, -1), 5),
            ('LINEBELOW', (0, 0), (-1, -1), 0.5, colors.HexColor("#f1f5f9")),
        ]))
        story.append(skills_table)
        story.append(Spacer(1, 10))

        # Explainable Reasoning & Recommendations
        story.append(Paragraph("3. Recommendations & Explainability", h2_style))
        recs = match_data.get("recommendations", [])
        for rec in recs:
            story.append(Paragraph(f"• {rec}", body_style))
            story.append(Spacer(1, 3))

        story.append(Spacer(1, 15))
        # Privacy & Legal Footer
        story.append(HRFlowable(width="100%", thickness=0.5, color=colors.HexColor("#cbd5e1"), spaceAfter=8))
        story.append(Paragraph(
            "<b>Disclaimer:</b> This report is an AI-assisted compatibility assessment and does not constitute a hiring guarantee or recruitment decision. Temporary uploaded documents are deleted after processing.",
            subtitle_style
        ))

        doc.build(story)
        buffer.seek(0)
        return buffer
