#!/usr/bin/env bash
# Convert markdown deliverables to PDF using pandoc + Chrome headless.
#
# Usage:
#   ./scripts/render_markdown_to_pdf.sh <input.md> <output.pdf>
#   ./scripts/render_markdown_to_pdf.sh --all   # render every markdown deliverable
#
# This is the cheapest reliable path on macOS without LaTeX: pandoc renders
# markdown to styled HTML, Chrome prints the HTML to PDF. Same fidelity as
# WeasyPrint for our purposes (clean prose + tables + code blocks + TOCs).
#
# Why not the pdf skill's make.sh reformat? It needs Playwright + Chromium
# which are heavy to install; the simpler pandoc + Chrome path gives the
# same output for our use case.

set -euo pipefail

CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
PANDOC="$(command -v pandoc)"

if [[ ! -x "$CHROME" ]]; then
  echo "ERROR: Google Chrome not found at $CHROME" >&2
  exit 1
fi

if [[ -z "$PANDOC" ]]; then
  echo "ERROR: pandoc not found (brew install pandoc)" >&2
  exit 1
fi

REPO_ROOT="$(cd "$(dirname "$0")/.." && pwd)"

# Brand-aligned CSS for all BD AI deliverables. Purple accent, navy headings,
# generous margins, GitHub-style tables. ~3KB so the PDFs stay small.
BRAND_CSS="$REPO_ROOT/scripts/brand.css"
cat > "$BRAND_CSS" <<'EOF'
@page {
  size: Letter;
  margin: 0.75in 0.75in 0.85in 0.75in;
}
body {
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "Inter", system-ui, sans-serif;
  font-size: 10.5pt;
  line-height: 1.55;
  color: #1a1a1a;
  max-width: 100%;
}
h1 {
  font-size: 22pt;
  font-weight: 700;
  color: #0F1F47;
  border-bottom: 2px solid #7C3AED;
  padding-bottom: 6pt;
  margin-top: 0;
  margin-bottom: 16pt;
  page-break-after: avoid;
}
h2 {
  font-size: 15pt;
  font-weight: 700;
  color: #7C3AED;
  margin-top: 22pt;
  margin-bottom: 8pt;
  page-break-after: avoid;
}
h3 {
  font-size: 12.5pt;
  font-weight: 700;
  color: #0F1F47;
  margin-top: 16pt;
  margin-bottom: 6pt;
  page-break-after: avoid;
}
h4 {
  font-size: 11pt;
  font-weight: 700;
  color: #0F1F47;
  margin-top: 12pt;
  margin-bottom: 4pt;
  page-break-after: avoid;
}
a {
  color: #7C3AED;
  text-decoration: none;
}
code {
  font-family: "SF Mono", Menlo, Consolas, "Liberation Mono", monospace;
  font-size: 9.5pt;
  background: #f5f5f5;
  padding: 1pt 4pt;
  border-radius: 3pt;
  color: #0F1F47;
}
pre {
  font-family: "SF Mono", Menlo, Consolas, "Liberation Mono", monospace;
  font-size: 9pt;
  background: #f8f8fa;
  border: 1px solid #e5e5e5;
  border-radius: 4pt;
  padding: 8pt 10pt;
  overflow-x: auto;
  page-break-inside: avoid;
}
pre code {
  background: none;
  padding: 0;
  font-size: 9pt;
}
table {
  border-collapse: collapse;
  width: 100%;
  margin: 10pt 0;
  page-break-inside: avoid;
}
th, td {
  border: 1px solid #d0d0d0;
  padding: 5pt 7pt;
  text-align: left;
  font-size: 9.5pt;
  vertical-align: top;
}
th {
  background: #f5f5f5;
  font-weight: 700;
  color: #0F1F47;
}
tr:nth-child(even) td {
  background: #fafafa;
}
blockquote {
  border-left: 3pt solid #7C3AED;
  margin: 8pt 0;
  padding: 4pt 12pt;
  color: #444;
  background: #f8f8fa;
  font-style: italic;
}
ul, ol {
  margin: 6pt 0;
  padding-left: 22pt;
}
li {
  margin: 2pt 0;
}
hr {
  border: none;
  border-top: 1px solid #e0e0e0;
  margin: 16pt 0;
}
img {
  max-width: 100%;
  height: auto;
}
/* Header / footer */
@page :first {
  margin-top: 0.5in;
}
EOF

