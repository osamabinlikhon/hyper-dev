/**
 * Environment Configuration for OpenAI Integration
 * Provides type-safe access to environment variables
 */

import { log } from '../services/Logger';

export interface OpenAIConfig {
  apiKey: string;
  baseURL: string;
  model: string;
  requestTimeout: number;
  streamTimeout: number;
  reasoningEnabled?: boolean;
  e2bApiKey?: string;
}

export interface EnvironmentConfig {
  openai: OpenAIConfig;
}

/**
 * Get OpenAI configuration from environment variables
 */
export function getOpenAIConfig(): OpenAIConfig {
  const apiKey = (import.meta as any).env.VITE_OPENAI_API_KEY;
  const baseURL = (import.meta as any).env.VITE_OPENAI_BASE_URL || 'https://api.openai.com/v1';
  const model = (import.meta as any).env.VITE_OPENAI_MODEL || 'gpt-3.5-turbo';
  const requestTimeout = parseInt((import.meta as any).env.VITE_REQUEST_TIMEOUT || '30000', 10);
  const streamTimeout = parseInt((import.meta as any).env.VITE_STREAM_TIMEOUT || '60000', 10);
  const e2bApiKey = (import.meta as any).env.VITE_E2B_API_KEY;

  log.debug('Environment', 'Loading OpenAI configuration', {
    hasApiKey: !!apiKey,
    baseURL,
    model,
    requestTimeout,
    streamTimeout,
    hasE2BKey: !!e2bApiKey
  });

  if (!apiKey) {
    const error = new Error('VITE_OPENAI_API_KEY environment variable is required');
    log.error('Environment', 'Missing OpenAI API key', error);
    throw error;
  }

  // Enable reasoning for OpenRouter models that support it
  const reasoningEnabled = model.includes('upstage/solar-pro-3') || model.includes(':free');

  const config = {
    apiKey,
    baseURL,
    model,
    requestTimeout,
    streamTimeout,
    reasoningEnabled,
    e2bApiKey,
  };

  log.info('Environment', 'OpenAI configuration loaded', {
    baseURL: config.baseURL,
    model: config.model,
    reasoningEnabled: config.reasoningEnabled,
    hasE2BKey: !!config.e2bApiKey
  });

  return config;
}

/**
 * Validate environment configuration
 */
export function validateConfig(): { isValid: boolean; errors: string[] } {
  log.info('Environment', 'Starting configuration validation');
  
  const errors: string[] = [];
  
  try {
    const config = getOpenAIConfig();
    
    if (!config.apiKey) {
      errors.push('VITE_OPENAI_API_KEY is required');
    }
    
    if (!config.baseURL) {
      errors.push('VITE_OPENAI_BASE_URL is required');
    }
    
    if (!config.model) {
      errors.push('VITE_OPENAI_MODEL is required');
    }
    
    if (config.requestTimeout < 1000) {
      errors.push('VITE_REQUEST_TIMEOUT should be at least 1000ms');
    }
    
    if (config.streamTimeout < 1000) {
      errors.push('VITE_STREAM_TIMEOUT should be at least 1000ms');
    }
    
    // E2B API key is optional but recommended for code execution
    if (!config.e2bApiKey) {
      log.warn('Environment', 'VITE_E2B_API_KEY is not set. Code execution features will be disabled.');
    }
    
    const result = {
      isValid: errors.length === 0,
      errors,
    };

    if (result.isValid) {
      log.info('Environment', 'Configuration validation successful');
    } else {
      log.warn('Environment', 'Configuration validation failed', { errors });
    }

    return result;
    
  } catch (error) {
    log.error('Environment', 'Configuration validation error', error as Error);
    errors.push(error instanceof Error ? error.message : 'Configuration error');
    return {
      isValid: false,
      errors,
    };
  }
}