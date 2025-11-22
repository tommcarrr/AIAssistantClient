"""
Unit and integration tests for chat app.

Tests cover serializers, API client, views, and error handling.
"""

from django.test import TestCase
from rest_framework.test import APITestCase
from rest_framework import status
from unittest.mock import patch, Mock
import uuid

from .serializers import ChatRequestSerializer, FootnoteSerializer, ChatResponseSerializer
from .services import DotNetAPIClient


class ChatRequestSerializerTest(TestCase):
    """Tests for ChatRequestSerializer."""

    def test_valid_data(self):
        """Test serializer with valid data."""
        data = {
            'message': 'What are CQC standards?',
            'tenant_id': 'tenant-demo-001'
        }
        serializer = ChatRequestSerializer(data=data)
        self.assertTrue(serializer.is_valid())
        self.assertEqual(serializer.validated_data['message'], 'What are CQC standards?')
        self.assertEqual(serializer.validated_data['tenant_id'], 'tenant-demo-001')

    def test_missing_message(self):
        """Test serializer fails when message is missing."""
        data = {'tenant_id': 'tenant-demo-001'}
        serializer = ChatRequestSerializer(data=data)
        self.assertFalse(serializer.is_valid())
        self.assertIn('message', serializer.errors)

    def test_missing_tenant_id(self):
        """Test serializer fails when tenant_id is missing."""
        data = {'message': 'Test message'}
        serializer = ChatRequestSerializer(data=data)
        self.assertFalse(serializer.is_valid())
        self.assertIn('tenant_id', serializer.errors)

    def test_empty_message(self):
        """Test serializer fails when message is empty or whitespace."""
        data = {
            'message': '   ',
            'tenant_id': 'tenant-demo-001'
        }
        serializer = ChatRequestSerializer(data=data)
        self.assertFalse(serializer.is_valid())
        self.assertIn('message', serializer.errors)

    def test_message_too_long(self):
        """Test serializer fails when message exceeds max length."""
        data = {
            'message': 'a' * 2001,
            'tenant_id': 'tenant-demo-001'
        }
        serializer = ChatRequestSerializer(data=data)
        self.assertFalse(serializer.is_valid())
        self.assertIn('message', serializer.errors)

    def test_message_whitespace_trimmed(self):
        """Test serializer trims whitespace from message."""
        data = {
            'message': '  Test message  ',
            'tenant_id': 'tenant-demo-001'
        }
        serializer = ChatRequestSerializer(data=data)
        self.assertTrue(serializer.is_valid())
        self.assertEqual(serializer.validated_data['message'], 'Test message')


class FootnoteSerializerTest(TestCase):
    """Tests for FootnoteSerializer."""

    def test_valid_data(self):
        """Test serializer with valid data."""
        data = {
            'document_name': 'CQC Essential Standards',
            'document_id': '550e8400-e29b-41d4-a716-446655440000'
        }
        serializer = FootnoteSerializer(data=data)
        self.assertTrue(serializer.is_valid())
        self.assertEqual(serializer.validated_data['document_name'], 'CQC Essential Standards')

    def test_invalid_uuid(self):
        """Test serializer fails with invalid UUID."""
        data = {
            'document_name': 'CQC Essential Standards',
            'document_id': 'not-a-uuid'
        }
        serializer = FootnoteSerializer(data=data)
        self.assertFalse(serializer.is_valid())
        self.assertIn('document_id', serializer.errors)

    def test_missing_document_name(self):
        """Test serializer fails when document_name is missing."""
        data = {
            'document_id': '550e8400-e29b-41d4-a716-446655440000'
        }
        serializer = FootnoteSerializer(data=data)
        self.assertFalse(serializer.is_valid())
        self.assertIn('document_name', serializer.errors)


class ChatResponseSerializerTest(TestCase):
    """Tests for ChatResponseSerializer."""

    def test_valid_data(self):
        """Test serializer with valid data."""
        data = {
            'response': '# CQC Standards\n\nThe Care Quality Commission...',
            'follow_up_questions': ['What are HTM guidelines?', 'Tell me about RADS'],
            'footnotes': [
                {
                    'document_name': 'CQC Essential Standards',
                    'document_id': '550e8400-e29b-41d4-a716-446655440000'
                }
            ]
        }
        serializer = ChatResponseSerializer(data=data)
        self.assertTrue(serializer.is_valid())

    def test_empty_follow_up_questions(self):
        """Test serializer fails with empty follow-up questions list."""
        data = {
            'response': 'Test response',
            'follow_up_questions': [],
            'footnotes': [
                {
                    'document_name': 'Test Doc',
                    'document_id': '550e8400-e29b-41d4-a716-446655440000'
                }
            ]
        }
        serializer = ChatResponseSerializer(data=data)
        self.assertFalse(serializer.is_valid())
        self.assertIn('follow_up_questions', serializer.errors)


