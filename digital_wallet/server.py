#!/usr/bin/env python3
"""
DIGIVAULT Local Development Server
Serves the application and redirects root to index.html
For LOCAL DEVELOPMENT ONLY - Not for production use
"""

import http.server
import socketserver
import webbrowser
import os
from urllib.parse import urlparse

PORT = 8000
HOST = '127.0.0.1'  # Bind only to localhost for security

# Whitelist of allowed file extensions (security measure)
ALLOWED_EXTENSIONS = {'.html', '.css', '.js', '.json', '.svg', '.png', '.jpg', '.jpeg', '.gif', '.ico', '.woff', '.woff2', '.ttf'}

class SecureRedirectHandler(http.server.SimpleHTTPRequestHandler):
    """
    Custom handler with security improvements:
    - Redirects root to index.html
    - Restricts file access to allowed extensions only
    - Disables directory listing
    - Local development only
    """
    
    def do_GET(self):
        # Parse the URL path
        parsed_path = urlparse(self.path)
        clean_path = parsed_path.path
        
        # If accessing root directory, redirect to index.html
        if clean_path == '/' or clean_path == '':
            self.send_response(302)
            self.send_header('Location', '/index.html')
            self.end_headers()
            return
        
        # Security: Check file extension whitelist
        _, ext = os.path.splitext(clean_path)
        if ext.lower() not in ALLOWED_EXTENSIONS:
            self.send_error(403, "File type not allowed")
            return
        
        # Security: Prevent directory listing
        file_path = self.translate_path(clean_path)
        if os.path.isdir(file_path):
            self.send_error(403, "Directory listing disabled")
            return
        
        # Otherwise serve files normally
        try:
            return http.server.SimpleHTTPRequestHandler.do_GET(self)
        except Exception as e:
            self.send_error(500, f"Internal server error")
            print(f"[ERROR] {e}")
    
    def log_message(self, format, *args):
        """Custom log format"""
        print(f"[DIGIVAULT] {self.address_string()} - {format % args}")

def start_server():
    """Start the development server"""
    # Change to the script's directory
    os.chdir(os.path.dirname(os.path.abspath(__file__)))
    
    # Use ThreadingTCPServer for concurrent request handling
    with socketserver.ThreadingTCPServer((HOST, PORT), SecureRedirectHandler) as httpd:
        print("=" * 60)
        print(f"🚀 DIGIVAULT Development Server (LOCAL ONLY)")
        print("=" * 60)
        print(f"📍 URL: http://{HOST}:{PORT}")
        print(f"⚠️  WARNING: For local development only!")
        print(f"🔒 Security: Localhost binding, file type restrictions")
        print("=" * 60)
        print("Press CTRL+C to stop the server")
        print("=" * 60)
        
        # Open browser automatically
        webbrowser.open(f'http://{HOST}:{PORT}')
        
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\n\n🛑 Server stopped by user")
            httpd.shutdown()

if __name__ == "__main__":
    start_server()
