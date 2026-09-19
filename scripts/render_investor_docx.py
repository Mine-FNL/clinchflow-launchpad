#!/usr/bin/env python3
"""Render the investor one-pager source markdown into a one-page DOCX.

Style: clean, business-formal, investor-grade. One page if possible (the
markdown source is intentionally short). Two pages is acceptable.

Usage:
    python3 scripts/render_investor_docx.py
    # reads marketing/INVESTOR_ONE_PAGER.md
    # writes marketing/INVESTOR_ONE_PAGER.docx
"""

import re
from pathlib import Path

from docx import Document
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.shared import Pt, RGBColor, Inches

REPO_ROOT = Path(__file__).resolve().parent.parent
SRC = REPO_ROOT / "marketing" / "INVESTOR_ONE_PAGER.md"
OUT = REPO_ROOT / "marketing" / "INVESTOR_ONE_PAGER.docx"

NAVY = RGBColor(0x0F, 0x1F, 0x47)
ACCENT = RGBColor(0x7C, 0x3A, 0xED)  # the same purple used in the app
GREY = RGBColor(0x55, 0x55, 0x55)


def parse_markdown(md: str):
    """Tiny markdown parser — only handles the headings/lists/bold we use."""
    lines = md.splitlines()
    blocks = []
    i = 0
    while i < len(lines):
        line = lines[i].rstrip()
        if not line:
            i += 1
            continue
        if line.startswith("# "):
            blocks.append(("h1", line[2:].strip()))
            i += 1
        elif line.startswith("## "):
            blocks.append(("h2", line[3:].strip()))
            i += 1
        elif line.startswith("### "):
            blocks.append(("h3", line[4:].strip()))
            i += 1
        elif line.startswith("- "):
            items = []
            while i < len(lines) and lines[i].startswith("- "):
                items.append(lines[i][2:].strip())
                i += 1
            blocks.append(("ul", items))
        elif line.startswith("|"):
            rows = []
            while i < len(lines) and lines[i].startswith("|"):
                rows.append([c.strip() for c in lines[i].strip("|").split("|")])
                i += 1
            if len(rows) >= 2 and all(set(c) <= set("-: ") for c in rows[1]):
                blocks.append(("table", rows[0], rows[2:]))
            else:
                blocks.append(("table", rows[0], rows[1:]))
        elif line.startswith("---"):
            blocks.append(("hr", None))
            i += 1
        elif line.startswith("*") and line.endswith("*") and line != "*":
            blocks.append(("italic", line.strip("*").strip()))
            i += 1
        else:
            blocks.append(("p", line))
            i += 1
    return blocks


def add_inline_runs(paragraph, text: str, *, bold: bool = False, italic: bool = False):
    """Add inline-formatted runs to a paragraph. Handles **bold** segments."""
    # Split on **…** while keeping the delimiters as separate tokens.
    tokens = re.split(r"(\*\*[^*]+\*\*)", text)
    for token in tokens:
        if not token:
            continue
        if token.startswith("**") and token.endswith("**"):
            run = paragraph.add_run(token[2:-2])
            run.bold = True
        else:
            run = paragraph.add_run(token)
            if italic:
                run.italic = True
        run.font.size = Pt(10)
        run.font.name = "Calibri"


def render():
    md = SRC.read_text()
    blocks = parse_markdown(md)

    doc = Document()

    # Tight margins to maximize space on one page.
    for section in doc.sections:
        section.top_margin = Inches(0.6)
        section.bottom_margin = Inches(0.6)
        section.left_margin = Inches(0.7)
        section.right_margin = Inches(0.7)

    style = doc.styles["Normal"]
    style.font.name = "Calibri"
    style.font.size = Pt(10)

    for block in blocks:
        kind = block[0]
        if kind == "h1":
            p = doc.add_paragraph()
            p.alignment = WD_ALIGN_PARAGRAPH.LEFT
            run = p.add_run(block[1])
            run.bold = True
            run.font.size = Pt(20)
            run.font.color.rgb = NAVY
        elif kind == "h2":
            p = doc.add_paragraph()
            run = p.add_run(block[1])
            run.bold = True
            run.font.size = Pt(13)
            run.font.color.rgb = ACCENT
            p.paragraph_format.space_before = Pt(6)
            p.paragraph_format.space_after = Pt(2)
        elif kind == "h3":
            p = doc.add_paragraph()
            run = p.add_run(block[1])
            run.bold = True
            run.font.size = Pt(11)
            run.font.color.rgb = NAVY
        elif kind == "p":
            p = doc.add_paragraph()
            add_inline_runs(p, block[1])
            p.paragraph_format.space_after = Pt(2)
        elif kind == "italic":
            p = doc.add_paragraph()
            add_inline_runs(p, block[1], italic=True)
            p.alignment = WD_ALIGN_PARAGRAPH.CENTER
            for r in p.runs:
                r.font.color.rgb = GREY
                r.font.size = Pt(9)
        elif kind == "ul":
            for item in block[1]:
                p = doc.add_paragraph(style="List Bullet")
                add_inline_runs(p, item)
                p.paragraph_format.space_after = Pt(0)
        elif kind == "table":
            headers, rows = block[1], block[2]
            table = doc.add_table(rows=1 + len(rows), cols=len(headers))
            table.style = "Light Grid Accent 1"
            hdr_cells = table.rows[0].cells
            for i, h in enumerate(headers):
                hdr_cells[i].text = ""
                run = hdr_cells[i].paragraphs[0].add_run(h)
                run.bold = True
                run.font.size = Pt(9)
            for ri, row in enumerate(rows):
                for ci, cell in enumerate(row):
                    target = table.rows[ri + 1].cells[ci]
                    target.text = ""
                    run = target.paragraphs[0].add_run(cell)
                    run.font.size = Pt(9)
        elif kind == "hr":
            p = doc.add_paragraph()
            p.add_run().add_break()

    doc.save(OUT)
    print(f"Wrote {OUT} ({OUT.stat().st_size} bytes)")


if __name__ == "__main__":
    render()