import traceback
import sys
import os

class DebugMiddleware:
    def __init__(self, get_response):
        self.get_response = get_response
        self.error_file = r'c:\CRM\backend_error.log'

    def __call__(self, request):
        print(f"DEBUG: Request: {request.method} {request.path}")
        sys.stdout.flush()
        
        response = self.get_response(request)
        
        if hasattr(response, 'status_code') and response.status_code == 500:
            self.log_error(request, "500 Status Code Returned")
            
        return response

    def process_exception(self, request, exception):
        self.log_error(request, f"Exception Caught: {str(exception)}")
        return None  # Let standard Django exception handling continue

    def log_error(self, request, message):
        try:
            with open(self.error_file, 'a') as f:
                f.write(f"\n--- {message} ---\n")
                f.write(f"Path: {request.path}\n")
                f.write(traceback.format_exc())
                f.write("-" * 30 + "\n")
        except Exception as e:
            print(f"FAILED TO LOG TO FILE: {e}")
