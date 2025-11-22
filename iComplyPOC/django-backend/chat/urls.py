"""
URL configuration for chat app.
"""
from django.urls import path
from . import views

urlpatterns = [
    path('health/', views.health_check, name='health_check'),
    path('chat/message', views.ChatAPIView.as_view(), name='chat_message'),
]
