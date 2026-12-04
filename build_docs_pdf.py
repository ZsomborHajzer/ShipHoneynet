#!/usr/bin/env python3
"""
Builds the Maritime Honeypot architecture & code documentation PDF.

Run:  python build_docs_pdf.py
Output: Maritime-Honeypot-Documentation.pdf (same directory).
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
PDF_PATH = os.path.join(HERE, "Maritime-Honeypot-Documentation.pdf")

ACCENT = colors.HexColor("#0b3d66")
ACCENT2 = colors.HexColor("#14608c")
GREY = colors.HexColor("#666666")
CODE_BG = colors.HexColor("#f2f4f7")
CODE_BORDER = colors.HexColor("#d5dbe3")


def esc(s):
    """Escape XML special characters for reportlab paragraph markup."""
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
title_style = ParagraphStyle(
    "Title", parent=_ss["Title"], fontName="Helvetica-Bold", fontSize=24,
    leading=29, alignment=TA_CENTER, textColor=colors.white,
)
subtitle_style = ParagraphStyle(
    "Subtitle", parent=_ss["Normal"], fontName="Helvetica", fontSize=13,
    leading=18, alignment=TA_CENTER, textColor=colors.HexColor("#dce8f2"),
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
    """Registers headings with the TOC and PDF outline."""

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
                             "Maritime Honeypot - Architecture & Code Documentation")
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
                             "Student Honeypot - Project Documentation")
    canvas.restoreState()


story = []

# ---------------------------------------------------------------- cover
story.append(Spacer(1, 0.32 * A4[1]))
story.append(Paragraph("Maritime Honeypot", title_style))
story.append(Spacer(1, 8))
story.append(Paragraph("Full Architecture &amp; Code Breakdown", subtitle_style))
story.append(Spacer(1, 4))
story.append(Paragraph(
    "How the SNARE web honeypot, the Tanner analysis engine, the VDR "
    "(Voyage Data Recorder) replay subsystem and Suricata IDS fit together "
    "to impersonate a live Cobham maritime SATCOM terminal.",
    subtitle_style))
story.append(Spacer(1, 22))
story.append(Paragraph("Generated %s" % "from source inspection", subtitle_style))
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

# ---------------------------------------------------------------- overview
story.append(H1("1. Project Overview"))
story.append(B(
    "This repository is a <b>maritime honeypot</b>: a deliberately deceptive system "
    "that impersonates a real maritime satellite-communications terminal in order to "
    "observe, log and analyse attackers. Its public-facing service is a faithful clone "
    "of a <b>Cobham Sailor / SeaTel satellite antenna control web interface</b>, served "
    "by SNARE. Every HTTP request that hits that interface is forwarded to Tanner, "
    "which classifies the visitor, detects attack payloads, emulates plausible "
    "vulnerabilities and stores everything in Redis. In parallel, a Voyage Data "
    "Recorder (VDR) replay component streams genuine NMEA navigation sentences "
    "(optionally merged with a live AIS feed) into the fake terminal, so the status "
    "pages change over time and the decoy behaves like a system that is actually "
    "installed on a moving vessel. A Suricata sensor silently watches the host "
    "interface for network-level indicators."
))
story.append(B(
    "There are four top-level building blocks, each in its own directory, orchestrated "
    "by a single Docker Compose file:"))
story.append(BU("<b>snare/</b> - the web-application honeypot sensor (the decoy front end)."))
story.append(BU("<b>tanner/</b> - the remote analysis, classification and emulation engine (the brain)."))
story.append(BU("<b>vdr/</b> - the Voyage Data Recorder player and receiver (the telemetry feeder)."))
story.append(BU("<b>data/snare/pages/cobham/</b> - the cloned satellite-terminal web assets (the bait)."))
story.append(BU("<b>suricata.yaml / docker-compose.yml</b> - network IDS config and orchestration."))
story.append(Spacer(1, 4))

story.append(H1("2. High-Level Architecture"))
story.append(B(
    "The following diagram shows the components and the direction in which data flows "
    "between them. Solid arrows are request/response HTTP flows; the dashed arrow is "
    "the passive packet capture performed by Suricata."))
story.append(C("""\
                      INTERNET  (attacker / scanner / researcher)
                                |
                                | HTTP requests
                                v
