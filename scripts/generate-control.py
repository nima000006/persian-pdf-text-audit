"""Synthetic text-layer control, intentionally unshaped; not visual Persian typography."""
from reportlab.pdfgen import canvas
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
import os
font=os.environ.get('PERSIAN_FIXTURE_FONT','/usr/share/fonts/truetype/noto/NotoSansArabic-Regular.ttf')
pdfmetrics.registerFont(TTFont('PersianControl',font))
c=canvas.Canvas('fixtures/control.pdf',pagesize=(300,200),invariant=True)
c.setFont('PersianControl',26)
c.drawString(35,110,'نان')
c.save()
