#!/usr/bin/env python3
"""
Builds the Adjusted Plan PDF - reconciling old-plan.pdf with the existing honeypot.

Run:  python build_adjusted_plan_pdf.py
Output: adjusted-plan.pdf (same directory).
"""
import os

from reportlab.lib.pagesizes import A4
from reportlab.lib.units import cm
from reportlab.lib import colors
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.enums import TA_LEFT, TA_CENTER, TA_JUSTIFY
from reportlab.platypus.doctemplate import SimpleDocTemplate
from reportlab.platypus.tableofcontents import TableOfContents
from reportlab.platypus import (
    Paragraph, Spacer, PageBreak, Preformatted, Table, TableStyle
)

HERE = os.path.dirname(os.path.abspath(__file__))
PDF_PATH = os.path.join(HERE, "adjusted-plan.pdf")

ACCENT = colors.HexColor("#0b3d66")
ACCENT2 = colors.HexColor("#14608c")
GREY = colors.HexColor("#666666")
CODE_BG = colors.HexColor("#f2f4f7")
CODE_BORDER = colors.HexColor("#d5dbe3")
ALT_ROW = colors.HexColor("#eef3f8")


def esc(s):
    return s.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")


_ss = getSampleStyleSheet()

body = ParagraphStyle(
    "Body", parent=_ss["Normal"], fontName="Helvetica", fontSize=9.6,
    leading=13.8, spaceAfter=5, alignment=TA_JUSTIFY,
)
bullet = ParagraphStyle(
    "Bullet", parent=body, leftIndent=14, bulletIndent=2, spaceAfter=2.5,
    alignment=TA_LEFT,
)
h1 = ParagraphStyle(
    "H1", parent=_ss["Heading1"], fontName="Helvetica-Bold", fontSize=15.5,
    leading=19, spaceBefore=8, spaceAfter=6, textColor=ACCENT,
)
h2 = ParagraphStyle(
    "H2", parent=_ss["Heading2"], fontName="Helvetica-Bold", fontSize=12,
    leading=15.5, spaceBefore=7, spaceAfter=4, textColor=ACCENT2,
)
h3 = ParagraphStyle(
    "H3", parent=_ss["Heading3"], fontName="Helvetica-Bold", fontSize=10.2,
    leading=13, spaceBefore=5, spaceAfter=2.5, textColor=ACCENT2,
)
code = ParagraphStyle(
    "Code", parent=_ss["Code"], fontName="Courier", fontSize=7.8,
    leading=10, spaceAfter=5, backColor=CODE_BG,
    borderColor=CODE_BORDER, borderWidth=0.5, borderPadding=4,
    leftIndent=0, alignment=TA_LEFT,
)
cellhead = ParagraphStyle(
    "cellhead", parent=body, fontName="Helvetica-Bold", fontSize=8.4,
    leading=10.5, spaceAfter=0, textColor=colors.white, alignment=TA_LEFT,
)
cellbody = ParagraphStyle(
    "cellbody", parent=body, fontName="Helvetica", fontSize=8.0,
    leading=10.2, spaceAfter=1, alignment=TA_LEFT,
)
title_style = ParagraphStyle(
    "Title", parent=_ss["Title"], fontName="Helvetica-Bold", fontSize=23,
    leading=28, alignment=TA_CENTER, textColor=colors.white,
)
subtitle_style = ParagraphStyle(
    "Subtitle", parent=_ss["Normal"], fontName="Helvetica", fontSize=12.5,
    leading=17, alignment=TA_CENTER, textColor=colors.HexColor("#dce8f2"),
)


def H1(t):
    return Paragraph(esc(t), h1)


def H2(t):
    return Paragraph(esc(t), h2)


def H3(t):
    return Paragraph(esc(t), h3)


def B(t):
    return Paragraph(t, body)


def BU(t):
    return Paragraph(t, bullet, bulletText="\u2022")


def C(t):
    return Preformatted(t.rstrip("\n"), code)


class DocTemplate(SimpleDocTemplate):
    def afterFlowable(self, flowable):
        if isinstance(flowable, Paragraph):
            name = flowable.style.name
            text = flowable.getPlainText()
            if name in ("H1", "H2", "H3"):
                level = {"H1": 0, "H2": 1, "H3": 2}[name]
                key = "h%d-%s" % (level, text[:28].lower().replace(" ", "-"))
                self.notify("TOCEntry", (level, text, self.page))
                try:
                    self.canv.bookmarkPage(key)
                    self.canv.addOutlineEntry(text, key, level=level, closed=False)
                except Exception:
                    pass


