"""
Views for chat app.

Provides REST API endpoints for chat functionality and health monitoring.
"""
import logging
import os
from datetime import datetime
from django.http import JsonResponse
from django.views.decorators.http import require_http_methods
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from requests.exceptions import Timeout, HTTPError, RequestException

from .serializers import ChatRequestSerializer, ChatResponseSerializer
from .services import get_api_client

logger = logging.getLogger(__name__)

# Tenant ID from environment variable or default for POC
TENANT_ID = os.getenv("TENANT_ID", "1f2cf4cd-99a2-41a0-8e9f-9530b482c7d9")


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
        'timestamp': datetime.utcnow().isoformat() + 'Z'
    })


class ChatAPIView(APIView):
    """
    Chat API endpoint for proxying messages to .NET ChatBotAPI.
    
    POST /api/chat/message
        Request body: { "message": "user message" }
        Response: { "response": "...", "followUpQuestions": [...], "footnotes": [...] }
    """
    
    def post(self, request):
        """
        Handle chat message POST requests.
        
        Validates incoming request, forwards to .NET API with tenant context,
        and returns formatted response.
        
        Args:
            request: Django REST Framework Request object
            
        Returns:
            Response: DRF Response with chat response data or error
        """
        logger.info(f"Received chat request from {request.META.get('REMOTE_ADDR')}")
        
        # Validate request data
        request_serializer = ChatRequestSerializer(data={
            'message': request.data.get('message'),
            'tenant_id': TENANT_ID  # Add hardcoded tenant ID
        })
        
        if not request_serializer.is_valid():
            logger.warning(f"Invalid request data: {request_serializer.errors}")
            return Response(
                {
                    'error': 'Validation failed',
                    'details': request_serializer.errors
                },
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Extract validated data
        validated_data = request_serializer.validated_data
        message = validated_data['message']
        tenant_id = validated_data['tenant_id']
        
        logger.info(f"Forwarding message to .NET API: '{message[:50]}...'")
        
        try:
            # Call .NET API
            api_client = get_api_client()
            dotnet_response = api_client.send_message(message, tenant_id)
            
            # Convert .NET response keys to snake_case for Python and match frontend expectations
            follow_up_questions = dotnet_response.get('followUpQuestions', [])
            formatted_response = {
                'response': dotnet_response.get('response'),
                'follow_up_prompts': [
                    {
                        'text': q if isinstance(q, str) else q.get('text', ''),
                        'message': q if isinstance(q, str) else q.get('message', q.get('text', ''))
                    }
                    for q in follow_up_questions
                ],
                'footnotes': [
                    {
                        'text': fn.get('documentName', ''),
                        'value': fn.get('documentId', '')
                    }
                    for fn in dotnet_response.get('footnotes', [])
                ]
            }
            
            # Validate response structure
            response_serializer = ChatResponseSerializer(data=formatted_response)
            if not response_serializer.is_valid():
                logger.error(f"Invalid .NET API response: {response_serializer.errors}")
                return Response(
                    {
                        'error': 'Invalid response from backend API',
                        'details': response_serializer.errors
                    },
                    status=status.HTTP_500_INTERNAL_SERVER_ERROR
                )
            
            logger.info(f"Successfully processed chat request")
            logger.debug(f"Sending response to frontend: follow_up_prompts={response_serializer.validated_data.get('follow_up_prompts', [])}")
            return Response(
                response_serializer.validated_data,
                status=status.HTTP_200_OK
            )
            
        except Timeout:
            logger.error(f"Timeout calling .NET API")
            return Response(
                {'error': 'Request timeout', 'message': 'Backend API took too long to respond'},
                status=status.HTTP_504_GATEWAY_TIMEOUT
            )
            
        except HTTPError as e:
            logger.error(f"HTTP error from .NET API: {e.response.status_code}")
            return Response(
                {
                    'error': 'Backend API error',
                    'message': f'Received {e.response.status_code} from backend'
                },
                status=status.HTTP_502_BAD_GATEWAY
            )
            
        except RequestException as e:
            logger.error(f"Connection error to .NET API: {str(e)}")
            return Response(
                {'error': 'Backend unavailable', 'message': 'Could not connect to backend API'},
                status=status.HTTP_503_SERVICE_UNAVAILABLE
            )
            
        except Exception as e:
            logger.exception(f"Unexpected error processing chat request: {str(e)}")
            return Response(
                {'error': 'Internal server error', 'message': 'An unexpected error occurred'},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )
