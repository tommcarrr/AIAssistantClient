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


class FollowUpPromptSerializer(serializers.Serializer):
    """
    Serializer for follow-up prompt suggestions.
    
    Represents suggested questions/prompts to guide the conversation.
    """
    text = serializers.CharField(
        max_length=200,
        required=True,
        error_messages={
            'required': 'Prompt text is required',
            'max_length': 'Prompt text cannot exceed 200 characters'
        }
    )
    message = serializers.CharField(
        max_length=200,
        required=True,
        error_messages={
            'required': 'Prompt message is required',
            'max_length': 'Prompt message cannot exceed 200 characters'
        }
    )


class FootnoteSerializer(serializers.Serializer):
    """
    Serializer for document reference footnotes.
    
    Represents citations to compliance documents in chat responses.
    """
    text = serializers.CharField(
        max_length=500,
        required=True,
        error_messages={
            'required': 'Footnote text is required',
            'max_length': 'Footnote text cannot exceed 500 characters'
        }
    )
    value = serializers.CharField(
        max_length=200,
        required=True,
        error_messages={
            'required': 'Footnote value is required',
            'max_length': 'Footnote value cannot exceed 200 characters'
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
    follow_up_prompts = FollowUpPromptSerializer(
        many=True,
        required=False,
        allow_null=True,
        default=list
    )
    footnotes = FootnoteSerializer(
        many=True,
        required=False,
        allow_null=True,
        default=list
    )
