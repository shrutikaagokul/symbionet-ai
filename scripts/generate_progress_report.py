"""Generate a factual, printable report from checked-in progress text and real captures."""
from pathlib import Path
from xml.sax.saxutils import escape
import re
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, PageBreak, Image, KeepTogether
from reportlab.lib import colors
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.enums import TA_LEFT
from reportlab.lib.utils import ImageReader
from reportlab.lib.pagesizes import A4
ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'output/pdf/symbionet-progress-report.pdf';OUT.parent.mkdir(parents=True,exist_ok=True)
styles=getSampleStyleSheet()
styles.add(ParagraphStyle(name='ReportTitle',fontName='Helvetica-Bold',fontSize=27,leading=32,textColor=colors.HexColor('#123D2C'),spaceAfter=16))
styles.add(ParagraphStyle(name='ReportHeading',fontName='Helvetica-Bold',fontSize=12,leading=17,textColor=colors.HexColor('#123D2C'),spaceBefore=16,spaceAfter=8,keepWithNext=True))
styles.add(ParagraphStyle(name='ReportBody',fontName='Helvetica',fontSize=9.3,leading=14,textColor=colors.HexColor('#334c3c'),spaceAfter=9))
styles.add(ParagraphStyle(name='Caption',fontName='Helvetica',fontSize=9,leading=13,textColor=colors.HexColor('#60735c'),spaceAfter=14))
def text(value):
    value=value.replace('–','-').replace('—','-').replace('’',"'")
    value=re.sub(r'`([^`]+)`',r'\1',value)
    return escape(value)
story=[]
source=(ROOT/'docs/PROGRESS_REPORT.md').read_text()
for block in source.split('\n\n'):
    block=block.strip()
    if not block:continue
    if block.startswith('# '):story.append(Paragraph(text(block[2:]),styles['ReportTitle']))
    elif block.startswith('## '):story.append(Paragraph(text(block[3:]),styles['ReportHeading']))
    else:story.append(Paragraph(text(block).replace('\n','<br/>'),styles['ReportBody']))
for title,filename,caption in [
    ('Evidence: network-wide allocation','baseline-comparison.png','Actual running application. The scenario uses synthetic data, so this comparison is a demonstration of computed allocation rather than verified industrial benefit. Values change after registrations, exchanges and scenario edits.'),
    ('Evidence: connected resource graph','knowledge-graph.png','Actual database-backed graph filtered to rice husk. Organisation/facility relationships, material supplies, demand records and intended uses are inspectable in the application. No partnership or industrial validation is implied.'),
    ('Evidence: controlled solver benchmark','controlled-benchmark.png','The same OR-Tools allocation engine solves an abstract synthetic graph. Independent greedy matching delivers 10 tonnes; coordinated allocation delivers 20 tonnes. The result is covered by deterministic unit and API tests.'),
    ('Evidence: forecast-based planning','forecast-planning.png','A selected forecast month supplies additional category-level constraints to both allocation methods. Registered inventory, availability and reservations still apply. Saved scenarios preserve the forecast history and model evaluation; the projection does not create inventory.')]:
    file=ROOT/'evidence'/filename
    if not file.exists():raise SystemExit(f'Missing actual evidence: {file}')
    story.extend([PageBreak(),Paragraph(title,styles['ReportHeading']),Paragraph(caption,styles['Caption'])])
    width,height=ImageReader(str(file)).getSize();scale=min(503/width,620/height)
    story.append(Image(str(file),width*scale,height*scale))
    story.append(Spacer(1,12));story.append(Paragraph('Source: evidence/'+filename+' | Captured 10 December 2026 | Synthetic demonstration',styles['Caption']))
def page(canvas,doc):
    canvas.saveState();w,h=A4
    canvas.setStrokeColor(colors.HexColor('#dce4d7'));canvas.line(44,h-33,w-44,h-33)
    canvas.setFont('Helvetica-Bold',8);canvas.setFillColor(colors.HexColor('#123D2C'));canvas.drawString(44,h-24,'SYMBIONET AI / TEAM RESOLUTE')
    canvas.setFont('Helvetica',8);canvas.setFillColor(colors.HexColor('#6b7a63'));canvas.drawRightString(w-44,h-24,'RE:MAKE - HED8-REIM-937622')
    canvas.line(44,35,w-44,35);canvas.drawString(44,23,'Progress as of 10 December 2026 - synthetic inputs; independent validation pending')
    canvas.drawRightString(w-44,23,str(doc.page));canvas.restoreState()
SimpleDocTemplate(str(OUT),pagesize=A4,rightMargin=44,leftMargin=44,topMargin=49,bottomMargin=49,title='SymbioNet AI - Progress Report',author='Team Resolute').build(story,onFirstPage=page,onLaterPages=page)
print(OUT)
