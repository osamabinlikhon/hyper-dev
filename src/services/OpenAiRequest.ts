/**
 * Enhanced OpenAI Request Handler for X SDK
 * Provides proper stream handling, abort functionality, and error management
 */

import { AbstractXRequestClass, XModelParams, XRequestOptions } from '@ant-design/x-sdk';
import OpenAI from 'openai';
import { getOpenAIConfig } from '../config/environment';
import { log } from './Logger';

// SSEFields type from @ant-design/x-sdk/x-stream
type SSEFields = 'data' | 'event' | 'id' | 'retry';

type OutputType = Partial<Record<SSEFields, any>>;
type InputType = XModelParams;

export interface OpenAIRequestOptions extends XRequestOptions<InputType, OutputType> {
  onStreamUpdate?: (content: string, delta: string) => void;
  onStreamComplete?: (fullContent: string) => void;
}

export class OpenAiRequest<
  Input extends InputType = InputType,
  Output extends OutputType = OutputType,
> extends AbstractXRequestClass<Input, Output> {
  private client: OpenAI;
  private abortController: AbortController | null = null;
  private streamTimeout: NodeJS.Timeout | null = null;
  private requestTimeout: NodeJS.Timeout | null = null;
  
  private _isTimeout = false;
  private _isStreamTimeout = false;
  private _isRequesting = false;

  constructor(options: OpenAIRequestOptions = {}) {
    super('openai', options as any);
    
    const config = getOpenAIConfig();
    log.info('OpenAiRequest', 'Initializing OpenAI client', {
      baseURL: config.baseURL,
      model: config.model,
      reasoningEnabled: config.reasoningEnabled,
      hasApiKey: !!config.apiKey
    });
    
    try {
      this.client = new OpenAI({
        baseURL: config.baseURL,
        apiKey: config.apiKey,
        dangerouslyAllowBrowser: true, // Note: Only for development/testing
      });
      log.info('OpenAiRequest', 'OpenAI client initialized successfully');
    } catch (error) {
      log.error('OpenAiRequest', 'Failed to initialize OpenAI client', error as Error);
      throw error;
    }
  }

  get asyncHandler(): Promise<any> {
    return Promise.resolve();
  }

  get isTimeout(): boolean {
    return this._isTimeout;
  }

  get isStreamTimeout(): boolean {
    return this._isStreamTimeout;
  }

  get isRequesting(): boolean {
    return this._isRequesting;
  }

  get manual(): boolean {
    return true;
  }

  /**
   * Execute the OpenAI request with proper stream handling
   */
  async run(input: Input): Promise<void> {
    const { callbacks } = this.options;
    this._isRequesting = true;
    this._isTimeout = false;
    this._isStreamTimeout = false;

    try {
      const config = getOpenAIConfig();
      
      log.info('OpenAiRequest', 'Starting request', {
        messageCount: input?.messages?.length || 0,
        model: config.model,
        reasoningEnabled: config.reasoningEnabled
      });
      
      // Set up abort controller
      this.abortController = new AbortController();
      
      // Set up timeouts
      this.setupTimeouts(config);
      
      // Prepare messages for OpenAI
      const messages = this.prepareMessages(input);
      log.debug('OpenAiRequest', 'Prepared messages', { 
        messageCount: messages.length,
        lastMessage: messages[messages.length - 1]?.content?.substring(0, 100)
      });
      
      // Create streaming request with reasoning support for OpenRouter
      const requestParams: any = {
        model: config.model,
        messages,
        stream: true,
        signal: this.abortController.signal,
      };

      // Add reasoning parameter for OpenRouter models that support it
      if (config.reasoningEnabled) {
        requestParams.reasoning = {
          enabled: true
        };
        log.info('OpenAiRequest', 'Reasoning enabled for OpenRouter model');
      }

      log.api.request('POST', `${config.baseURL}/chat/completions`, {
        model: config.model,
        messageCount: messages.length,
        reasoningEnabled: config.reasoningEnabled
      });

      const stream = await this.client.chat.completions.create(requestParams) as any;

      let fullContent = '';
      let accumulatedContent = '';
      let chunkCount = 0;

      log.info('OpenAiRequest', 'Stream started', { chunkCount: 0 });

      // Process stream chunks
      for await (const chunk of stream) {
        if (this._isTimeout || this._isStreamTimeout) {
          log.warn('OpenAiRequest', 'Stream interrupted due to timeout', {
            isTimeout: this._isTimeout,
            isStreamTimeout: this._isStreamTimeout
          });
          break;
        }

        const delta = chunk.choices[0]?.delta?.content || '';
        chunkCount++;
        
        if (delta) {
          accumulatedContent += delta;
          fullContent += delta;
          
          // Log streaming updates
          if (chunkCount % 5 === 0 || delta.length > 50) {
            log.chat.stream(accumulatedContent, delta);
          }
          
          // Update UI with streaming content
          (callbacks as any)?.onUpdate?.({
            data: accumulatedContent,
            event: 'message',
            id: 'streaming',
          });
          
          // Call custom stream update handler if provided
          if ((this.options as OpenAIRequestOptions).onStreamUpdate) {
            (this.options as OpenAIRequestOptions).onStreamUpdate!(accumulatedContent, delta);
          }
        }
      }

      log.info('OpenAiRequest', 'Stream completed', { 
        chunkCount, 
        totalLength: fullContent.length 
      });

      // Complete the stream
      if (!this._isTimeout && !this._isStreamTimeout) {
        log.chat.complete(fullContent);
        
        (callbacks as any)?.onUpdate?.({
          data: fullContent,
          event: 'completed',
          id: 'final',
        });
        
        (callbacks as any)?.onSuccess?.({
          data: fullContent,
          event: 'success',
        });
        
        // Call custom stream complete handler if provided
        if ((this.options as OpenAIRequestOptions).onStreamComplete) {
          (this.options as OpenAIRequestOptions).onStreamComplete!(fullContent);
        }
      }

    } catch (error: any) {
      log.error('OpenAiRequest', 'Request failed', error, {
        isTimeout: this._isTimeout,
        isStreamTimeout: this._isStreamTimeout
      });
      this.handleError(error, callbacks as any);
    } finally {
      this.cleanup();
    }
  }

  /**
   * Abort the current request
   */
  abort(): void {
    log.warn('OpenAiRequest', 'Aborting request');
    
    if (this.abortController) {
      this.abortController.abort();
    }
    
    this._isTimeout = true;
    this.cleanup();
    
    const { callbacks } = this.options;
    callbacks?.onError?.(new Error('Request aborted by user'));
  }

  /**
   * Prepare messages for OpenAI API
   */
  private prepareMessages(input: Input): Array<{ role: string; content: string }> {
    const messages = input?.messages || [];
    
    const prepared = messages.map(msg => ({
      role: msg.role || 'user',
      content: typeof msg.content === 'string' ? msg.content : (msg.content as any)?.text || '',
    }));

    log.debug('OpenAiRequest', 'Messages prepared', {
      originalCount: messages.length,
      preparedCount: prepared.length
    });

    return prepared;
  }

  /**
   * Set up request and stream timeouts
   */
  private setupTimeouts(config: { requestTimeout: number; streamTimeout: number }): void {
    log.debug('OpenAiRequest', 'Setting up timeouts', {
      requestTimeout: config.requestTimeout,
      streamTimeout: config.streamTimeout
    });

    // Request timeout
    this.requestTimeout = setTimeout(() => {
      log.warn('OpenAiRequest', 'Request timeout reached');
      this._isTimeout = true;
      this.abort();
    }, config.requestTimeout);

    // Stream timeout
    this.streamTimeout = setTimeout(() => {
      log.warn('OpenAiRequest', 'Stream timeout reached');
      this._isStreamTimeout = true;
      this.abort();
    }, config.streamTimeout);
  }

  /**
   * Handle errors appropriately
   */
  private handleError(error: any, callbacks?: OpenAIRequestOptions['callbacks']): void {
    let errorMessage = 'An unknown error occurred';
    
    if (error.name === 'AbortError') {
      errorMessage = 'Request was cancelled';
      log.warn('OpenAiRequest', 'Request was cancelled by user');
    } else if (error.response?.data?.error?.message) {
      errorMessage = error.response.data.error.message;
      log.error('OpenAiRequest', 'API error response', error, {
        status: error.response.status,
        statusText: error.response.statusText,
        apiMessage: error.response.data.error.message
      });
    } else if (error.message) {
      errorMessage = error.message;
      log.error('OpenAiRequest', 'Request error', error);
    }
    
    callbacks?.onError?.(new Error(errorMessage));
  }

  /**
   * Clean up timeouts and reset state
   */
  private cleanup(): void {
    log.debug('OpenAiRequest', 'Cleaning up resources');
    
    this._isRequesting = false;
    
    if (this.requestTimeout) {
      clearTimeout(this.requestTimeout);
      this.requestTimeout = null;
    }
    
    if (this.streamTimeout) {
      clearTimeout(this.streamTimeout);
      this.streamTimeout = null;
    }
    
    this.abortController = null;
  }
}