def footer(canvas, doc):
    canvas.saveState()
    canvas.setFont("Helvetica", 8)
    canvas.setFillColor(GREY)
    canvas.drawCentredString(A4[0] / 2.0, 1.05 * cm,
                             "Adjusted Plan - Live Maritime Traffic Simulation")
    canvas.drawRightString(A4[0] - 1.8 * cm, 1.05 * cm, "Page %d" % doc.page)
    canvas.restoreState()


def cover(canvas, doc):
    canvas.saveState()
    canvas.setFillColor(ACCENT)
    canvas.rect(0, 0, A4[0], A4[1], stroke=0, fill=1)
    canvas.setFillColor(ACCENT2)
    canvas.rect(0, A4[1] - 3.2 * cm, A4[0], 3.2 * cm, stroke=0, fill=1)
    canvas.setFillColor(colors.white)
    canvas.setFont("Helvetica", 11)
    canvas.drawCentredString(A4[0] / 2.0, A4[1] - 2.2 * cm,
                             "Reconciled Project Plan - Maritime Honeypot")
    canvas.restoreState()


story = []

# ---------------------------------------------------------------- cover
story.append(Spacer(1, 0.30 * A4[1]))
story.append(Paragraph("Adjusted Plan", title_style))
story.append(Spacer(1, 8))
story.append(Paragraph("Live Maritime Traffic Simulation (Ghost Ship)", subtitle_style))
story.append(Spacer(1, 4))
story.append(Paragraph(
    "Reconciling old-plan.pdf with the existing, documented honeypot "
    "so the real codebase becomes the baseline for the new feature.",
    subtitle_style))
story.append(Spacer(1, 22))
story.append(Paragraph("Derived from code inspection + old-plan.pdf", subtitle_style))
story.append(PageBreak())

# ---------------------------------------------------------------- TOC
story.append(H1("Contents"))
toc = TableOfContents()
toc.levelStyles = [
    ParagraphStyle("toc0", fontName="Helvetica-Bold", fontSize=10, leading=14,
                   leftIndent=0, spaceAfter=3),
    ParagraphStyle("toc1", fontName="Helvetica", fontSize=9.2, leading=12.5,
                   leftIndent=14, spaceAfter=2),
    ParagraphStyle("toc2", fontName="Helvetica", fontSize=8.8, leading=12,
                   leftIndent=28, spaceAfter=1.5),
]
story.append(toc)
story.append(PageBreak())

story.append(H1("1. Purpose and Context"))
story.append(B(
    "This document is a <b>revised project plan</b>. It takes the goals and decisions "
    "from <b>old-plan.pdf</b> (\"Ship Honeynet - Live Maritime Traffic Simulation\") and "
    "re-bases them onto the <b>actual, documented codebase</b> described in "
    "<b>Maritime-Honeypot-Documentation.pdf</b>. The original plan assumed a broader "
    "\"Ship Honeynet\" than what exists in this repository, and some of its assumptions "
    "contradict how the current code really works. The aim here is to keep every useful "
    "decision from old-plan.pdf while correcting the parts that must change to fit "
    "reality."))
story.append(B(
    "Two source documents are the inputs to this plan: <b>old-plan.pdf</b> (the original "
    "feature plan) and <b>Maritime-Honeypot-Documentation.pdf</b> (the architectural "
    "description of the existing SNARE + Tanner + VDR + Suricata honeypot, generated from "
    "source inspection)."))

story.append(H1("2. What old-plan.pdf Proposes"))
story.append(B(
    "The original plan targets a single new capability: a <b>\"ghost ship\" digital "
    "twin</b> that impersonates a real vessel's MMSI and mirrors its live position, "
    "speed, heading and static identity, then generates a coherent stream of maritime "
    "traffic to feed the honeynet. Its headline architecture is organised into three "
    "planes:"))
story.append(BU(
    "<b>Control plane</b> - a web UI/API for MMSI selection and start/stop."))
story.append(BU(
    "<b>Data plane</b> - AIS ingest, a vessel-state store, and a traffic generator."))
