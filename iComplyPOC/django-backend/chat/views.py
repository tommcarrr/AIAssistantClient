"""
Views for chat app.
"""
from django.http import JsonResponse
from django.views.decorators.http import require_http_methods
import datetime


@require_http_methods(["GET"])
def health_check(request):
    """
    Health check endpoint to verify Django backend is running.
    
    Returns:
        JsonResponse: JSON response with status and timestamp
    """
    return JsonResponse({
        'status': 'healthy',
        'service': 'iComply Django Backend',
        'timestamp': datetime.datetime.utcnow().isoformat() + 'Z'
    })
