#!/usr/bin/env python3
"""Launch the local Briefer dashboard and open it in a browser."""

from __future__ import annotations

import http.server
import socket
import threading
import time
import webbrowser
from pathlib import Path


HOST = "127.0.0.1"
PORT = 8000


def is_port_in_use(host: str, port: int) -> bool:
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as sock:
        return sock.connect_ex((host, port)) == 0


def main() -> None:
    root_dir = Path(__file__).resolve().parent
    handler = lambda *args, **kwargs: http.server.SimpleHTTPRequestHandler(  # noqa: E731
        *args, directory=str(root_dir), **kwargs
    )

    if is_port_in_use(HOST, PORT):
        print(f"Port {PORT} is already in use. Stop that process or change PORT in briefer.py.")
        raise SystemExit(1)

    server = http.server.ThreadingHTTPServer((HOST, PORT), handler)
    url = f"http://{HOST}:{PORT}/index.html"

    thread = threading.Thread(target=server.serve_forever, daemon=True)
    thread.start()

    print(f"Briefer dashboard running at {url}")
    print("Press Ctrl+C to stop.")

    # Let the server bind cleanly before launching browser.
    time.sleep(0.3)
    webbrowser.open(url)

    try:
        thread.join()
    except KeyboardInterrupt:
        print("\nShutting down...")
        server.shutdown()
        server.server_close()


if __name__ == "__main__":
    main()