story.append(BU(
    "<b>Output plane</b> - an NMEA TCP server on :10110, a VSAT log feed, and a "
    "Parquet recorder."))
story.append(B(
    "It mandates OpenWaters AIS (not AISStream) with a free personal token and a dynamic "
    "bounding box; a Redis-backed, six-container deployment; strict Python 3.12 coding "
    "standards (ruff, mypy --strict, pydantic, pre-commit); and a six-phase delivery "
    "schedule with a six-member team allocation."))

story.append(H1("3. What the Current Codebase Already Has"))
story.append(B(
    "The existing repository already implements a maritime honeypot, and - importantly "
    "- it already covers <b>part</b> of what old-plan.pdf treats as new work:"))
story.append(BU(
    "<b>SNARE</b> serves a cloned Cobham Sailor satellite-terminal web UI on port 80 and "
    "forwards every request to Tanner."))
story.append(BU(
    "<b>Tanner</b> classifies visitors, emulates vulnerabilities, and stores sessions in "
    "Redis (:6379), with a REST API (:8092) and dashboard (:8091)."))
story.append(BU(
    "<b>VDR player</b> (vdr_player) replays a recorded NMEA file over TCP on port "
    "<b>:50100</b>."))
story.append(BU(
    "<b>VDR receiver</b> (vdr_receiver) consumes those NMEA sentences (GGA/HDG/GSV) "
    "and an AIS feed from <b>stream.aisstream.io</b>, then writes two live status files "
    "(getHeadBarStatus.html / getSysStatus.html) into the shared "
    "<b>./data/snare/pages/cobham</b> folder that SNARE serves - this is the existing "
    "\"VSAT feed\"."))
story.append(BU(
    "<b>Suricata</b> sniffs the host interface, and <b>docker-compose.yml</b> ties the "
    "nine services together with networks vdr_local / cowrie_local / tanner_local."))
story.append(B(
    "In short: the honeypot side is built and working; the <b>live traffic-generation "
    "side</b> (user-selectable MMSI, dynamic AIS, dead reckoning, NMEA/AIS encoding, "
    "control plane, recorder) does not yet exist - and that is what the adjusted plan "
    "will deliver, by extending the VDR subsystem rather than duplicating the honeypot."))

def _cell(t, head=False):
    return Paragraph(t, cellhead if head else cellbody)


story.append(H1("4. Gap Analysis"))
story.append(B(
    "The table below contrasts the assumptions in old-plan.pdf with how the code "
    "actually behaves, as documented. Each row is an adjustment point that Section 5 "
    "resolves."))

gap_rows = [
    [_cell("Area", True), _cell("old-plan.pdf (proposed)", True), _cell("Current codebase (documented)", True)],
    [_cell("AIS source"),
     _cell("OpenWaters AIS (wss://ais.openwaters.io/v1/stream), personal token, dynamic bbox; AISStream explicitly deprecated."),
     _cell("vdr_receiver uses <b>stream.aisstream.io</b> with a <b>hardcoded API key</b> and fixed MMSI 244615779.")],
    [_cell("NMEA feed"),
     _cell("New nmea-server on <b>:10110</b> with Redis fan-out."),
     _cell("vdr_player replays NMEA over TCP <b>:50100</b>, consumed directly by vdr_receiver (no Redis, no fan-out).")],
    [_cell("Sentences"),
     _cell("GGA, RMC, VTG, HDT, ROT, DPT/MWV."),
     _cell("Only <b>GGA, HDG, GSV</b> are parsed (HDG not HDT; GSV omitted in old-plan).")],
    [_cell("Vessel model"),
     _cell("Dead reckoning, static/dynamic AIS merge, AIS encoding."),
     _cell("None - receiver just parses and writes two status files.")],
    [_cell("Control plane"),
     _cell("FastAPI web UI :8000 + Redis command streams."),
     _cell("None (attacker UI = Cobham terminal; admin UI = Tanner dashboard).")],
    [_cell("Recorder"),
     _cell("Parquet writer (raw AIS + generated NMEA)."),
     _cell("None.")],
    [_cell("Redis"),
     _cell("Dedicated redis:7-alpine."),
     _cell("Tanner already uses tanner_redis:6379.")],
    [_cell("VSAT output"),
     _cell("A \"VSAT log feed\" component."),
     _cell("Already exists via the shared ./data/snare/pages volume (getHeadBarStatus / getSysStatus).")],
    [_cell("Python"),
     _cell("Python 3.12+ uniformly."),
     _cell("Mixed: snare 3.11, vdr python:alpine3.19 (3.12), tanner alpine:3.15 (3.9).")],
    [_cell("Tooling"),
     _cell("ruff + mypy + pydantic + pre-commit + CI."),
     _cell("None of these exist (aiohttp, unpinned deps, empty crlf.py / sqlite.py stubs, no type hints).")],
    [_cell("Network"),
     _cell("Joins an external \"honeynet\" network."),
     _cell("Repo defines vdr_local / cowrie_local / tanner_local; no honeynet (likely in sibling HoneyShipv01).")],
]

