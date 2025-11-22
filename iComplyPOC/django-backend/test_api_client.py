"""Test script for DotNetAPIClient service."""

import os
import sys
import django

# Setup Django
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'icomply_backend.settings')
django.setup()

from chat.services import DotNetAPIClient, get_api_client


def test_api_client_health_check():
    """Test .NET API health check."""
    print("Testing DotNetAPIClient health check...")
    
    client = DotNetAPIClient()
    is_healthy = client.health_check()
    
    if is_healthy:
        print(f"  ✅ .NET API is healthy at {client.base_url}")
    else:
        print(f"  ⚠️  .NET API health check failed (API may not be running)")
    
    return is_healthy


def test_send_message():
    """Test sending a message to .NET API."""
    print("\nTesting send_message()...")
    
    client = DotNetAPIClient()
    
    try:
        response = client.send_message(
            message="What are the CQC essential standards?",
            tenant_id="tenant-demo-001"
        )
        
        # Validate response structure
        assert 'response' in response, "Missing 'response' field"
        assert 'followUpQuestions' in response, "Missing 'followUpQuestions' field"
        assert 'footnotes' in response, "Missing 'footnotes' field"
        
        print(f"  ✅ Response received:")
        print(f"     Response length: {len(response['response'])} chars")
        print(f"     Follow-up questions: {len(response['followUpQuestions'])}")
        print(f"     Footnotes: {len(response['footnotes'])}")
        
        # Print first 200 chars of response
        print(f"\n  Response preview: {response['response'][:200]}...")
        
        return True
        
    except Exception as e:
        print(f"  ❌ Error: {type(e).__name__}: {str(e)}")
        return False


def test_singleton():
    """Test singleton pattern."""
    print("\nTesting singleton pattern...")
    
    client1 = get_api_client()
    client2 = get_api_client()
    
    assert client1 is client2, "Singleton pattern failed"
    print(f"  ✅ Singleton pattern works")


if __name__ == '__main__':
    print("=" * 60)
    print("DotNetAPIClient Service Tests")
    print("=" * 60)
    
    # Test health check first
    api_running = test_api_client_health_check()
    
    if api_running:
        # Only test send_message if API is running
        success = test_send_message()
        test_singleton()
        
        if success:
            print("\n" + "=" * 60)
            print("ALL API CLIENT TESTS PASSED ✅")
            print("=" * 60)
        else:
            print("\n" + "=" * 60)
            print("SOME TESTS FAILED ❌")
            print("=" * 60)
            sys.exit(1)
    else:
        print("\n" + "=" * 60)
        print("⚠️  Skipping message test - .NET API not running")
        print("Start the API with: cd ../dotnet-api && dotnet run")
        print("=" * 60)
        test_singleton()
