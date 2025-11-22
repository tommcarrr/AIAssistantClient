"""
Service for communicating with the .NET ChatBotAPI.

This module provides HTTP client functionality to forward chat requests
from Django middleware to the .NET backend API.
"""

import logging
import os
from typing import Dict, Any
import requests
from requests.exceptions import RequestException, Timeout, HTTPError

logger = logging.getLogger(__name__)


class DotNetAPIClient:
    """
    HTTP client for .NET ChatBotAPI.
    
    Handles request forwarding, response parsing, and error handling
    for communication with the .NET backend service.
    """
    
    def __init__(self, base_url: str = None, timeout: int = 30):
        """
        Initialize the API client.
        
        Args:
            base_url: Base URL of the .NET API (defaults to http://localhost:8003)
            timeout: Request timeout in seconds (default: 30)
        """
        self.base_url = base_url or os.environ.get(
            'DOTNET_API_URL',
            'http://localhost:8003'
        )
        self.timeout = timeout
        self.chat_endpoint = f"{self.base_url}/api/chat"
        logger.info(f"Initialized DotNetAPIClient with base_url={self.base_url}")
    
    def send_message(self, message: str, tenant_id: str) -> Dict[str, Any]:
        """
        Send a chat message to the .NET API.
        
        Args:
            message: The user's chat message
            tenant_id: The tenant identifier for multi-tenancy support
            
        Returns:
            dict: Parsed JSON response containing:
                - response: The formatted chat response text
                - followUpQuestions: List of suggested follow-up questions
                - footnotes: List of document references
                
        Raises:
            Timeout: If request exceeds timeout duration
            HTTPError: If API returns non-200 status code
            RequestException: For connection errors and other request failures
        """
        payload = {
            'message': message,
            'tenantId': tenant_id
        }
        
        logger.info(
            f"Sending chat request to .NET API: message='{message[:50]}...', "
            f"tenant_id='{tenant_id}'"
        )
        
        try:
            response = requests.post(
                self.chat_endpoint,
                json=payload,
                timeout=self.timeout,
                headers={'Content-Type': 'application/json'}
            )
            
            # Log response status
            logger.info(
                f".NET API response: status={response.status_code}, "
                f"content_length={len(response.content)}"
            )
            
            # Raise exception for HTTP errors (4xx, 5xx)
            response.raise_for_status()
            
            # Parse and return JSON response
            response_data = response.json()
            logger.debug(f".NET API response data: {response_data}")
            
            return response_data
            
        except Timeout:
            logger.error(
                f"Timeout calling .NET API: exceeded {self.timeout}s timeout"
            )
            raise
            
        except HTTPError as e:
            logger.error(
                f"HTTP error from .NET API: status={e.response.status_code}, "
                f"body={e.response.text[:200]}"
            )
            raise
            
        except RequestException as e:
            logger.error(
                f"Connection error to .NET API: {str(e)}"
            )
            raise
    
    def health_check(self) -> bool:
        """
        Check if the .NET API is healthy and reachable.
        
        Returns:
            bool: True if API is healthy, False otherwise
        """
        try:
            health_url = f"{self.base_url}/health"
            response = requests.get(health_url, timeout=5)
            is_healthy = response.status_code == 200
            logger.info(f".NET API health check: {is_healthy}")
            return is_healthy
        except RequestException as e:
            logger.warning(f".NET API health check failed: {str(e)}")
            return False


# Singleton instance for use across views
_api_client = None


def get_api_client() -> DotNetAPIClient:
    """
    Get or create the singleton API client instance.
    
    Returns:
        DotNetAPIClient: Configured API client instance
    """
    global _api_client
    if _api_client is None:
        _api_client = DotNetAPIClient()
    return _api_client