gap_table = Table(gap_rows, colWidths=[58, 218, 212], repeatRows=1)
gap_table.setStyle(TableStyle([
    ("BACKGROUND", (0, 0), (-1, 0), ACCENT),
    ("GRID", (0, 0), (-1, -1), 0.4, CODE_BORDER),
    ("VALIGN", (0, 0), (-1, -1), "TOP"),
    ("BACKGROUND", (0, 1), (0, -1), ALT_ROW),
    ("LEFTPADDING", (0, 0), (-1, -1), 4),
    ("RIGHTPADDING", (0, 0), (-1, -1), 4),
    ("TOPPADDING", (0, 0), (-1, -1), 3),
    ("BOTTOMPADDING", (0, 0), (-1, -1), 3),
]))
story.append(gap_table)
story.append(Spacer(1, 8))

story.append(H1("5. Revised Architecture (the Adjusted Plan)"))
story.append(B(
    "The adjusted plan <b>extends the existing VDR subsystem</b> rather than replacing "
    "the honeypot. SNARE, Tanner and Suricata stay exactly as documented. The new work "
    "replaces the thin vdr_player/vdr_receiver pair with a proper traffic-generation "
    "stack, while <b>preserving the shared-volume \"VSAT feed\"</b> that makes the Cobham "
    "terminal appear live."))
story.append(C("""\
Control plane (NEW)        Data plane (NEW / REWORKED)         Output plane
+------------------+     +----------------------------+    +----------------------------+
| web-api :8000    |---->| redis (state + streams)    |    | nmea-server :10110 (fanout) |
| MMSI select      |     |   state:<mmsi> hash        |    | vsat-feeder -> ./data/snare |
| start / stop     |     |   commands stream          |    |   /pages/cobham/{getSys,    |
| live status      |     |   ais:raw / nmea:generated |    |    getHeadBar}Status.html   |
+------------------+     +----------------------------+    | recorder (Parquet)         |
                          | ais-ingest (OpenWaters)    |    +----------------------------+
                          | traffic-gen (dead reckoning,
                          |   NMEA + AIS encode)       |
                          +----------------------------+
        --- all new services join the honeynet network ---
        --- existing SNARE + Tanner + Suricata unchanged ---
"""))
story.append(B(
    "The defining principle remains cross-component consistency: a single vessel-state "
    "vector in Redis is the source of truth, every emitted sentence derives from that "
    "state and a single UTC clock, and the same state also drives the two Cobham status "
    "files so the web terminal never contradicts the NMEA stream."))

story.append(H1("6. Component Mapping (what changes)"))
story.append(B(
    "Each old-plan component is mapped onto the existing codebase as follows. "
    "\"Build\" means a new component; \"Rework\" means adapting an existing one; "
    "\"Keep\" means no change; \"Replace\" means an existing piece is superseded."))
story.append(BU(
    "<b>redis</b> - Build a <i>dedicated</i> traffic-sim Redis (do not overload "
    "tanner_redis). Holds state:<mmsi>, the commands stream, and the ais:raw / "
    "nmea:generated pub/sub channels."))
story.append(BU(
    "<b>ais-ingest</b> - <b>Rework</b> vdr_receiver's AIS path: switch from aisstream.io "
    "to OpenWaters (/v1/stream), load OPENWATERS_AIS_TOKEN from the environment, add a "
    "dynamic bounding box and user-selected MMSI, and write vessel state to Redis instead "
    "of the status files."))
