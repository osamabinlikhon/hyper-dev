/**
 * Code Execution Panel Component
 * Provides a UI for executing code in E2B sandbox
 */

import React, { useState, useCallback, useMemo } from 'react';
import { Card, Button, Input, Select, Space, Typography, Alert, Spin, Divider } from 'antd';
import { PlayCircleOutlined, CodeOutlined, ClockCircleOutlined } from '@ant-design/icons';
import { E2BCodeInterpreter, CodeExecutionResult } from '../services/E2BCodeInterpreter';
import { log } from '../services/Logger';

const { TextArea } = Input;
const { Text, Paragraph } = Typography;
const { Option } = Select;

interface CodeExecutionPanelProps {
  onResult?: (result: CodeExecutionResult) => void;
  className?: string;
}

const CodeExecutionPanel: React.FC<CodeExecutionPanelProps> = ({ 
  onResult, 
  className 
}) => {
  const [code, setCode] = useState('');
  const [language, setLanguage] = useState('python');
  const [isExecuting, setIsExecuting] = useState(false);
  const [result, setResult] = useState<CodeExecutionResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const getCodeInterpreter = React.useCallback(() => {
    try {
      log.info('CodeExecutionPanel', 'Initializing E2B Code Interpreter');
      const interpreter = new E2BCodeInterpreter();
      log.info('CodeExecutionPanel', 'E2B Code Interpreter initialized successfully');
      return interpreter;
    } catch (err) {
      log.error('CodeExecutionPanel', 'Failed to initialize code interpreter', err as Error);
      return null;
    }
  }, []);

  const handleExecute = useCallback(async () => {
    if (!code.trim()) {
      log.warn('CodeExecutionPanel', 'Cannot execute code', { hasCode: !!code.trim() });
      setError('Please enter some code to execute');
      return;
    }

    const codeInterpreter = getCodeInterpreter();
    if (!codeInterpreter) {
      log.warn('CodeExecutionPanel', 'Cannot execute code - E2B not available');
      setError('E2B Code Interpreter is not available. Please set VITE_E2B_API_KEY in your environment to enable code execution features.');
      return;
    }

    log.info('CodeExecutionPanel', 'Starting code execution', {
      language,
      codeLength: code.length,
      codePreview: code.substring(0, 100)
    });

    setIsExecuting(true);
    setError(null);
    setResult(null);

    try {
      let executionResult: CodeExecutionResult;

      if (language === 'python') {
        log.debug('CodeExecutionPanel', 'Executing Python code');
        executionResult = await codeInterpreter.executePython(code);
      } else if (language === 'javascript') {
        log.debug('CodeExecutionPanel', 'Executing JavaScript code');
        executionResult = await codeInterpreter.executeJavaScript(code);
      } else {
        log.debug('CodeExecutionPanel', 'Executing generic code', { language });
        executionResult = await codeInterpreter.executeCode({ code, language });
      }

      log.info('CodeExecutionPanel', 'Code execution completed', {
        success: executionResult.success,
        executionTime: executionResult.executionTime,
        outputLength: executionResult.output?.length || 0,
        errorLength: executionResult.error?.length || 0
      });

      setResult(executionResult);
      onResult?.(executionResult);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Execution failed';
      log.error('CodeExecutionPanel', 'Code execution failed', err as Error, {
        language,
        codeLength: code.length
      });
      setError(errorMessage);
    } finally {
      setIsExecuting(false);
    }
  }, [code, language, getCodeInterpreter, onResult]);

  const handleTestConnection = useCallback(async () => {
    const codeInterpreter = getCodeInterpreter();
    if (!codeInterpreter) {
      log.warn('CodeExecutionPanel', 'Cannot test connection - E2B not configured');
      setError('E2B API key not configured. Please set VITE_E2B_API_KEY in your environment to enable code execution features.');
      return;
    }

    log.info('CodeExecutionPanel', 'Testing E2B connection');
    setIsExecuting(true);
    try {
      const isConnected = await codeInterpreter.testConnection();
      if (isConnected) {
        log.info('CodeExecutionPanel', 'E2B connection test successful');
        setError(null);
        setResult({
          success: true,
          output: '✅ E2B connection test successful! Code execution is ready.',
          executionTime: 0,
        });
      } else {
        log.warn('CodeExecutionPanel', 'E2B connection test failed');
        setError('Failed to connect to E2B service');
      }
    } catch (err) {
      log.error('CodeExecutionPanel', 'E2B connection test error', err as Error);
      setError(err instanceof Error ? err.message : 'Connection test failed');
    } finally {
      setIsExecuting(false);
    }
  }, [getCodeInterpreter]);

  const exampleCodes = useMemo(() => ({
    python: `# Data Analysis Example
import pandas as pd
import numpy as np
import matplotlib.pyplot as plt

# Create sample data
data = {
    'x': np.random.randn(100),
    'y': np.random.randn(100),
    'category': np.random.choice(['A', 'B', 'C'], 100)
}
df = pd.DataFrame(data)

# Basic statistics
print("Dataset shape:", df.shape)
print("\\nBasic statistics:")
print(df.describe())

# Create a simple plot
plt.figure(figsize=(8, 6))
plt.scatter(df['x'], df['y'], c=df['category'].astype('category').cat.codes)
plt.title('Sample Data Visualization')
plt.xlabel('X values')
plt.ylabel('Y values')
plt.show()

print("\\nData types:")
print(df.dtypes)`,
    
    javascript: `// JavaScript Example
console.log('Hello from E2B!');

// Array operations
const numbers = [1, 2, 3, 4, 5];
const doubled = numbers.map(n => n * 2);
console.log('Doubled numbers:', doubled);

// Object operations
const data = {
  name: 'E2B Test',
  timestamp: new Date().toISOString(),
  random: Math.random()
};

console.log('Data object:', data);

// Simple calculation
const sum = numbers.reduce((a, b) => a + b, 0);
console.log('Sum of numbers:', sum);`
  }), []);

  const loadExample = useCallback((lang: string) => {
    log.info('CodeExecutionPanel', 'Loading example code', { language: lang });
    const exampleCode = exampleCodes[lang as keyof typeof exampleCodes] || '';
    setCode(exampleCode);
    setLanguage(lang);
    log.debug('CodeExecutionPanel', 'Example code loaded', { 
      language: lang, 
      codeLength: exampleCode.length 
    });
  }, [exampleCodes]);

  return (
    <Card 
      className={className}
      title={
        <Space>
          <CodeOutlined />
          <span>Code Execution Panel</span>
        </Space>
      }
      extra={
        <Button
          type="link"
          size="small"
          onClick={handleTestConnection}
          disabled={isExecuting}
        >
          Test Connection
        </Button>
      }
    >
      <Space direction="vertical" size="middle" style={{ width: '100%' }}>
        {/* Language Selection */}
        <div>
          <Text strong>Language:</Text>
          <Select
            value={language}
            onChange={setLanguage}
            style={{ width: 200, marginLeft: 8 }}
            disabled={isExecuting}
          >
            <Option value="python">Python</Option>
            <Option value="javascript">JavaScript</Option>
          </Select>
          
          <Button
            type="link"
            size="small"
            onClick={() => loadExample(language)}
            disabled={isExecuting}
            style={{ marginLeft: 8 }}
          >
            Load Example
          </Button>
        </div>

        {/* Code Input */}
        <div>
          <Text strong>Code:</Text>
          <TextArea
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="Enter your code here..."
            rows={10}
            style={{ marginTop: 8, fontFamily: 'monospace' }}
            disabled={isExecuting}
          />
        </div>

        {/* Execute Button */}
        <Button
          type="primary"
          icon={<PlayCircleOutlined />}
          onClick={handleExecute}
          loading={isExecuting}
          disabled={!code.trim() || isExecuting}
          size="large"
          block
        >
          Execute Code
        </Button>

        {/* Error Display */}
        {error && (
          <Alert
            message="Execution Error"
            description={error}
            type="error"
            showIcon
            closable
            onClose={() => setError(null)}
          />
        )}

        {/* Result Display */}
        {result && (
          <Card size="small" title="Execution Result">
            <Space direction="vertical" size="small" style={{ width: '100%' }}>
              {/* Status */}
              <div>
                <Text strong>Status: </Text>
                <Text type={result.success ? 'success' : 'danger'}>
                  {result.success ? '✅ Success' : '❌ Failed'}
                </Text>
                {result.executionTime && (
                  <>
                    <Divider type="vertical" />
                    <ClockCircleOutlined />
                    <Text type="secondary" style={{ marginLeft: 4 }}>
                      {result.executionTime}ms
                    </Text>
                  </>
                )}
              </div>

              {/* Output */}
              {result.output && (
                <div>
                  <Text strong>Output:</Text>
                  <pre style={{ 
                    background: '#f5f5f5', 
                    padding: '12px', 
                    borderRadius: '4px',
                    overflow: 'auto',
                    marginTop: '8px',
                    whiteSpace: 'pre-wrap'
                  }}>
                    {result.output}
                  </pre>
                </div>
              )}

              {/* Error Details */}
              {result.error && (
                <div>
                  <Text strong>Error:</Text>
                  <pre style={{ 
                    background: '#fff2f0', 
                    padding: '12px', 
                    borderRadius: '4px',
                    border: '1px solid #ffccc7',
                    color: '#cf1322',
                    overflow: 'auto',
                    marginTop: '8px',
                    whiteSpace: 'pre-wrap'
                  }}>
                    {result.error}
                  </pre>
                </div>
              )}

              {/* Logs */}
              {result.logs && result.logs.length > 0 && (
                <div>
                  <Text strong>Logs:</Text>
                  <pre style={{ 
                    background: '#f0f0f0', 
                    padding: '12px', 
                    borderRadius: '4px',
                    overflow: 'auto',
                    marginTop: '8px',
                    whiteSpace: 'pre-wrap'
                  }}>
                    {result.logs.join('\n')}
                  </pre>
                </div>
              )}
            </Space>
          </Card>
        )}

        {/* Loading State */}
        {isExecuting && (
          <div style={{ textAlign: 'center', padding: '20px' }}>
            <Spin size="large" />
            <Paragraph style={{ marginTop: '16px' }}>
              Executing code in E2B sandbox...
            </Paragraph>
          </div>
        )}
      </Space>
    </Card>
  );
};

export default CodeExecutionPanel;