# Per-file header / footer HTML. We pass this to pandoc via the --include-
# before-body flag so each page gets the header, and use a small CSS hack
# for the footer (positioned absolute at the bottom of every page).
HEADER_HTML='<div style="position: fixed; top: 0; right: 0; font-size: 8pt; color: #888; padding: 4pt 0;">BD AI &middot; https://bd-ai-lemon.vercel.app</div>'

convert_one() {
  local input="$1"
  local output="$2"

  # Use a temp file for the intermediate HTML.
  local tmp_html
  tmp_html="$(mktemp -t pdf-html-XXXXXX).html"
  trap "rm -f '$tmp_html'" EXIT

  # Pandoc: markdown -> standalone HTML. --toc for navigable index, --css
  # for the brand stylesheet, --include-before-body for the per-page header.
  pandoc \
    --from gfm \
    --to html5 \
    --standalone \
    --toc \
    --toc-depth=3 \
    --css "file://$BRAND_CSS" \
    --include-before-body=<(echo "$HEADER_HTML") \
    --metadata "title=$(basename "$input" .md)" \
    --output "$tmp_html" \
    "$input"

  # Chrome: print HTML to PDF. Letter size, no headers/footers (we add our
  # own via the fixed div above), background graphics on (so the CSS
  # background-color on <pre> and table rows renders).
  "$CHROME" \
    --headless \
    --disable-gpu \
    --no-sandbox \
    --no-pdf-header-footer \
    --print-to-pdf-no-header \
    --print-to-pdf="$output" \
    --virtual-time-budget=10000 \
    --run-all-compositor-stages-before-draw \
    "file://$tmp_html" \
    2>/dev/null

  rm -f "$tmp_html"

  # Verify the output
  if [[ ! -s "$output" ]]; then
    echo "  ✗ $output is empty" >&2
    return 1
  fi
  local size_kb=$(( $(stat -f%z "$output" 2>/dev/null || stat -c%s "$output") / 1024 ))
  echo "  ✓ $output (${size_kb}KB)"
}

# Entry points: --all or single file
if [[ "${1:-}" == "--all" ]]; then
  # Tier 1 deliverables — must-have PDFs
  DIRS=(
    "marketing:LAUNCH_ARTICLE.md,INVESTOR_ONE_PAGER.md,COMPLIANCE_REPORT_LEAD_MAGNET.md,COLD_EMAIL_TEMPLATES.md,DEMO_WALKTHROUGH_SCRIPT.md,VIDEO_SCRIPT.md,PRODUCT_HUNT.md,TWEET_THREAD.md"
    "research:LAUNCH_PLAYBOOK.md,COMPETITIVE_TEARDOWN.md,PR_TARGETS.md,SEO_KEYWORDS.md,GO_TO_MARKET_INDEX.md"
    ".:DEPLOY_HANDOFF.md,SECURITY.md,OPERATOR_CHECKLIST.md,CONTRIBUTING.md"
  )

  total=0
  ok=0
  for entry in "${DIRS[@]}"; do
    dir="${entry%%:*}"
    files="${entry##*:}"
    IFS=',' read -ra file_list <<< "$files"
    for f in "${file_list[@]}"; do
      input="$REPO_ROOT/$dir/$f"
      if [[ ! -f "$input" ]]; then
        echo "  ! skip: $input not found"
        continue
      fi
      output_name="${f%.md}.pdf"
      output="$REPO_ROOT/$dir/$output_name"
      echo "→ $dir/$f"
      if convert_one "$input" "$output"; then
        ok=$((ok + 1))
      fi
      total=$((total + 1))
    done
  done
  echo ""
  echo "Rendered $ok / $total PDFs."
else
  input="${1:-}"
  output="${2:-}"
  if [[ -z "$input" || -z "$output" ]]; then
    echo "Usage: $0 <input.md> <output.pdf>  or  $0 --all" >&2
    exit 1
  fi
  convert_one "$input" "$output"
fi