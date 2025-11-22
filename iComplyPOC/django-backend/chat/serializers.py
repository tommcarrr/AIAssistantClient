"""
Django REST Framework serializers for chat API.

These serializers validate and serialize chat request/response data
to ensure compatibility with the .NET ChatBotAPI backend.
"""

from rest_framework import serializers


class ChatRequestSerializer(serializers.Serializer):
    """
    Serializer for incoming chat requests.
    
    Validates user messages before forwarding to .NET API.
    """
    message = serializers.CharField(
        max_length=2000,
        required=True,
        error_messages={
            'required': 'Message is required',
            'max_length': 'Message cannot exceed 2000 characters',
            'blank': 'Message cannot be empty'
        }
    )
    tenant_id = serializers.CharField(
        max_length=100,
        required=True,
        error_messages={
            'required': 'Tenant ID is required',
            'max_length': 'Tenant ID cannot exceed 100 characters',
            'blank': 'Tenant ID cannot be empty'
        }
    )

    def validate_message(self, value):
        """Validate message field is not just whitespace."""
        if not value.strip():
            raise serializers.ValidationError('Message cannot be empty or whitespace')
        return value.strip()

    def validate_tenant_id(self, value):
        """Validate tenant_id field format."""
        if not value.strip():
            raise serializers.ValidationError('Tenant ID cannot be empty or whitespace')
        return value.strip()


class FootnoteSerializer(serializers.Serializer):
    """
    Serializer for document reference footnotes.
    
    Represents citations to compliance documents in chat responses.
    """
    document_name = serializers.CharField(
        max_length=200,
        required=True,
        error_messages={
            'required': 'Document name is required',
            'max_length': 'Document name cannot exceed 200 characters'
        }
    )
    document_id = serializers.UUIDField(
        required=True,
        error_messages={
            'required': 'Document ID is required',
            'invalid': 'Document ID must be a valid UUID'
        }
    )


class ChatResponseSerializer(serializers.Serializer):
    """
    Serializer for outgoing chat responses.
    
    Formats responses from .NET API for React frontend consumption.
    """
    response = serializers.CharField(
        required=True,
        error_messages={
            'required': 'Response is required'
        }
    )
    follow_up_questions = serializers.ListField(
        child=serializers.CharField(),
        required=True,
        error_messages={
            'required': 'Follow-up questions are required'
        }
    )
    footnotes = FootnoteSerializer(
        many=True,
        required=True,
        error_messages={
            'required': 'Footnotes are required'
        }
    )

    def validate_follow_up_questions(self, value):
        """Validate follow-up questions list."""
        if not isinstance(value, list):
            raise serializers.ValidationError('Follow-up questions must be a list')
        if len(value) == 0:
            raise serializers.ValidationError('At least one follow-up question is required')
        return value