story.append(BU(
    "<b>traffic-gen</b> - Build the ship-state model with dead reckoning and static/"
    "dynamic AIS merge, emitting NMEA (GGA/RMC/VTG/HDT/ROT/DPT <b>plus</b> the HDG/GSV "
    "the Cobham antenna pages need) and AIS (!AIVDM Type 1/2/3, Type 5)."))
story.append(BU(
    "<b>nmea-server</b> - Build the TCP fan-out on <b>:10110</b>. This <b>replaces</b> "
    "vdr_player's replay role for live mode; keep Hakefjord/Calvi replay as an offline "
    "\"demo mode\"."))
story.append(BU(
    "<b>vsat-feeder</b> - <b>Replace</b> vdr_receiver's file-writing: a small service (or "
    "a traffic-gen output) that translates the canonical state into "
    "getHeadBarStatus.html / getSysStatus.html in the shared ./data/snare/pages/cobham "
    "folder."))
story.append(BU(
    "<b>web-api</b> - Build the FastAPI control plane on :8000 (MMSI input, start/stop, "
    "status), publishing to the Redis commands stream (no Docker socket)."))
story.append(BU(
    "<b>recorder</b> - Build the Parquet writer subscribing to ais:raw and "
    "nmea:generated."))
story.append(BU(
    "<b>vdr_player / vdr_receiver</b> - Superseded for live operation; retain only as a "
    "recorded-replay fallback until the live path is proven."))
story.append(BU(
    "<b>SNARE / Tanner / Suricata</b> - <b>Keep</b> entirely unchanged."))

story.append(H1("7. Revised Locked Decisions"))
story.append(B(
    "The following replace old-plan.pdf's \"Key Technical Decisions (Locked)\" section, "
    "incorporating the corrections required by the existing code."))
story.append(BU(
    "<b>AIS source:</b> OpenWaters AIS /v1/stream, personal token via "
    "OPENWATERS_AIS_TOKEN env var (never committed). This fully supersedes the current "
    "aisstream.io + hardcoded key."))
story.append(BU(
    "<b>NMEA port:</b> standardise on <b>:10110</b> for the live fan-out; retire the "
    "current :50100 (the VDRplayer README already cites 10110 as the conventional NMEA "
    "port)."))
story.append(BU(
    "<b>Sentences:</b> keep <b>GGA + HDG + GSV</b> (required by the Cobham antenna "
    "pages) and add RMC/VTG/HDT/ROT/DPT for chartplotter completeness."))
story.append(BU(
    "<b>VSAT feed:</b> preserve the shared-volume mechanism; the feeder writes "
    "getHeadBarStatus.html / getSysStatus.html from the same state vector."))
story.append(BU(
    "<b>State store:</b> dedicated Redis (separate from tanner_redis)."))
story.append(BU(
    "<b>Standards:</b> Python 3.12 + ruff + mypy + pydantic + pre-commit apply to the "
    "new components only; the legacy honeypot is out of scope for the retrofit."))
story.append(BU(
    "<b>Recording:</b> Parquet, two partitions (raw AIS / generated NMEA)."))

story.append(H1("8. Container & Service Plan"))
story.append(B(
    "Six new containers are added; two existing ones are replaced; the rest are "
    "untouched."))
container_rows = [
    [_cell("Service", True), _cell("Action", True), _cell("Base image / port", True), _cell("Result", True)],
    [_cell("traffic-redis"), _cell("Build"), _cell("redis:7-alpine (6379, internal)"),
     _cell("Vessel state + command stream + pub/sub channels")],
    [_cell("ais-ingest"), _cell("Rework vdr_receiver"), _cell("python:3.12 (8001 health)"),
     _cell("OpenWaters client, dynamic bbox, MMSI filter, writes state")],
    [_cell("traffic-gen"), _cell("Build"), _cell("python:3.12 (8002 health)"),
     _cell("Dead reckoning, NMEA + AIS encode, cross-consistency")],
    [_cell("nmea-server"), _cell("Build / replace vdr_player"), _cell(":10110"),
     _cell("TCP fan-out from Redis")],
    [_cell("vsat-feeder"), _cell("Replace vdr_receiver writer"), _cell("python:3.12"),
     _cell("Writes getSys / getHeadBar status to ./data/snare/pages/cobham")],
    [_cell("web-api"), _cell("Build"), _cell("python:3.12 (:8000)"),
     _cell("FastAPI MMSI select + start/stop + status")],
    [_cell("recorder"), _cell("Build"), _cell("python:3.12"),
     _cell("Parquet (raw AIS / generated NMEA)")],
    [_cell("snare / tanner / suricata"), _cell("Keep"), _cell("as documented"),
     _cell("No change")],
]
ct = Table(container_rows, colWidths=[95, 140, 130, 123], repeatRows=1)
ct.setStyle(TableStyle([
    ("BACKGROUND", (0, 0), (-1, 0), ACCENT),
    ("GRID", (0, 0), (-1, -1), 0.4, CODE_BORDER),
    ("VALIGN", (0, 0), (-1, -1), "TOP"),
    ("BACKGROUND", (0, 1), (0, -1), ALT_ROW),
    ("LEFTPADDING", (0, 0), (-1, -1), 4),
    ("RIGHTPADDING", (0, 0), (-1, -1), 4),
    ("TOPPADDING", (0, 0), (-1, -1), 3),
    ("BOTTOMPADDING", (0, 0), (-1, -1), 3),
]))
story.append(ct)
story.append(Spacer(1, 6))

