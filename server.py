#!/usr/bin/env python3
"""
CyberShield local server
========================
Serves this folder as a website on your own computer.
No installs needed — it only uses Python's built-in library.

How to run:
    python server.py            -> http://localhost:8000 (opens browser)
    python server.py --no-open  -> same, but don't open the browser
    python server.py 8080       -> use a different port

Stop it with Ctrl+C.
"""

import functools
import http.server
import socketserver
import sys
import webbrowser
from pathlib import Path

# The folder this file lives in = the website root.
ROOT = Path(__file__).resolve().parent
DEFAULT_PORT = 8000


class CyberShieldHandler(http.server.SimpleHTTPRequestHandler):
    """Static file handler with dev-friendly headers."""

    # Correct types for everything this site uses.
    extensions_map = {
        **http.server.SimpleHTTPRequestHandler.extensions_map,
        ".html": "text/html; charset=utf-8",
        ".css": "text/css; charset=utf-8",
        ".js": "text/javascript; charset=utf-8",
        ".json": "application/json",
        ".svg": "image/svg+xml",
        ".png": "image/png",
        ".jpg": "image/jpeg",
        ".ico": "image/x-icon",
    }

    def end_headers(self):
        # No caching while developing: edits show up on refresh.
        self.send_header("Cache-Control", "no-cache, no-store, must-revalidate")
        super().end_headers()

    def log_message(self, format, *args):
        # Keep the terminal tidy: one short line per request.
        print("  %s" % (format % args))


def main():
    args = [a for a in sys.argv[1:]]
    open_browser = "--no-open" not in args
    args = [a for a in args if a != "--no-open"]
    port = int(args[0]) if args and args[0].isdigit() else DEFAULT_PORT

    handler = functools.partial(CyberShieldHandler, directory=str(ROOT))
    socketserver.TCPServer.allow_reuse_address = True

    try:
        server = socketserver.TCPServer(("localhost", port), handler)
    except OSError:
        print()
        print(f"  Port {port} is already in use.")
        print("  Another server may still be running — stop it with Ctrl+C,")
        print(f"  or run on a different port:  python server.py {port + 1}")
        print()
        sys.exit(1)

    url = f"http://localhost:{port}"
    print()
    print("  ============================================")
    print("   CyberShield is running!")
    print(f"   Open in your browser:  {url}")
    print("   Stop the server:       Ctrl+C")
    print("  ============================================")
    print()

    if open_browser:
        webbrowser.open(url)

    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\n  Server stopped. Stay safe online!")
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