class DotNetAPIClientTest(TestCase):
    """Tests for DotNetAPIClient."""

    def setUp(self):
        """Set up test client."""
        self.client = DotNetAPIClient(base_url='http://test-api:8003')

    @patch('chat.services.requests.post')
    def test_send_message_success(self, mock_post):
        """Test successful message sending."""
        mock_response = Mock()
        mock_response.status_code = 200
        mock_response.content = b'{"response": "Test response"}'
        mock_response.json.return_value = {
            'response': 'Test response',
            'followUpQuestions': ['Question 1', 'Question 2'],
            'footnotes': [
                {
                    'documentName': 'Test Doc',
                    'documentId': '550e8400-e29b-41d4-a716-446655440000'
                }
            ]
        }
        mock_post.return_value = mock_response

        result = self.client.send_message('Test message', 'tenant-001')

        self.assertEqual(result['response'], 'Test response')
        self.assertEqual(len(result['followUpQuestions']), 2)
        mock_post.assert_called_once()

    @patch('chat.services.requests.post')
    def test_send_message_timeout(self, mock_post):
        """Test timeout handling."""
        from requests.exceptions import Timeout
        mock_post.side_effect = Timeout()

        with self.assertRaises(Timeout):
            self.client.send_message('Test message', 'tenant-001')

    @patch('chat.services.requests.post')
    def test_send_message_http_error(self, mock_post):
        """Test HTTP error handling."""
        from requests.exceptions import HTTPError
        mock_response = Mock()
        mock_response.status_code = 500
        mock_response.text = 'Internal Server Error'
        mock_response.content = b'Internal Server Error'
        mock_response.raise_for_status.side_effect = HTTPError(response=mock_response)
        mock_post.return_value = mock_response

        with self.assertRaises(HTTPError):
            self.client.send_message('Test message', 'tenant-001')

    @patch('chat.services.requests.get')
    def test_health_check_success(self, mock_get):
        """Test successful health check."""
        mock_response = Mock()
        mock_response.status_code = 200
        mock_get.return_value = mock_response

        result = self.client.health_check()

        self.assertTrue(result)

    @patch('chat.services.requests.get')
    def test_health_check_failure(self, mock_get):
        """Test failed health check."""
        from requests.exceptions import RequestException
        mock_get.side_effect = RequestException()

        result = self.client.health_check()

        self.assertFalse(result)


class ChatAPIViewTest(APITestCase):
    """Tests for ChatAPIView."""

    @patch('chat.views.get_api_client')
    def test_post_valid_message(self, mock_get_client):
        """Test POST with valid message."""
        mock_client = Mock()
        mock_client.send_message.return_value = {
            'response': 'Test response',
            'followUpQuestions': ['Question 1', 'Question 2'],
            'footnotes': [
                {
                    'documentName': 'Test Doc',
                    'documentId': '550e8400-e29b-41d4-a716-446655440000'
                }
            ]
        }
        mock_get_client.return_value = mock_client

        response = self.client.post(
            '/api/chat/message',
            {'message': 'What are CQC standards?'},
            format='json'
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn('response', response.data)
        self.assertIn('follow_up_questions', response.data)
        self.assertIn('footnotes', response.data)

    def test_post_missing_message(self):
        """Test POST with missing message."""
        response = self.client.post(
            '/api/chat/message',
            {},
            format='json'
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('error', response.data)

    def test_post_empty_message(self):
        """Test POST with empty message."""
        response = self.client.post(
            '/api/chat/message',
            {'message': '   '},
            format='json'
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_post_message_too_long(self):
        """Test POST with message exceeding max length."""
        response = self.client.post(
            '/api/chat/message',
            {'message': 'a' * 2001},
            format='json'
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    @patch('chat.views.get_api_client')
    def test_post_dotnet_api_timeout(self, mock_get_client):
        """Test POST with .NET API timeout."""
        from requests.exceptions import Timeout
        mock_client = Mock()
        mock_client.send_message.side_effect = Timeout()
        mock_get_client.return_value = mock_client

        response = self.client.post(
            '/api/chat/message',
            {'message': 'Test message'},
            format='json'
        )

        self.assertEqual(response.status_code, status.HTTP_504_GATEWAY_TIMEOUT)
        self.assertIn('error', response.data)

    @patch('chat.views.get_api_client')
    def test_post_dotnet_api_http_error(self, mock_get_client):
        """Test POST with .NET API HTTP error."""
        from requests.exceptions import HTTPError
        mock_response = Mock()
        mock_response.status_code = 500
        mock_client = Mock()
        mock_client.send_message.side_effect = HTTPError(response=mock_response)
        mock_get_client.return_value = mock_client

        response = self.client.post(
            '/api/chat/message',
            {'message': 'Test message'},
            format='json'
        )

        self.assertEqual(response.status_code, status.HTTP_502_BAD_GATEWAY)
        self.assertIn('error', response.data)

    @patch('chat.views.get_api_client')
    def test_post_dotnet_api_connection_error(self, mock_get_client):
        """Test POST with .NET API connection error."""
        from requests.exceptions import RequestException
        mock_client = Mock()
        mock_client.send_message.side_effect = RequestException()
        mock_get_client.return_value = mock_client

        response = self.client.post(
            '/api/chat/message',
            {'message': 'Test message'},
            format='json'
        )

        self.assertEqual(response.status_code, status.HTTP_503_SERVICE_UNAVAILABLE)
        self.assertIn('error', response.data)