story.append(H1("9. Networking and Volumes"))
story.append(BU(
    "<b>honeynet network:</b> add a shared external network in docker-compose.yml (the "
    "repo currently only defines vdr_local / cowrie_local / tanner_local). The sibling "
    "HoneyShipv01 checkout referenced by the compose build paths is the likely owner of "
    "that network."))
story.append(BU(
    "<b>Fix build paths:</b> change vdr_player/vdr_receiver build contexts from "
    "../HoneyShipv01/vdr/... to the in-repo vdr/ folder (or vice versa) so the build is "
    "reproducible."))
story.append(BU(
    "<b>Published ports:</b> only :8000 (web-api) and :10110 (nmea-server) are exposed "
    "to the host; everything else is internal."))
story.append(BU(
    "<b>Volumes:</b> redis-data (named); ./recordings (bind); and the existing shared "
    "./data/snare/pages mount consumed by vsat-feeder and SNARE."))
story.append(BU(
    "<b>Health checks:</b> each Python service exposes /healthz; depends_on uses "
    "condition: service_healthy."))

story.append(H1("10. Coding-Standards Reconciliation"))
story.append(B(
    "old-plan.pdf's coding standards are sound but do not match the existing codebase "
    "(which has no type hints, no ruff/mypy/pydantic, no CI, and even two empty stub "
    "modules). The adjustment is therefore a <b>scoping rule</b>, not a weakening of the "
    "standards:"))
story.append(BU(
    "<b>New components</b> (traffic-redis, ais-ingest, traffic-gen, nmea-server, "
    "vsat-feeder, web-api, recorder) follow old-plan.pdf fully: Python 3.12, ruff, "
    "mypy --strict, pydantic models for cross-boundary data, Google-style docstrings, "
    "88-char lines, <=30-line methods, pre-commit (ruff + mypy + detect-secrets), and "
    "GitHub Actions CI."))
story.append(BU(
    "<b>Legacy components</b> (snare, tanner, vdr, suricata) are treated as out of "
    "scope: they keep their current style. The two empty stubs (crlf.py, sqlite.py) and "
    "the hardcoded AIS key are fixed as hygiene items in Phase 0, not as a full "
    "retrofit."))
story.append(BU(
    "<b>Repository bootstrap:</b> add pyproject.toml, .pre-commit-config.yaml and the CI "
    "workflow for the new code tree (src/honeynet_traffic/), mirroring old-plan.pdf's "
    "proposed layout."))
story.append(B(
    "This keeps the beginner programmer's role intact: those NMEA formatter functions "
    "live in the new, strictly-typed tree and remain pure, typed-input/string-output "
    "functions with no Docker or networking."))

story.append(H1("11. Phased Plan and Milestones"))
story.append(B(
    "The phases mirror old-plan.pdf's six phases but add a Phase 0 baseline grounded in "
    "the documented reality."))
