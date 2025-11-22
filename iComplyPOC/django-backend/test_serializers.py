"""Test script for serializers."""

import os
import sys
import django

# Setup Django
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'icomply_backend.settings')
django.setup()

from chat.serializers import ChatRequestSerializer, FootnoteSerializer, ChatResponseSerializer
import uuid

def test_chat_request_serializer():
    """Test ChatRequestSerializer validation."""
    print("Testing ChatRequestSerializer...")
    
    # Valid data
    data = {'message': 'What are CQC standards?', 'tenant_id': 'tenant-demo-001'}
    serializer = ChatRequestSerializer(data=data)
    assert serializer.is_valid(), f"Valid data failed: {serializer.errors}"
    print(f"  ✅ Valid data: {serializer.validated_data}")
    
    # Missing message
    data = {'tenant_id': 'tenant-demo-001'}
    serializer = ChatRequestSerializer(data=data)
    assert not serializer.is_valid(), "Missing message should fail"
    assert 'message' in serializer.errors
    print(f"  ✅ Missing message validation works")
    
    # Empty message
    data = {'message': '   ', 'tenant_id': 'tenant-demo-001'}
    serializer = ChatRequestSerializer(data=data)
    assert not serializer.is_valid(), "Empty message should fail"
    print(f"  ✅ Empty message validation works")
    
    # Message too long
    data = {'message': 'a' * 2001, 'tenant_id': 'tenant-demo-001'}
    serializer = ChatRequestSerializer(data=data)
    assert not serializer.is_valid(), "Message too long should fail"
    assert 'message' in serializer.errors
    print(f"  ✅ Message length validation works")
    
    print("ChatRequestSerializer: PASSED\n")

def test_footnote_serializer():
    """Test FootnoteSerializer validation."""
    print("Testing FootnoteSerializer...")
    
    # Valid data
    data = {
        'document_name': 'CQC Essential Standards',
        'document_id': '550e8400-e29b-41d4-a716-446655440000'
    }
    serializer = FootnoteSerializer(data=data)
    assert serializer.is_valid(), f"Valid data failed: {serializer.errors}"
    print(f"  ✅ Valid data: {serializer.validated_data}")
    
    # Invalid UUID
    data = {
        'document_name': 'CQC Essential Standards',
        'document_id': 'not-a-uuid'
    }
    serializer = FootnoteSerializer(data=data)
    assert not serializer.is_valid(), "Invalid UUID should fail"
    assert 'document_id' in serializer.errors
    print(f"  ✅ UUID validation works")
    
    print("FootnoteSerializer: PASSED\n")

def test_chat_response_serializer():
    """Test ChatResponseSerializer validation."""
    print("Testing ChatResponseSerializer...")
    
    # Valid data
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
    assert serializer.is_valid(), f"Valid data failed: {serializer.errors}"
    print(f"  ✅ Valid data serialized correctly")
    
    # Empty follow-up questions
    data['follow_up_questions'] = []
    serializer = ChatResponseSerializer(data=data)
    assert not serializer.is_valid(), "Empty follow-up questions should fail"
    print(f"  ✅ Follow-up questions validation works")
    
    print("ChatResponseSerializer: PASSED\n")

if __name__ == '__main__':
    try:
        test_chat_request_serializer()
        test_footnote_serializer()
        test_chat_response_serializer()
        print("=" * 50)
        print("ALL SERIALIZER TESTS PASSED ✅")
        print("=" * 50)
    except AssertionError as e:
        print(f"\n❌ Test failed: {e}")
        sys.exit(1)
    except Exception as e:
        print(f"\n❌ Error: {e}")
        import traceback
        traceback.print_exc()
        sys.exit(1)
