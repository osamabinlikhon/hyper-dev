/**
 * Enhanced X SDK Chat Component with OpenAI Integration and Markdown Streaming
 * Provides a complete chat interface with streaming, markdown rendering, and security features
 */

import React, { useState, useCallback, useMemo } from 'react';
import { Bubble, Sender } from '@ant-design/x';
import { OpenAIChatProvider } from '@ant-design/x-sdk';
import { Flex, message, ConfigProvider, theme, Button, Space, Drawer } from 'antd';
import { CodeOutlined, CloseOutlined } from '@ant-design/icons';
import { OpenAiRequest } from '../services/OpenAiRequest';
import { validateConfig, getOpenAIConfig } from '../config/environment';
import CodeExecutionPanel from './CodeExecutionPanel';
import { log } from '../services/Logger';
import type { XModelMessage } from '@ant-design/x-sdk';

// Types for our chat interface
interface ChatMessage extends XModelMessage {
  id: string;
  timestamp?: number;
  status?: 'pending' | 'streaming' | 'completed' | 'error';
  isMarkdown?: boolean;
}

interface ChatState {
  messages: ChatMessage[];
  isRequesting: boolean;
  error: string | null;
  streamingMessageId: string | null;
  showCodePanel: boolean;
}

// Create the OpenAI provider with enhanced markdown streaming support
const createOpenAIProvider = () => {
  const openAiRequest = new OpenAiRequest({
    onStreamUpdate: (content: string, delta: string) => {
      // Enhanced stream update with markdown support
      log.chat.stream(content, delta);
    },
    onStreamComplete: (fullContent: string) => {
      // Enhanced stream complete with markdown processing
      log.chat.complete(fullContent);
    },
  });

  return new OpenAIChatProvider<XModelMessage, any, any>({
    request: openAiRequest,
  });
};