phase_rows = [
    [_cell("Phase", True), _cell("Goal", True), _cell("Demoable outcome", True)],
    [_cell("0 - Baseline"),
     _cell("Freeze current behaviour; remove hardcoded AIS key; fix ../HoneyShipv01 build paths; re-point vdr build contexts."),
     _cell("Repo still runs; no live secrets in source.")],
    [_cell("1 - AIS ingest"),
     _cell("OpenWaters client + personal token + dynamic bbox + MMSI filter -> Redis state."),
     _cell("CLI prints live vessel state for a chosen MMSI.")],
    [_cell("2 - Traffic gen"),
     _cell("Ship state model + dead reckoning + NMEA (GGA/HDG/GSV/RMC/VTG/HDT/ROT/DPT) + AIS encode."),
     _cell("nc localhost 10110 shows a coherent NMEA stream.")],
    [_cell("3 - Output"),
     _cell("nmea-server :10110 fan-out + vsat-feeder writing the Cobham status files."),
     _cell("Cobham web UI shows live, consistent gauges.")],
    [_cell("4 - Recording + control"),
     _cell("Parquet recorder + FastAPI web-api :8000 (MMSI select / start-stop)."),
     _cell("Operator drives the sim and queries recordings.")],
    [_cell("5 - Compose + CI"),
     _cell("Six containers join honeynet; CI/CD (ruff, mypy, pytest, build)."),
     _cell("docker compose up runs the whole system.")],
]
pt = Table(phase_rows, colWidths=[95, 240, 153], repeatRows=1)
pt.setStyle(TableStyle([
    ("BACKGROUND", (0, 0), (-1, 0), ACCENT),
    ("GRID", (0, 0), (-1, -1), 0.4, CODE_BORDER),
    ("VALIGN", (0, 0), (-1, -1), "TOP"),
    ("BACKGROUND", (0, 1), (0, -1), ALT_ROW),
    ("LEFTPADDING", (0, 0), (-1, -1), 4),
    ("RIGHTPADDING", (0, 0), (-1, -1), 4),
    ("TOPPADDING", (0, 0), (-1, -1), 3),
    ("BOTTOMPADDING", (0, 0), (-1, -1), 3),
]))
story.append(pt)
story.append(Spacer(1, 6))

story.append(H1("12. Team Allocation"))
story.append(B(
    "old-plan.pdf's allocation of six members is retained unchanged, because the "
    "adjusted plan keeps the same component boundaries (only the AIS source, the NMEA "
    "port, the sentence set and the VSAT wiring differ). The one clarification is that "
    "the beginner programmer's NMEA formatters must also cover <b>HDG and GSV</b> in "
    "addition to the sentences originally listed, since those are what the Cobham "
    "antenna pages consume."))
team_rows = [
    [_cell("#", True), _cell("Role", True), _cell("Primary responsibilities", True)],
    [_cell("1"), _cell("Project Lead / AIS Ingest"),
     _cell("Architecture, OpenWaters client, token handling, dynamic bbox, MMSI filter, state store.")],
    [_cell("2"), _cell("Traffic Generator Core"),
     _cell("Ship model, dead reckoning, AIS encoder, cross-consistency.")],
    [_cell("3"), _cell("Vessel State / Data Handling"),
     _cell("Schema, static/dynamic merge, gap handling, initial position, Redis publishing.")],
    [_cell("4"), _cell("NMEA Formatters (beginner)"),
     _cell("GGA/RMC/VTG/HDT/ROT/DPT + HDG/GSV formatters, checksums, unit tests.")],
    [_cell("5"), _cell("Frontend / Control Plane"),
     _cell("Web UI, API endpoints, command stream, status display, vsat-feeder.")],
    [_cell("6"), _cell("Infra / Testing / Recording"),
     _cell("Dockerfiles, Compose, CI/CD, Parquet recorder, integration tests, docs.")],
]
tt = Table(team_rows, colWidths=[28, 160, 300], repeatRows=1)
tt.setStyle(TableStyle([
    ("BACKGROUND", (0, 0), (-1, 0), ACCENT),
    ("GRID", (0, 0), (-1, -1), 0.4, CODE_BORDER),
    ("VALIGN", (0, 0), (-1, -1), "TOP"),
    ("BACKGROUND", (0, 1), (0, -1), ALT_ROW),
    ("LEFTPADDING", (0, 0), (-1, -1), 4),
    ("RIGHTPADDING", (0, 0), (-1, -1), 4),
    ("TOPPADDING", (0, 0), (-1, -1), 3),
    ("BOTTOMPADDING", (0, 0), (-1, -1), 3),
]))
story.append(tt)
story.append(Spacer(1, 6))

