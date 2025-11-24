/**
 * API client for Django backend
 * Handles communication between React frontend and Django API
 */

// Django API base URL
const API_BASE_URL = 'http://localhost:8001';

// API request timeout in milliseconds
const REQUEST_TIMEOUT = 30000;

/**
 * Chat request payload
 */
export interface ChatRequest {
  message: string;
  tenant_id: string;
}

/**
 * Document reference footnote
 */
export interface Footnote {
  text: string;
  value: string;
  document_name?: string;
  document_id?: string;
}

/**
 * Chat response from Django backend
 */
export interface ChatResponse {
  response: string;
  conversation_id?: string;
  footnotes?: Footnote[];
  follow_up_prompts?: Array<{ text: string; message: string }>;
  timestamp?: string;
}

/**
 * API error response
 */
export interface ApiError {
  error: string;
  details?: string;
  status: number;
}

/**
 * Custom error class for API errors
 */
export class ChatApiError extends Error {
  status: number;
  details?: string;

  constructor(message: string, status: number, details?: string) {
    super(message);
    this.name = 'ChatApiError';
    this.status = status;
    this.details = details;
  }
}

/**
 * Send a chat message to Django backend
 * @param message - User message text
 * @param tenantId - Tenant identifier
 * @returns Promise resolving to chat response
 * @throws ChatApiError on failure
 */
export async function sendMessage(message: string, tenantId: string): Promise<ChatResponse> {
  // Validate inputs
  if (!message || !message.trim()) {
    throw new ChatApiError('Message cannot be empty', 400);
  }

  if (!tenantId || !tenantId.trim()) {
    throw new ChatApiError('Tenant ID cannot be empty', 400);
  }

  if (message.length > 2000) {
    throw new ChatApiError('Message cannot exceed 2000 characters', 400);
  }

  // Prepare request payload
  const payload: ChatRequest = {
    message: message.trim(),
    tenant_id: tenantId.trim(),
  };

  // Create abort controller for timeout
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT);

  try {
    const response = await fetch(`${API_BASE_URL}/api/chat/message`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    // Handle HTTP errors
    if (!response.ok) {
      let errorMessage = `HTTP ${response.status}: ${response.statusText}`;
      const errorDetails: string | undefined = undefined;

      try {
        const errorData = await response.json();
        if (errorData.error) {
          errorMessage = errorData.error;
        }
      } catch (parseError) {
        // If error response is not JSON, use status text
        console.warn('Failed to parse error response as JSON:', parseError);
      }

      throw new ChatApiError(errorMessage, response.status, errorDetails);
    }

    // Parse successful response
    const data: ChatResponse = await response.json();

    // Validate response structure
    if (!data || typeof data !== 'object') {
      throw new ChatApiError('Invalid response format from server', 500);
    }

    if (!data.response || typeof data.response !== 'string') {
      throw new ChatApiError('Missing or invalid response field in server response', 500);
    }

    return data;
  } catch (error) {
    clearTimeout(timeoutId);

    // Handle abort/timeout errors
    if (error instanceof Error && error.name === 'AbortError') {
      throw new ChatApiError('Request timeout - server did not respond in time', 408);
    }

    // Handle network errors
    if (error instanceof TypeError) {
      throw new ChatApiError('Network error - unable to reach server', 0, error.message);
    }

    // Re-throw ChatApiError as-is
    if (error instanceof ChatApiError) {
      throw error;
    }

    // Handle unexpected errors
    throw new ChatApiError(
      'Unexpected error occurred',
      500,
      error instanceof Error ? error.message : String(error)
    );
  }
}

/**
 * Health check endpoint
 * @returns Promise resolving to true if backend is healthy
 */
export async function checkHealth(): Promise<boolean> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/health/`, {
      method: 'GET',
      headers: {
        Accept: 'application/json',
      },
    });

    return response.ok;
  } catch {
    return false;
  }
}