+------------------------------------------------------------------+
|  HOST (single Linux machine running Docker)                      |
|                                                                  |
|  Suricata (IDS) ............ passive sniff enp0s18 ..............|
|     command: -i enp0s18  "not port 22222"                        |
|                                                                  |
|  SNARE (web honeypot, :80) --------- serves ---------> Cobham    |
|     |                                (data/snare/pages/cobham)   |
|     |  POST /event  (JSON)                                       |
|     v                                                            |
|  TANNER (:8090)  -- analysis --> Redis (:6379)                   |
|     |      |-- PHP sandbox  (phpox :8088)   [rfi/php/xxe/obj]    |
|     |      |-- Docker       (busybox)      [lfi/cmd/template]    |
|     |      `-- SQL database                 [sqli]                |
|     |--> TANNER API (:8092)  -- REST/JSON                        |
|     `--> TANNER WEB (:8091)  -- dashboard                        |
|                                                                  |
|  VDR subsystem (vdr_local network)                               |
|     vdr_player (:50100/TCP) -- NMEA --> vdr_receiver             |
|                                       |  + AIS web-socket stream |
|                                       v                          |
|        writes getHeadBarStatus.html & getSysStatus.html          |
|        into the Cobham page folder (shared volume)               |
+------------------------------------------------------------------+
"""))
story.append(B(
    "Two distinct data paths are therefore at play. The first is the attacker path "
    "(Internet -> SNARE -> Tanner -> Redis/dashboard). The second is the realism path "
    "(VDR player -> VDR receiver -> shared page files -> SNARE -> visitor's browser), "
    "which keeps the fake terminal's gauges moving."))
story.append(Spacer(1, 4))

story.append(H1("3. Container Topology (docker-compose.yml)"))
story.append(B(
    "The root <b>docker-compose.yml</b> defines three networks "
    "(<b>vdr_local</b>, <b>cowrie_local</b>, <b>tanner_local</b>), one volume "
    "(<b>cowrie_logs</b>) and nine running services. Services that belong to the "
    "Tanner stack all join <b>tanner_local</b>; the two VDR services join "
    "<b>vdr_local</b>. The compose file also contains commented-out <b>p0f</b> "
    "(passive OS fingerprinting) and <b>cowrie</b> (an SSH/Telnet honeypot) services "
    "that are not part of the currently active deployment."))
story.append(H2("3.1 suricata"))
story.append(B(
    "Runs the official <b>jasonish/suricata</b> image in <b>host network mode</b> with "
    "NET_ADMIN, NET_RAW and SYS_NICE capabilities. It mounts <b>./logs</b> into "
    "/var/log/suricata and the local <b>suricata.yaml</b> into /etc/suricata. The "
    "process is started with: <i>suricata -c /etc/suricata/suricata.yaml -i enp0s18 "
    "\"not port 22222\"</i>. This means Suricata sniffs interface <b>enp0s18</b> and "
    "explicitly ignores traffic on port 22222 (the reserved Cowrie SSH port), so the "
    "honeypot's own management traffic is not mistaken for an attack on itself."))
story.append(H2("3.2 tanner_redis"))
story.append(B(
    "A Redis server (custom image based on <i>redis:alpine</i>) that stores Tanner's "
    "state: the set of registered SNARE sensors (<i>snare_ids</i>), the global dorks "
    "sets, in-progress session JSON blobs and the finished/aggregated session records. "
    "It is read-only at the filesystem level and runs with the SIGKILL stop signal."))
story.append(H2("3.3 tanner_phpox"))
story.append(B(
    "The <b>PHP sandbox</b>, built from the MushMush <i>phpox</i> project plus the "
    "<i>BFR</i> PHP extension for safe execution. Tanner uses it to safely evaluate "
    "attacker-supplied PHP (Remote File Inclusion, PHP code/object injection and XXE "
    "payloads) inside an isolated process and return real-looking output."))
story.append(H2("3.4 tanner_api"))
story.append(B(
    "Exposes the <b>REST API</b> (internal port 8092) used by the web dashboard to "
    "query sensors, sessions and statistics from Redis. It depends on tanner_redis."))
story.append(H2("3.5 tanner_web"))
story.append(B(
    "The <b>human-facing dashboard</b> (mapped to host port <b>8091</b>). It renders "
    "Jinja2 templates that summarise sensors, sessions and per-session attack detail."))
story.append(H2("3.6 tanner"))
story.append(B(
    "The <b>core engine</b> (mapped to host port <b>8090</b>). This is the endpoint "
    "SNARE talks to. It receives <i>/event</i> posts, decides what the request "
    "contains, runs the appropriate emulator and returns a response recipe to SNARE. "
    "It depends on tanner_api, tanner_web and tanner_phpox."))
story.append(H2("3.7 snare"))
story.append(B(
    "The honeypot front end (host port <b>80</b>). Its image is built from the local "
    "snare/ directory and the host folder <b>./data/snare</b> is bind-mounted into "
    "/snare, so the clone's page folder (<i>pages/cobham</i>) is shared with SNARE at "
    "runtime. SNARE serves these pages and reports every request to tanner."))
story.append(H2("3.8 vdr_player"))
story.append(B(
    "Replays a recorded NMEA file over TCP on host port <b>50100</b>. Its build "
    "context is declared as <b>../HoneyShipv01/vdr/vdr_player/.</b> "
    "(Note: in this copy of the project the VDR source lives under <b>vdr/</b>; the "
    "compose path points at a sibling <i>HoneyShipv01</i> checkout - see Section 10)."))
story.append(H2("3.9 vdr_receiver"))
story.append(B(
    "Connects to vdr_player, parses the NMEA sentences (and, optionally, a live AIS "
    "stream) and rewrites the <i>getSysStatus</i> / <i>getHeadBarStatus</i> files. It "
    "mounts <b>./data/snare/pages</b> at /app/pages so the files it writes land "
    "directly in the Cobham page folder that SNARE serves."))
story.append(Spacer(1, 2))

story.append(PageBreak())
story.append(H1("4. SNARE - The Web Honeypot"))
story.append(B(
    "SNARE (\"Super Next generation Advanced Reactive honEypot\") is a lightweight, "
    "asyncio-based web server that impersonates a real website. In this project it "
    "serves the cloned Cobham satellite-terminal UI and acts purely as a collector: "
    "it never makes security decisions itself, it forwards each request to Tanner and "
    "renders whatever Tanner tells it to. Its source is spread across a small number "
    "of modules under snare/snare/ plus two console entry points."))

story.append(H2("4.1 Entry point: bin/snare"))
story.append(B(
    "The <i>snare</i> executable parses command-line arguments (page-dir, port, "
    "host-ip, tanner host, debug, no-dorks, server-header, auto-update, update-timeout, "
    "config, path and index-page). It then performs the following startup sequence:"))
story.append(BU(
    "calls <b>snare_setup()</b>, which checks filesystem privileges, creates the "
    "pages folder, writes a pid file, creates the config file if missing and reads or "
    "generates a persistent sensor UUID stored in <b>snare.uuid</b>."))
story.append(BU(
    "reads the page's <b>meta.json</b> (or generates one via <b>Converter.convert</b> "
    "if it is absent) and verifies it with <b>check_meta_file</b>."))
story.append(BU(
    "calls <b>add_meta_tag</b> to inject search-engine verification meta tags if "
    "configured, then runs <b>check_tanner()</b> to confirm the Tanner server is "
    "reachable and its version is compatible (via the VersionManager mapping)."))
story.append(BU(
    "optionally starts a background git auto-update task, then instantiates "
    "<b>HttpRequestHandler</b> and starts the event loop. If started as root, it drops "
    "privileges to 'nobody'."))
story.append(B(
    "CLI flags relevant to this deployment are -tanner (the Tanner hostname, set to "
    "\"tanner\"), -no-dorks true (luring links disabled), -auto-update false, "
    "-server-header \"Micro Digital Web Server\" (Spoofed Server header), -port 80 and "
    "-page-dir cobham."))

story.append(H2("4.2 Cloning: bin/clone and snare/cloner.py"))
story.append(B(
    "The <i>clone</i> entry point drives <b>Cloner</b>, which offline-mirrors a target "
    "website so SNARE can serve it later. It crawls URLs using aiohttp, rewrites "
    "relative links/scripts/forms so they resolve locally, downs CSS, and stores each "
    "resource under an MD5 hash filename while recording the mapping in "
    "<b>meta.json</b> (file path -> hash, headers). It respects a -max-depth limit and "
    "can optionally validate CSS with cssutils. The resulting meta.json is exactly "
    "what SNARE reads back at runtime to resolve URL paths to files."))
story.append(B(
    "In this repository the Cobham pages were already cloned, but note that the shipped "
    "meta.json maps request paths to hash values that are actually the original "
    "file names (e.g. /index.html -> index.html) rather than MD5 digests, so the "
    "clone was produced with a slightly different tooling than stock SNARE cloner."))

story.append(H2("4.3 snare/server.py - HttpRequestHandler"))
story.append(B(
    "This is the aiohttp application at the heart of SNARE. It registers a single "
    "catch-all route (<i>*</i> on /{tail:.*}) so that every path is handled by "
    "<b>handle_request</b>. That method:"))
story.append(BU(
    "builds a request dictionary via <b>TannerHandler.create_data</b> (method, path, "
    "headers, sensor UUID, peer IP/port, status, cookies). For POST requests it also "
    "reads the form body into <i>post_data</i>."))
story.append(BU(
    "submits that data to Tanner's <i>/event</i> endpoint."))
story.append(BU(
    "optionally mirrors the event to the NSQ-based \"slurp\" aggregation service."))
story.append(BU(
    "calls <b>parse_tanner_response</b> to obtain the response body, headers and HTTP "
    "status code dictated by the Tanner detection result."))
story.append(BU(
    "sets the spoofed <b>Server</b> header and maintains the <i>sess_uuid</i> cookie "
    "so that a returning visitor resumes the same Tanner session."))
story.append(B(
    "The <b>start()</b> method wires up the Jinja2 template loader, installs the "
    "SnareMiddleware (custom 404/500 handling) and begins serving on the configured "
    "host/port."))

story.append(H2("4.4 snare/tanner_handler.py - TannerHandler"))
story.append(B(
    "The communication glue between SNARE and Tanner. <b>create_data</b> serialises an "
    "incoming request into the JSON structure Tanner expects. <b>submit_data</b> POSTs "
    "it to <i>http://&lt;tanner&gt;:8090/event</i> and returns the JSON reply (falling "
    "back to a benign \"index\" detection if Tanner cannot be reached). "
    "<b>parse_tanner_response</b> interprets the detection type returned by Tanner:"))
story.append(BU(
    "<b>type 1</b> (normal): look the requested path up in meta.json and serve the "
    "corresponding cloned file. HTML content is passed through <b>HtmlHandler</b> first "
    "so luring links (dorks) can be injected."))
story.append(BU(
    "<b>type 2</b> (payload with a page): inject the attacker-controlled payload value "
    "into a cloned page (used for stored XSS and reflected output)."))
story.append(BU(
    "<b>type 3</b> (raw response): return the payload's status_code and message "
    "verbatim (used for error-style emulations such as a 504 from the PHP sandbox)."))
story.append(B(
    "The detection object also carries the session UUID, which SNARE propagates back to "
    "the browser as a cookie."))

story.append(H2("4.5 snare/html_handler.py - HtmlHandler"))
story.append(B(
    "Optional \"luring\" is implemented here. When <i>no-dorks</i> is false (it is true "
    "in this deployment), HtmlHandler rewrites plain paragraph text in served HTML so "
    "that roughly every fifth word becomes a hidden link pointing at one of the dorks "
    "fetched from Tanner's <i>/dorks</i> endpoint. These dorks are bait URLs that only "
    "a crawler, rather than a human, would follow - helping detect and fingerprint "
    "automated visitors."))

story.append(H2("4.6 snare/middlewares.py - SnareMiddleware"))
story.append(B(
    "A tiny aiohttp middleware that replaces the default 404 and 500 error pages with "
    "the cloned site's own /status_404 page (identified by its meta.json hash). It also "
    "applies the spoofed Server header and any preserved response headers to error "
    "responses, so error pages look like they originate from the real (mimicked) "
    "embedded web server."))

story.append(H2("4.7 snare/utils - helpers"))
story.append(B(
    "<b>snare_helpers.py</b> contains small shared utilities: <b>VersionManager</b> "
    "(checks Tanner/SNARE version compatibility ranges), <b>Converter</b> (bulk-renames "
    "files to MD5 hashes and writes a fresh meta.json for legacy page folders), "
    "<b>add_meta_tag</b> (injects Google/Bing site-verification meta tags), "
    "<b>check_meta_file</b> (validates meta.json structure), <b>parse_timeout</b> "
    "(converts \"24H\" style update timeouts to seconds), <b>str_to_bool</b>, "
    "<b>print_color</b> (ANSI-coloured console output) and <b>check_privileges</b> "
    "(verifies write access to a path)."))
story.append(B(
    "<b>page_path_generator.py</b> generates random directory names (used elsewhere for "
    "temporary page placement), and <b>logger.py</b> configures dual rotating file "
    "handlers that split debug messages into snare.log and error messages into "
    "snare.err. The <b>tests/</b> directory contains unit tests for all of the above."))

story.append(H2("4.8 Packaging: Dockerfile, setup.py, requirements.txt"))
story.append(B(
    "The SNARE <b>Dockerfile</b> builds on python:3.11-alpine, installs the pinned "
    "requirements (aiohttp, aiohttp_jinja2, beautifulsoup4, cssutils, gitpython, "
    "pycodestyle), creates an unprivileged 'snare' user (uid 2000) and runs "
    "<i>snare --debug true --tanner tanner --no-dorks true --auto-update false "
    "--server-header \"Micro Digital Web Server\" --host-ip 0.0.0.0 --port 80 --path / "
    "--page-dir $PAGE_URL</i> (PAGE_URL defaults to \"cobham\"). <b>setup.py</b> declares "
    "the package and installs the bin/snare and bin/clone console scripts."))

story.append(H2("4.9 The Decoy: data/snare/pages/cobham"))
story.append(B(
    "This folder is the bait - a static clone of a Cobham (SeaTel) maritime VSAT "
    "satellite-terminal web console. It contains ~200 files: HTML pages such as "
    "index.html, SysStatus.html, ConfigSat.html, EditSatellite.html, FirmwareUpload.html "
    "and Wizard.html; large JavaScript files that implement the terminal's behaviour "
    "(sysIntf.js, posAntGx.js, wizardHtml.js, sysStatus.js and many others); CSS, "
    "images and small plain-text \"CGI\" endpoints."))
story.append(B(
    "The <b>meta.json</b> is the routing table SNARE consults. It maps every URL path "
    "to a stored file and content type. Two entries matter greatly for the VDR realism "
    "feature:"))
story.append(BU(
    "<b>/cgi-bin/getHeadBarStatus</b> -> getHeadBarStatus.html (the heading/agc/az/el "
    "readout used by the header bar)."))
story.append(BU(
    "<b>/cgi-bin/getSysStatus</b> -> getSysStatus.html (the full system-status readout)."))
story.append(B(
    "These two files are not static: they are continuously rewritten by the VDR "
    "receiver (Section 7) with fresh navigation data, which is how the fake terminal "
    "appears to be installed on a live, moving vessel."))

story.append(PageBreak())
story.append(H1("5. Tanner - The Analysis Engine"))
story.append(B(
    "TANNER (\"He who flays the hide\") is the decision-making component. It receives "
    "the serialised HTTP events from SNARE, maintains attacker sessions, detects attack "
    "types, emulates the effect of vulnerabilities, stores results in Redis and exposes "
    "both a REST API and a web dashboard. It is also distributed: the core engine, the "
    "API and the web UI run as three separate processes (tanner, tannerapi, tannerweb) "
    "backed by Redis and the PHP sandbox."))

story.append(H2("5.1 Entry points and configuration"))
story.append(B(
    "Three console scripts live in bin/: <b>tanner</b> (core engine), <b>tannerapi</b> "
    "(REST API) and <b>tannerweb</b> (dashboard). Each accepts an optional --config "
    "path and delegates to <b>tanner/server.py</b>, <b>tanner/api/server.py</b> and "
    "<b>tanner/web/server.py</b> respectively. <b>config.py</b> implements "
    "<b>TannerConfig.get(section, key)</b>, which reads a YAML file (default "
    "/opt/tanner/data/config.yaml) and falls back to a DEFAULT_CONFIG dictionary."))
story.append(B(
    "<b>data/config.yaml</b> is the master settings file. It defines network hosts and "
    "ports for Tanner (8090), the web UI (8091), the API (8092) and the PHP sandbox "
    "(8088); Redis connection settings; the list of enabled emulators; the SQLi database "
    "type (SQLITE by default) and name; reporting toggles (MONGO, HPFEEDS, LOCALLOG, "
    "CLEANLOG); the busybox Docker image used to run commands; and the session delete "
    "timeout (300s). A second copy under <b>tanner/docker/tanner/dist/config.yaml</b> "
    "overrides the hosts with the Docker service names (tanner, tanner_web, tanner_api, "
    "tanner_redis, tanner_phpox) and points paths at the /tmp/tanner tmpfs mounts."))

story.append(H2("5.2 tanner/server.py - TannerServer"))
story.append(B(
    "This module is the core event processor. It wires together the SessionManager, the "
    "DorksManager, the emulator BaseHandler and the reporting backends, then registers "
    "three routes:"))
story.append(BU("<b>POST /event</b> - the SNARE endpoint (handle_event)."))
story.append(BU("<b>GET /dorks</b> - returns luring links (handle_dorks)."))
story.append(BU("<b>GET /version</b> - returns the Tanner version (handle_version)."))
story.append(B(
    "<b>handle_event</b> decodes the JSON, normalises the path, creates or updates the "
    "attacker's session, extracts any new dork-like query strings from the path, asks "
    "the emulator <b>BaseHandler.handle()</b> to classify the request and produce a "
    "detection object, then records the attack type against the session path and wraps "
    "everything into the response message SNARE expects:"))
story.append(C("""\
response = {
    "version": <tanner_version>,
    "response": {
        "message": {
            "detection": {...},      # name, order, type, payload, version
            "sess_uuid": "<uuid>"    # session token returned to SNARE
        }
    }
}
"""))
story.append(B(
    "The same event - enriched with the response - is passed to the reporting backends "
    "(MongoDB, hpfeeds, local JSON) when enabled. A background task periodically runs "
    "<b>delete_sessions</b>, which moves expired sessions out of memory into Redis after "
    "running the SessionAnalyzer over them."))

story.append(H2("5.3 tanner/redis_client.py and dorks_manager.py"))
story.append(B(
    "<b>redis_client.py</b> wraps aioredis and returns a shared async Redis client from "
    "the REDIS section of the config (host, port, poolsize). All persistent Tanner state "
    "- sensor IDs, dork sets, live session blobs and finished sessions - lives in Redis, "
    "which is why the core, API and web processes can all coordinate through it."))
story.append(B(
    "<b>dorks_manager.py</b> manages the \"dorks\": bait URLs used to detect crawlers. "
    "At startup it seeds two Redis sets from pickled files (a stock dorks.pickle and a "
    "user dorks file). <b>extract_path</b> mines new dork-like strings from attacker "
    "request paths, and <b>choose_dorks</b> returns a random sample to SNARE's "
    "HtmlHandler. Dorks that a visitor follows are later flagged by the SessionAnalyzer "
    "as evidence of automated crawling."))

story.append(H2("5.4 Sessions: session.py, session_manager.py, session_analyzer.py"))
story.append(B(
    "<b>Session</b> is the in-memory model of one attacker's activity. It captures the "
    "peer IP/port, user agent, referring path, cookies, the SNARE sensor UUID, a fresh "
    "session UUID, a list of visited paths with timestamps/statuses, a request counter "
    "and start/end times. It can associate itself with an attacker DB (SQLi) or a Docker "
    "container (command emulation) so those resources can be cleaned up when the "
    "session expires. <b>to_json</b> serialises it for Redis."))
story.append(B(
    "<b>SessionManager</b> validates and normalises incoming event data, registers the "
    "sensor UUID in the <i>snare_ids</i> Redis set, then either creates or updates a "
    "session. Its session key is the MD5 of ip + user-agent + sess_uuid, so a returning "
    "browser (same cookie) is recognised as the same session. <b>delete_old_sessions</b> "
    "finalises expired sessions: it stores the JSON blob under the session UUID and "
    "hands it to the SessionAnalyzer."))
story.append(B(
    "<b>SessionAnalyzer</b> is the intelligence layer. For each finished session it "
    "computes requests-per-second and average time-between-requests, geolocates the "
    "peer IP with the MaxMind GeoLite2 city database, counts errors and hidden-link "
    "follows, tallies attack types, and then applies heuristics to label the likely "
    "owner as one or more of: user, tool, crawler, attacker or admin. The result is "
    "stored in Redis as a sorted set keyed by sensor UUID and timestamp."))

story.append(H2("5.5 Emulators: base.py and the detection model"))
story.append(B(
    "<b>emulators/base.py</b> is the dispatcher. Its <b>BaseHandler</b> builds a "
    "dictionary of emulator instances (sqli, rfi, lfi, xss, cmd_exec, php_code_injection, "
    "php_object_injection, crlf, xxe_injection, template_injection), each gated by the "
    "EMULATOR_ENABLED flags in the config. It distinguishes three input sources - GET "
    "parameters (extracted with <b>extract_get_data</b>), POST form values and cookie "
    "values - and runs them against the relevant emulators."))
story.append(B(
    "For each parameter the handler calls every applicable emulator's <b>scan()</b>, "
    "which returns a detection containing a <b>name</b> and an <b>order</b> (priority). "
    "The highest-order detection wins, and its <b>handle()</b> method is invoked with the "
    "attacking parameters to produce a response. The final <b>emulate()</b> method then "
    "assigns the response a type that SNARE understands:"))
story.append(BU(
    "<b>type 1</b> - no payload: serve the normal cloned page (the default)."))
story.append(BU(
    "<b>type 2</b> - payload with a page: inject the emulator's output into a cloned "
    "HTML page (reflected XSS, SQL errors, command output, and so on)."))
story.append(BU(
    "<b>type 3</b> - raw response with an explicit status code (e.g. 504 from the PHP "
    "sandbox)."))
story.append(B(
    "The order values reflect severity/priority: wp-content and index are order 1, "
    "sqli/rfi/lfi order 2, xss/cmd_exec/php injection order 3, and template injection "
    "order 4. The individual emulators are described next."))

story.append(H3("sqli.py / mysqli.py / sqlite.py - SQL injection"))
story.append(B(
    "Uses <b>pylibinjection</b> to detect SQLi tokens. On a hit, <b>map_query</b> maps "
    "the attacking parameter to a column in a synthetic database (built from "
    "db_config.json and populated with fake users/comments), then executes the attack "
    "query against a per-attacker copy of the database. Results - or realistic SQL "
    "error messages such as \"SQL ERROR: near ... syntax error\" - are returned with "
    "page=True so SNARE renders them inside the page. The backend is pluggable: "
    "<b>mysqli.py</b> drives a MySQL server, while <b>sqlite.py</b> (present in this "
    "copy as an empty 0-byte stub) would drive SQLite, which is the configured default."))

story.append(H3("rfi.py - Remote File Inclusion"))
story.append(B(
    "Detects http/https/ftp URLs in a parameter (RFI_ATTACK regex). It downloads the "
    "referenced remote script (over HTTP with aiohttp or over FTP with ftplib), saves it "
    "under an MD5 name in the files directory, executes it in the PHP sandbox via the "
    "PHPSandboxHelper, and returns the script's stdout (page=False, so the raw output is "
    "returned directly)."))

story.append(H3("lfi.py - Local File Inclusion"))
story.append(B(
    "Detects directory-traversal paths pointing at /home, /proc, /usr or /etc. It then "
    "runs <i>cat &lt;file&gt;</i> (with the path safely quoted and null bytes stripped) "
    "inside a throwaway busybox Docker container via the AIODockerHelper, returning the "
    "\"contents\" of the requested file. This makes the honeypot appear to leak local "
    "files."))

story.append(H3("xss.py - Cross-Site Scripting"))
story.append(B(
    "The simplest emulator: it detects HTML tags in a parameter and simply returns the "
    "attacker's own payload back with page=True, so it is reflected inside the served "
    "page. This convincingly simulates a reflected-XSS vulnerability."))

story.append(H3("cmd_exec.py - Command Execution"))
story.append(B(
    "Detects shell keywords (cat, ls, ping, wget, ...) and executes the attacker's "
    "payload as a shell command inside a disposable busybox container. The command "
    "output is captured and returned with page=True so it appears inline in the page."))

story.append(H3("crlf.py - CRLF Injection"))
story.append(B(
    "Intended to detect carriage-return/line-feed sequences in parameters and emulate "
    "response-splitting. In this copy the file is an empty 0-byte stub (see Section 10)."))

story.append(H3("php_code_injection.py - PHP Code Injection"))
story.append(B(
    "Detects <i>echo/system/print/phpinfo(...)</i> style payloads, wraps them as "
    "<i>&lt;?php eval('$a = ...'); ?&gt;</i> and evaluates them in the PHP sandbox. The "
    "stdout is returned (page=False). On sandbox failure it returns a 504 status (a "
    "type 3 response)."))

story.append(H3("php_object_injection.py - PHP Object Injection"))
story.append(B(
    "Detects serialized-PHP tokens (O:&lt;n&gt;:...). It builds a PHP class whose "
    "__destruct() method runs system() on the injected command and appends the result "
    "to a log file, then unserializes the attacker's string inside the sandbox. The "
    "result is returned, or a 504 on failure."))

story.append(H3("xxe_injection.py - XML External Entity Injection"))
story.append(B(
    "Detects XML/DOCTYPE payloads and evaluates them in the PHP sandbox with entity "
    "loading enabled (LIBXML_NOENT | LIBXML_DTDLOAD), echoing back the parsed result. "
    "This simulates an XXE-vulnerable endpoint. An OUT_OF_BAND flag can switch it to a "
    "silent response instead."))

story.append(H3("template_injection.py - Template Injection"))
story.append(B(
    "Detects Tornado ({{...}}) or Mako (&lt;%...%&gt;) template syntax. It builds a "
    "throwaway container image, renders the payload through the corresponding engine "
    "(tornado.py or mako.py in files/engines), and returns the rendered output with "
    "page=True."))

story.append(H2("5.6 tanner/utils - shared helpers"))
story.append(B(
    "<b>patterns.py</b> centralises every detection regex used by the emulators (RFI, "
    "LFI, command, PHP code/object injection, CRLF, XXE, XSS, template injection, "
    "remote-file URL, WordPress content, query-string shape). Keeping them in one place "
    "means detection logic is easy to audit and tune."))
story.append(B(
    "<b>base_db_helper.py</b> defines read_config (loads db_config.json) and "
    "<b>generate_dummy_data</b>, which uses the Mimesis library to synthesize realistic "
    "usernames, emails, passwords and text for the fake SQLi database. "
    "<b>mysql_db_helper.py</b> and <b>sqlite_db_helper.py</b> implement the same "
    "interface on MySQL and SQLite respectively (create DB from config, insert dummy "
    "rows, build a query map of tables/columns, and copy the DB for an attacker)."))
story.append(B(
    "<b>aiodocker_helper.py</b> abstracts Docker for the command/LFI/template emulators: "
    "it can pull or build an image, create, run and delete a container, and capture "
    "stdout/stderr from a one-shot command. <b>php_sandbox_helper.py</b> POSTs code to "
    "the PHP sandbox (phpox) and returns its JSON result. <b>api_key_generator.py</b> "
    "mints a JWT for API authentication, and <b>logger.py</b> mirrors the SNARE logger "
    "(tanner.log / tanner.err, with an optional CLEANLOG wipe)."))

story.append(H2("5.7 Reporting: reporting/ and hpfeeds.py"))
story.append(B(
    "Tanner can forward each event to one or more sinks, all gated by config flags. "
    "<b>log_local.py</b> appends a timestamped JSON object per event to a local file "
    "(LOCALLOG PATH - enabled in the Docker config). <b>log_mongodb.py</b> writes "
    "sessions to MongoDB (and exposes GridFS for file payloads) when pymongo is "
    "installed. <b>log_hpfeeds.py</b> publishes events to an hpfeeds broker, using the "
    "vendored <b>hpfeeds.py</b> - a complete implementation of the hpfeeds wire protocol "
    "(binary framing, SHA1 auth, publish/subscribe) shared with the broader honeypot "
    "ecosystem."))

story.append(H2("5.8 API (api/api.py, api/server.py) and Web UI (web/server.py)"))
story.append(B(
    "<b>api.py</b> is a Redis-backed query layer. It can list registered sensors "
    "(<i>snare_ids</i>), retrieve a sensor's sessions (a sorted set of JSON blobs), "
    "aggregate per-sensor statistics (total sessions, total duration, attack frequency), "
    "find a single session, and filter sessions by user-agent, peer IP, attack type, "
    "possible owner, time range or location using operator-based matching."))
story.append(B(
    "<b>api/server.py</b> exposes these as HTTP endpoints (/snares, /snare/{uuid}, "
    "/snare-stats/{uuid}, /{uuid}/sessions, /session/{sess_uuid}). It can optionally "
    "require a JWT (the ?key= query parameter) checked against the configured "
    "auth_signature. <b>web/server.py</b> renders the dashboard: index, snares, "
    "single-snare, snare-stats, session and paginated session-list templates, all "
    "Jinja2 files under web/templates and styled from web/static."))

story.append(H2("5.9 Docker infrastructure (tanner/docker)"))
story.append(B(
    "tanner/docker contains the build files used by the root compose file. "
    "<b>tanner/Dockerfile</b> installs OS packages, clones tanner from GitHub into "
    "/opt/tanner, drops in the Docker-specific config.yaml, creates a virtualenv, "
    "installs the Python requirements and runs as nobody. <b>redis/Dockerfile</b> builds "
    "a Redis image bound to 0.0.0.0 with protected-mode off (dev only). "
    "<b>phpox/Dockerfile</b> compiles the BFR PHP extension, clones phpox and runs the "
    "sandbox. <b>template_injection/Dockerfile</b> is a tiny Alpine image with Tornado, "
    "Jinja2 and Mako installed, used as the target for template-injection evaluation. A "
    "self-contained <b>docker-compose.yml</b> reproduces the whole Tanner stack in "
    "isolation."))

story.append(PageBreak())
story.append(H1("6. Suricata - Network IDS"))
story.append(B(
    "<b>suricata.yaml</b> is a standard Suricata 8.0 configuration generated by the "
    "official tooling. For this deployment its important roles are: defining the "
    "internal address groups (<b>HOME_NET</b> = the RFC1918 ranges 192.168.0.0/16, "
    "10.0.0.0/8 and 172.16.0.0/12, with EXTERNAL_NET as everything else); enabling the "
    "fast.log and JSON EVE log outputs; and pointing Suricata at the default rule path "
    "(/var/lib/suricata/rules) where detection rules are loaded."))
story.append(B(
    "Because Suricata runs in host network mode (see Section 3.1), it observes the same "
    "traffic hitting the SNARE and VDR services. It is started with the BPF filter "
    "<i>\"not port 22222\"</i> so the reserved Cowrie SSH port is excluded. The "
    "suricata.old file alongside it is an earlier revision of the same config."))

story.append(H1("7. VDR Subsystem - Simulated Voyage Data"))
story.append(B(
    "The VDR (Voyage Data Recorder) components give the honeypot realism: they replay "
    "real NMEA sentences - and optionally a live AIS feed - and write the derived "
    "heading, position and satellite-status values straight into the Cobham status "
    "files that SNARE serves. There are two small services under vdr/."))

story.append(H2("7.1 vdr_player - VDRplayer.py"))
story.append(B(
    "A self-contained Python 3 script that reads a text file of NMEA sentences and "
    "streams them over UDP or TCP to a destination address/port, with a configurable "
    "inter-message delay. It supports UDP broadcast, NMEAv4 timestamp-based pacing "
    "(with a speed multiplier) and optional file repeat. For TCP it uses an asyncio "
    "selector loop so multiple clients can attach simultaneously."))
story.append(B(
    "In this deployment the Dockerfile starts it in TCP mode listening on port 50100, "
    "replaying <b>Hakefjord.txt</b> (a ~1 MB sample NMEA log) with a 0.33 s delay. A "
    "second, much larger capture (<b>Calvi.txt</b>, ~20 MB) is also present. The README "
    "documents the full command-line interface (--dest/--host/--port/--sleep/--fast/"
    "--repeat/--TCP/--UDP)."))

story.append(H2("7.2 vdr_receiver - VDRreceiver.py"))
story.append(B(
    "This service connects to <i>vdr_player</i> on port 50100 and continuously receives "
    "NMEA text. For each line it attempts to parse it with the <b>pynmea2</b> library "
    "and dispatches by sentence type: <b>GGA</b> fixes update the latitude/longitude "
    "(and the derived satellite longitude), <b>HDG</b> updates the heading, and "
    "<b>GSV</b> updates the satellite azimuth/elevation. After each update it rewrites "
    "the status files via the SystemStatus and SystemHeader objects."))
story.append(B(
    "If <b>enable_ais</b> is true, a background thread opens a WebSocket to "
    "stream.aisstream.io (an AIS data stream) with an API key and a bounding box "
    "covering the whole globe, filtered on a specific ship MMSI. PositionReport "
    "messages then override the local latitude/longitude/heading with real vessel "
    "telemetry. The current source file embeds a placeholder test API key."))
story.append(B(
    "<b>SystemHeader.py</b> maintains the \"header bar\" data (agc, heading, satellite "
    "longitude, azimuth, elevation, relative angle) and writes it to "
    "<b>pages/cobham/getHeadBarStatus.html</b>. <b>SystemStatus.py</b> maintains the "
    "full status block (mode, reference, transmitter state, frequency, antenna, "
    "latitude/longitude, heading, lock state, error LEDs, thresholds) and writes it to "
    "<b>pages/cobham/getSysStatus.html</b>. Both serialise to a simple "
    "<i>key=value;</i> string that the cloned front-end JavaScript already knows how to "
    "parse."))
story.append(B(
    "<b>util.py</b> provides two mathematical helpers: <b>get_random_signal_strength</b> "
    "(a random walk bounded to a range, used to make the AGC value jitter realistically) "
    "and <b>calculate_sat_position</b> (a 3-D vector rotation that converts a ship's "
    "position plus the antenna's elevation/azimuth into the geostationary satellite's "
    "longitude)."))
story.append(B(
    "The receiver's Dockerfile installs pynmea2, numpy, websockets and asyncio, creates "
    "an unprivileged 'vdr' user (uid 2000) and runs as that user. In the root compose "
    "file it mounts <b>./data/snare/pages</b> at /app/pages - the shared folder that "
    "makes the generated status visible to SNARE."))

story.append(PageBreak())
story.append(H1("8. End-to-End: How Everything Connects"))
story.append(H2("8.1 An attacker request, step by step"))
story.append(B(
    "1. A scanner or human opens <i>http://&lt;host&gt;/index.html</i>. The request is "
    "received by SNARE's catch-all route."))
story.append(B(
    "2. SNARE serialises the request into a JSON event (headers, method, path, cookies, "
    "peer IP, sensor UUID, status) and POSTs it to <i>tanner:8090/event</i>."))
story.append(B(
    "3. Tanner normalises the data, registers the sensor UUID in Redis, and creates or "
    "updates the Session keyed by ip + user-agent + sess_uuid."))
story.append(B(
    "4. Tanner's BaseHandler inspects the GET/POST/cookie parameters. Finding no attack "
    "pattern, it returns a type-1 detection (\"index\").")) 
story.append(B(
    "5. Tanner wraps the detection and a session UUID in a JSON response and (if "
    "configured) writes the event to the local/Mongo/hpfeeds reporters."))
story.append(B(
    "6. SNARE receives the response, resolves /index.html to its file via meta.json, "
    "sets the sess_uuid cookie and the spoofed Server header, and returns the cloned "
    "page."))
story.append(B(
    "If the visitor instead sends <i>/?page=../../etc/passwd</i> or a SQLi payload, "
    "step 4 detects the pattern, runs the matching emulator - e.g. cat'ing the file in "
    "a busybox container or querying the fake database - and returns a type-2 payload "
    "that SNARE injects into the page, which is exactly what a real vulnerable "
    "terminal would do."))
story.append(H2("8.2 How the telemetry stays 'live'"))
story.append(B(
    "1. vdr_player reads Hakefjord.txt and streams NMEA sentences over TCP on port "
    "50100 (on the vdr_local network)."))
story.append(B(
    "2. vdr_receiver keeps a TCP connection open to vdr_player, parses each GGA/HDG/GSV "
    "sentence, and merges in AIS positions from its WebSocket thread when enabled."))
story.append(B(
    "3. On every change, SystemHeader writes getHeadBarStatus.html and SystemStatus "
    "writes getSysStatus.html into /app/pages/cobham, which is the same host folder as "
    "data/snare/pages/cobham."))
story.append(B(
    "4. When a human (or attacker) loads the Cobham console, the page's JavaScript "
    "fetches /cgi-bin/getHeadBarStatus and /cgi-bin/getSysStatus. SNARE resolves those "
    "paths through meta.json to the very files the receiver just updated, so the gauges "
    "show changing, physically-plausible values."))
story.append(B(
    "The beauty of the design is the single shared directory: the VDR world and the "
    "SNARE world meet there, with no direct network dependency between them."))

story.append(H1("9. Data Assets"))
story.append(BU(
    "<b>data/snare/pages/cobham/</b> - the cloned Cobham terminal (HTML/JS/CSS/images, "
    "plus the small CGI endpoint text files and meta.json)."))
story.append(BU(
    "<b>vdr/vdr_player/src/*.txt</b> - raw NMEA captures (Calvi.txt, Hakefjord.txt)."))
story.append(BU(
    "<b>tanner/tanner/data/dorks.pickle</b> - the stock lure-link corpus; "
    "crawler_user_agents.txt - bot signatures; GeoLite2-City.mmdb - IP geolocation "
    "database; db_config.json - the fake SQLi database schema."))
story.append(BU(
    "<b>suricata.yaml / suricata.old</b> - the IDS configuration (current and previous "
    "revision)."))

story.append(H1("10. Notes and Observations"))
story.append(BU(
    "<b>Empty stub modules.</b> tanner/tanner/emulators/crlf.py and sqlite.py are 0-byte "
    "files in this copy. crlf.py backs the still-enabled CRLF emulator and sqlite.py "
    "backs the default SQLI type (SQLITE), so in the current state those two code paths "
    "would raise at import/first-use. They are likely placeholders a student is meant to "
    "complete."))
story.append(BU(
    "<b>Build-path mismatch.</b> The root compose file builds the VDR services from "
    "../HoneyShipv01/vdr/... (a sibling directory) rather than the vdr/ folder that "
    "ships inside this project. If that sibling checkout does not exist, "
    "docker-compose build will fail for vdr_player and vdr_receiver."))
story.append(BU(
    "<b>Hardcoded AIS key.</b> VDRreceiver.py embeds an AIS stream API key and a fixed "
    "MSI filter in source. A production deployment should move these to environment "
    "variables or a secrets file."))
story.append(BU(
    "<b>Emulator toggles.</b> The Docker-specific Tanner config disables lfi and "
    "cmd_exec and template_injection (and enables local JSON logging), whereas the "
    "default data/config.yaml enables everything. The active topology therefore depends "
    "on which config each container mounts."))
story.append(BU(
    "<b>Spooled Server header.</b> SNARE advertises \"Micro Digital Web Server\" - a "
    "header consistent with real embedded maritime devices - to make passive "
    "fingerprinting match the impersonated hardware."))
story.append(BU(
    "<b>Commented-out honeypots.</b> The compose file includes disabled p0f (OS "
    "fingerprinting) and cowrie (SSH/Telnet) services, signalling room to grow the "
    "deception surface beyond HTTP."))
story.append(Spacer(1, 6))
story.append(B(
    "This document was generated by build_docs_pdf.py from source inspection of the "
    "repository. It describes each component's purpose, its key modules, and how the "
    "components exchange data."))

# build and write the PDF
doc = DocTemplate(
    PDF_PATH, pagesize=A4,
    leftMargin=1.8 * cm, rightMargin=1.8 * cm,
    topMargin=1.7 * cm, bottomMargin=1.7 * cm,
    title="Maritime Honeypot - Architecture & Code Documentation",
    author="Automated documentation generator",
)
doc.multiBuild(story, onFirstPage=footer, onLaterPages=footer)
print("Wrote", PDF_PATH)