const XSDKChat: React.FC = () => {
  const [content, setContent] = useState('');
  const [chatState, setChatState] = useState<ChatState>({
    messages: [],
    isRequesting: false,
    error: null,
    streamingMessageId: null,
    showCodePanel: false,
  });

  // Validate configuration on mount
  React.useEffect(() => {
    log.info('XSDKChat', 'Component mounting, validating configuration');
    const validation = validateConfig();
    if (!validation.isValid) {
      const errorMsg = `Configuration error: ${validation.errors.join(', ')}`;
      log.error('XSDKChat', 'Configuration validation failed', new Error(errorMsg), {
        errors: validation.errors
      });
      message.error(errorMsg);
      setChatState(prev => ({
        ...prev,
        error: validation.errors.join(', '),
      }));
    } else {
      log.info('XSDKChat', 'Configuration validation successful');
    }
  }, []);

  // Create provider with error handling
  const provider = useMemo(() => {
    try {
      log.info('XSDKChat', 'Creating OpenAI provider');
      const createdProvider = createOpenAIProvider();
      log.info('XSDKChat', 'OpenAI provider created successfully');
      return createdProvider;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to initialize OpenAI provider';
      log.error('XSDKChat', 'Failed to create OpenAI provider', error as Error);
      message.error(errorMessage);
      setChatState(prev => ({ ...prev, error: errorMessage }));
      return null;
    }
  }, []);

  // Generate unique message ID
  const generateMessageId = useCallback(() => {
    const id = `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    log.debug('XSDKChat', 'Generated message ID', { id });
    return id;
  }, []);

  // Handle sending messages with enhanced markdown support
  const handleSendMessage = useCallback(async (value: string) => {
    if (!value.trim() || !provider) {
      log.warn('XSDKChat', 'Cannot send message', { 
        hasValue: !!value.trim(), 
        hasProvider: !!provider 
      });
      return;
    }

    log.info('XSDKChat', 'Sending message', { 
      contentLength: value.length,
      contentPreview: value.substring(0, 100)
    });

    const userMessage: ChatMessage = {
      id: generateMessageId(),
      role: 'user',
      content: value.trim(),
      timestamp: Date.now(),
      status: 'completed',
      isMarkdown: false,
    };

    // Log user message
    const content = typeof userMessage.content === 'string' ? userMessage.content : userMessage.content.text || '';
    log.chat.message('user', content, {
      messageId: userMessage.id,
      timestamp: userMessage.timestamp
    });

    // Add user message immediately
    setChatState(prev => ({
      ...prev,
      messages: [...prev.messages, userMessage],
      isRequesting: true,
      error: null,
    }));

    // Create assistant message placeholder with markdown support
    const assistantMessageId = generateMessageId();
    const assistantMessage: ChatMessage = {
      id: assistantMessageId,
      role: 'assistant',
      content: '',
      timestamp: Date.now(),
      status: 'streaming',
      isMarkdown: true, // Enable markdown rendering for assistant messages
    };

    setChatState(prev => ({
      ...prev,
      messages: [...prev.messages, assistantMessage],
      streamingMessageId: assistantMessageId,
    }));

    try {
      log.info('XSDKChat', 'Making API request', {
        messageCount: chatState.messages.length + 1,
        currentMessageId: assistantMessageId
      });

      // Use the provider's request method with enhanced context
      await (provider as any).request({
        messages: [
          ...chatState.messages.map(msg => ({ role: msg.role, content: msg.content })),
          { role: 'user', content: value.trim() },
        ],
      });

      log.info('XSDKChat', 'API request completed successfully');

      // Update assistant message status
      setChatState(prev => ({
        ...prev,
        messages: prev.messages.map(msg =>
          msg.id === assistantMessageId
            ? { ...msg, status: 'completed' as const }
            : msg
        ),
        isRequesting: false,
        streamingMessageId: null,
      }));

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to send message';
      log.error('XSDKChat', 'API request failed', error instanceof Error ? error : new Error(String(error)), {
        messageId: assistantMessageId,
        contentLength: value.length
      });
      
      // Update assistant message with error
      setChatState(prev => ({
        ...prev,
        messages: prev.messages.map(msg =>
          msg.id === assistantMessageId
            ? { ...msg, content: `Error: ${errorMessage}`, status: 'error' as const }
            : msg
        ),
        isRequesting: false,
        error: errorMessage,
        streamingMessageId: null,
      }));

      message.error(errorMessage);
    }
  }, [provider, chatState.messages, generateMessageId]);

  // Handle abort with enhanced cleanup
  const handleAbort = useCallback(() => {
    log.warn('XSDKChat', 'Aborting request');
    
    if (provider && 'abort' in provider) {
      (provider as any).abort();
      setChatState(prev => ({ 
        ...prev, 
        isRequesting: false,
        streamingMessageId: null,
      }));
      message.info('Request cancelled');
    }
  }, [provider]);

  // Toggle code execution panel
  const toggleCodePanel = useCallback(() => {
    const newState = !chatState.showCodePanel;
    log.info('XSDKChat', 'Toggling code panel', { 
      newState,
      currentState: chatState.showCodePanel 
    });
    
    setChatState(prev => ({
      ...prev,
      showCodePanel: newState,
    }));
  }, [chatState.showCodePanel]);

  // Transform messages for Bubble component with markdown support
  const bubbleItems = useMemo(() => {
    const items = chatState.messages.map(({ id, isMarkdown, ...message }) => ({
      key: id,
      role: message.role,
      content: message.content,
      // Enable markdown rendering for assistant messages
      isMarkdown: isMarkdown,
    }));

    log.debug('XSDKChat', 'Transforming messages for display', {
      messageCount: items.length,
      hasStreamingMessage: !!chatState.streamingMessageId
    });

    return items;
  }, [chatState.messages, chatState.streamingMessageId]);

  // Configure bubble roles with enhanced styling
  const role = {
    assistant: {
      placement: 'start' as const,
      typing: chatState.isRequesting,
      variant: 'shadow' as const,
      loading: chatState.streamingMessageId !== null,
    },
    user: {
      placement: 'end' as const,
      variant: 'filled' as const,
    },
  };

  // Enhanced custom styles with markdown support
  const containerStyle: React.CSSProperties = {
    height: '600px',
    padding: '16px',
    border: '1px solid #f0f0f0',
    borderRadius: '12px',
    backgroundColor: '#ffffff',
    boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
  };

  const bubbleListStyle: React.CSSProperties = {
    maxHeight: '480px',
    overflowY: 'auto',
    padding: '8px 0',
    scrollBehavior: 'smooth',
  };

  // Show configuration error if present
  if (chatState.error && chatState.messages.length === 0) {
    return (
      <ConfigProvider theme={{ algorithm: theme.defaultAlgorithm }}>
        <Flex vertical style={containerStyle}>
          <div style={{ textAlign: 'center', padding: '40px 20px' }}>
            <h3>Configuration Error</h3>
            <p style={{ color: '#ff4d4f' }}>{chatState.error}</p>
            <p style={{ color: '#8c8c8c', fontSize: '12px' }}>
              Please check your .env file and ensure all required environment variables are set.
            </p>
            <p style={{ color: '#8c8c8c', fontSize: '12px', marginTop: '8px' }}>
              See SECURITY.md for setup instructions.
            </p>
          </div>
        </Flex>
      </ConfigProvider>
    );
  }

  return (
    <ConfigProvider theme={{ 
      algorithm: theme.defaultAlgorithm,
      token: {
        colorPrimary: '#1890ff',
        borderRadius: 8,
      },
    }}>
      <Flex
        vertical
        justify="space-between"
        style={containerStyle}
      >
        {/* Header */}
        <div style={{
          padding: '8px 16px',
          borderBottom: '1px solid #f0f0f0',
          marginBottom: '8px',
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h3 style={{ margin: 0, color: '#262626' }}>
              AI Chat Interface
              {(() => {
                try {
                  const config = getOpenAIConfig();
                  return (
                    <span style={{
                      marginLeft: '8px',
                      color: '#52c41a',
                      fontSize: '12px',
                      fontWeight: 'normal',
                    }}>
                      • {config.model}
                    </span>
                  );
                } catch {
                  return null;
                }
              })()}
              {chatState.isRequesting && (
                <span style={{
                  marginLeft: '8px',
                  color: '#1890ff',
                  fontSize: '14px',
                }}>
                  • Streaming...
                </span>
              )}
            </h3>
            
            {/* Code Execution Toggle */}
            <Space>
              <Button
                type="text"
                icon={<CodeOutlined />}
                onClick={toggleCodePanel}
                title="Toggle Code Execution Panel"
                size="small"
              >
                Code
              </Button>
            </Space>
          </div>
        </div>

        {/* Messages */}
        <div style={bubbleListStyle}>
          <Bubble.List 
            role={role} 
            items={bubbleItems}
            style={{ padding: '0 8px' }}
          />
        </div>
        
        {/* Input */}
        <Sender
          value={content}
          onChange={setContent}
          loading={chatState.isRequesting}
          onCancel={handleAbort}
          onSubmit={handleSendMessage}
          placeholder="Type your message... (Markdown supported)"
          style={{ marginTop: '16px' }}
          submitButtonProps={{
            type: 'primary',
            size: 'middle',
          }}
          // Enhanced input features
          allowSpeech={false}
          allowAttachment={false}
          allowMention={false}
        />
      </Flex>

      {/* Code Execution Panel Drawer */}
      <Drawer
        title={
          <Space>
            <CodeOutlined />
            <span>Code Execution Panel</span>
          </Space>
        }
        placement="right"
        width={600}
        open={chatState.showCodePanel}
        onClose={toggleCodePanel}
        extra={
          <Button 
            type="text" 
            icon={<CloseOutlined />} 
            onClick={toggleCodePanel}
            size="small"
          />
        }
      >
        <CodeExecutionPanel />
      </Drawer>
    </ConfigProvider>
  );
};

export default XSDKChat;