"""Small local web server shared by the browser audits (type_audit, spark_audit, gate_audit).

- Picks a free port each time, so several audits (or several lessons) can run at the same time.
- Stays quiet: no request log, and no tracebacks when the browser drops a connection
  (videos and audio are fetched in ranges and often cancelled; that is not a lesson problem).

Usage:
    from audit_server import serve
    srv, base = serve(root)          # base = 'http://127.0.0.1:<port>'
    ...
    srv.shutdown()
"""
import functools
import http.server
import socketserver
import threading

QUIET_ERRORS = (ConnectionResetError, BrokenPipeError, ConnectionAbortedError, TimeoutError)


class _Handler(http.server.SimpleHTTPRequestHandler):
    protocol_version = 'HTTP/1.1'

    def log_message(self, *args):
        pass

    def handle(self):
        try:
            super().handle()
        except QUIET_ERRORS:
            pass


class _Server(socketserver.ThreadingTCPServer):
    allow_reuse_address = True
    daemon_threads = True

    def handle_error(self, request, client_address):
        # Dropped connections are normal while media loads; anything else is still quiet here because the
        # audits report what the page itself sees (console errors, failed requests) instead.
        pass


def serve(root):
    srv = _Server(('127.0.0.1', 0), functools.partial(_Handler, directory=root))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv, f'http://127.0.0.1:{srv.server_address[1]}'
