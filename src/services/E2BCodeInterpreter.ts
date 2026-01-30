/**
 * E2B Code Interpreter Service
 * Provides sandboxed code execution capabilities using E2B
 */

import { getOpenAIConfig } from '../config/environment';
import { log } from './Logger';

export interface CodeExecutionRequest {
  code: string;
  language?: string;
  timeout?: number;
}

export interface CodeExecutionResult {
  success: boolean;
  output?: string;
  error?: string;
  executionTime?: number;
  logs?: string[];
}

export class E2BCodeInterpreter {
  private apiKey: string;
  private baseURL: string = 'https://api.e2b.dev/v1';

  constructor() {
    const config = getOpenAIConfig();
    this.apiKey = config.e2bApiKey || '';
    
    if (!this.apiKey) {
      log.error('E2BCodeInterpreter', 'E2B API key not found in environment');
      throw new Error('E2B API key is required. Please set VITE_E2B_API_KEY in your environment.');
    }
    
    log.info('E2BCodeInterpreter', 'E2B Code Interpreter initialized', {
      hasApiKey: !!this.apiKey,
      baseURL: this.baseURL
    });
  }

  /**
   * Execute code in E2B sandbox
   */
  async executeCode(request: CodeExecutionRequest): Promise<CodeExecutionResult> {
    const startTime = Date.now();
    
    log.info('E2BCodeInterpreter', 'Starting code execution', {
      language: request.language || 'python',
      codeLength: request.code.length,
      timeout: request.timeout || 30000
    });
    
    try {
      log.api.request('POST', `${this.baseURL}/interpretations`, {
        language: request.language || 'python',
        codeLength: request.code.length,
        timeout: request.timeout || 30000
      });

      const response = await fetch(`${this.baseURL}/interpretations`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify({
          code: request.code,
          language: request.language || 'python',
          timeout: request.timeout || 30000,
        }),
      });

      log.api.response('POST', `${this.baseURL}/interpretations`, response.status);

      if (!response.ok) {
        const errorText = await response.text();
        log.error('E2BCodeInterpreter', 'E2B API error', new Error(errorText), {
          status: response.status,
          statusText: response.statusText,
          response: errorText
        });
        throw new Error(`E2B API error: ${response.status} ${response.statusText}`);
      }

      const result = await response.json();
      const executionTime = Date.now() - startTime;

      log.info('E2BCodeInterpreter', 'Code execution completed', {
        success: !result.error,
        executionTime,
        outputLength: result.output?.length || 0,
        errorLength: result.error?.length || 0,
        logCount: result.logs?.length || 0
      });

      return {
        success: !result.error,
        output: result.output,
        error: result.error,
        executionTime,
        logs: result.logs || [],
      };
    } catch (error) {
      const executionTime = Date.now() - startTime;
      log.error('E2BCodeInterpreter', 'Code execution failed', error instanceof Error ? error : new Error(String(error)), {
        language: request.language || 'python',
        codeLength: request.code.length,
        executionTime
      });
      
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error occurred',
        executionTime,
      };
    }
  }

  /**
   * Execute Python code with common data science libraries
   */
  async executePython(code: string, timeout?: number): Promise<CodeExecutionResult> {
    log.debug('E2BCodeInterpreter', 'Executing Python code', {
      codeLength: code.length,
      timeout
    });

    // Prepend common imports for data science
    const enhancedCode = `
import pandas as pd
import numpy as np
import matplotlib.pyplot as plt
import seaborn as sns
from datetime import datetime
import json

${code}
`;

    log.debug('E2BCodeInterpreter', 'Enhanced Python code prepared', {
      originalLength: code.length,
      enhancedLength: enhancedCode.length
    });

    const result = await this.executeCode({
      code: enhancedCode,
      language: 'python',
      timeout,
    });

    log.code.execution('python', code, result);
    return result;
  }

  /**
   * Execute JavaScript code
   */
  async executeJavaScript(code: string, timeout?: number): Promise<CodeExecutionResult> {
    log.debug('E2BCodeInterpreter', 'Executing JavaScript code', {
      codeLength: code.length,
      timeout
    });

    const result = await this.executeCode({
      code,
      language: 'javascript',
      timeout,
    });

    log.code.execution('javascript', code, result);
    return result;
  }

  /**
   * Test connection to E2B API
   */
  async testConnection(): Promise<boolean> {
    log.info('E2BCodeInterpreter', 'Testing E2B connection');
    
    try {
      const result = await this.executePython('print("E2B connection test successful")');
      const success = result.success;
      
      if (success) {
        log.info('E2BCodeInterpreter', 'E2B connection test successful');
      } else {
        log.warn('E2BCodeInterpreter', 'E2B connection test failed', {
          error: result.error
        });
      }
      
      return success;
    } catch (error) {
      log.error('E2BCodeInterpreter', 'E2B connection test error', error instanceof Error ? error : new Error(String(error)));
      return false;
    }
  }
}