story.append(H1("13. Risks and Mitigations"))
story.append(BU(
    "<b>AISStream deprecation (existing):</b> the current vdr_receiver depends on "
    "aisstream.io. Mitigation: migrate to OpenWaters immediately in Phase 0/1."))
story.append(BU(
    "<b>Token leakage (existing + new):</b> the current source embeds a hardcoded key. "
    "Mitigation: remove it, load OPENWATERS_AIS_TOKEN from env, add .env to .gitignore "
    "and a detect-secrets pre-commit hook."))
story.append(BU(
    "<b>Quota limits (OpenWaters):</b> the personal tier is 400 sq. degrees / 50 msg/s. "
    "Mitigation: dynamic bbox or recorded-replay fallback."))
story.append(BU(
    "<b>Sentences mismatch:</b> if HDG/GSV are dropped, the Cobham antenna pages stop "
    "updating. Mitigation: keep GGA/HDG/GSV in the formatter set and test against the "
    "existing sysStatus.js consumers."))
story.append(BU(
    "<b>Cross-consistency bugs:</b> single Redis state vector + per-formatter unit tests "
    "+ an integration test that decodes emitted NMEA/AIS and compares to state."))
story.append(BU(
    "<b>Build-path breakage (existing):</b> compose references ../HoneyShipv01. "
    "Mitigation: re-point to the in-repo vdr/ folder in Phase 0."))
story.append(BU(
    "<b>Slow NMEA clients:</b> drop rather than block, never stall the generator."))
story.append(BU(
    "<b>Standards drift:</b> enforce pre-commit + CI from Phase 0 for all new code."))

story.append(H1("14. Deliverables Checklist (Revised)"))
story.append(BU("OpenWaters AIS ingest service (token env-var, dynamic bbox, MMSI filter, gap handling)."))
story.append(BU("Personal-token generation documented (browser or POST /v1/keys)."))
story.append(BU("Dedicated traffic Redis (state + command stream + pub/sub channels)."))
story.append(BU("Ship state model with dead reckoning and static/dynamic merge."))
story.append(BU("NMEA 0183 generator emitting GGA/RMC/VTG/HDT/ROT/DPT plus HDG/GSV."))
story.append(BU("AIS encoder (!AIVDM Type 1/2/3, Type 5)."))
story.append(BU("NMEA TCP fan-out server on :10110."))
story.append(BU("vsat-feeder writing getSysStatus.html / getHeadBarStatus.html to ./data/snare/pages/cobham."))
story.append(BU("FastAPI web UI :8000 (MMSI select, start/stop, live status)."))
story.append(BU("Parquet recorder (raw AIS / generated NMEA, tagged)."))
story.append(BU("docker-compose integration with the honeynet network; fixed vdr build paths."))
story.append(BU("CI/CD (ruff, mypy, pytest, Docker build) + reproducibility docs."))
story.append(BU("Unit + integration tests (formatters, encoder, dead reckoning, AIS-to-NMEA consistency)."))
story.append(BU("Removal of the hardcoded AIS key and empty-stub cleanup (Phase 0 hygiene)."))

story.append(H1("15. Summary"))
story.append(B(
    "The original plan and the documented reality agree on the end goal - a believable, "
    "consistently-driven maritime traffic feed - but the original plan's starting "
    "assumptions were only partially correct. This adjusted plan keeps the ghost-ship "
    "concept and all of old-plan.pdf's engineering rigour, while re-pointing it at the "
    "real codebase: OpenWaters replaces AISStream, the NMEA feed standardises on :10110, "
    "the sentence set is extended to preserve the existing Cobham VSAT pages, and the "
    "delivery is scoped so the strict coding standards apply to the new components "
    "without a risky retrofit of the working honeypot."))
story.append(Spacer(1, 6))
story.append(B(
    "This plan was generated by build_adjusted_plan_pdf.py from a comparison of "
    "old-plan.pdf against Maritime-Honeypot-Documentation.pdf."))

# build and write the PDF
doc = DocTemplate(
    PDF_PATH, pagesize=A4,
    leftMargin=1.8 * cm, rightMargin=1.8 * cm,
    topMargin=1.7 * cm, bottomMargin=1.7 * cm,
    title="Adjusted Plan - Live Maritime Traffic Simulation",
    author="Automated documentation generator",
)
doc.multiBuild(story, onFirstPage=footer, onLaterPages=footer)
print("Wrote", PDF_PATH)