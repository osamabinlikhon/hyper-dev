# X SDK Integration with OpenAI - Security & Usage Guide

## ⚠️ Security Warnings

### Browser Usage
**CRITICAL**: The `dangerouslyAllowBrowser: true` setting exposes your API key to users. This should **ONLY** be used for:

- Development and testing purposes
- Public demo applications where API costs are acceptable
- Applications with very low security requirements

**For production applications**, consider these alternatives:

1. **Backend Proxy**: Create a server-side endpoint that forwards requests to OpenAI
2. **API Gateway**: Use services like Vercel Edge Functions, Cloudflare Workers, or AWS Lambda
3. **Token-based Authentication**: Implement your own authentication system

### Environment Variables
- Never commit `.env` files to version control
- Use different API keys for development and production
- Regularly rotate your API keys
- Monitor your API usage and costs

## Setup Instructions

### 1. Install Dependencies
```bash
npm install openai@^4.20.0
```

### 2. Environment Configuration
Copy `.env.example` to `.env` and configure:

```bash
# Required: Your OpenAI API key
VITE_OPENAI_API_KEY=sk-your-actual-api-key-here

# Optional: Custom base URL (for compatible APIs like DashScope)
VITE_OPENAI_BASE_URL=https://dashscope.aliyuncs.com/compatible-mode/v1

# Optional: Model selection
VITE_OPENAI_MODEL=qwen-plus

# Optional: Timeouts (in milliseconds)
VITE_REQUEST_TIMEOUT=30000
VITE_STREAM_TIMEOUT=60000
```

### 3. Usage Examples

#### Basic Usage
```tsx
import XSDKChat from './components/XSDKChat';

function App() {
  return (
    <div style={{ padding: '20px' }}>
      <h1>AI Chat Interface</h1>
      <XSDKChat />
    </div>
  );
}
```

#### Custom Configuration
```tsx
import { OpenAiRequest } from './services/OpenAiRequest';
import { OpenAIChatProvider } from '@ant-design/x-sdk';

// Create custom request handler
const customRequest = new OpenAiRequest({
  onStreamUpdate: (content, delta) => {
    console.log('Streaming:', { content, delta });
  },
  onStreamComplete: (fullContent) => {
    console.log('Complete:', fullContent);
  },
});

const customProvider = new OpenAIChatProvider({
  request: customRequest,
});
```

## API Reference

### OpenAiRequest Class

#### Constructor Options
```typescript
interface OpenAIRequestOptions extends XRequestOptions<InputType, OutputType> {
  onStreamUpdate?: (content: string, delta: string) => void;
  onStreamComplete?: (fullContent: string) => void;
}
```

#### Methods
- `run(input: Input)`: Execute the request
- `abort()`: Cancel the current request
- `isRequesting`: Check if request is in progress
- `isTimeout`: Check if request timed out
- `isStreamTimeout`: Check if stream timed out

### Environment Configuration

#### Required Variables
- `VITE_OPENAI_API_KEY`: Your OpenAI API key

#### Optional Variables
- `VITE_OPENAI_BASE_URL`: API base URL (defaults to OpenAI)
- `VITE_OPENAI_MODEL`: Model name (defaults to gpt-3.5-turbo)
- `VITE_REQUEST_TIMEOUT`: Request timeout in ms (default: 30000)
- `VITE_STREAM_TIMEOUT`: Stream timeout in ms (default: 60000)

## Features

### ✅ Implemented Features
- **Streaming Responses**: Real-time message streaming from OpenAI
- **Abort Functionality**: Cancel requests mid-execution
- **Error Handling**: Comprehensive error management and user feedback
- **Timeout Management**: Configurable request and stream timeouts
- **Environment Configuration**: Type-safe environment variable handling
- **TypeScript Support**: Full type safety with proper interfaces
- **X SDK Integration**: Seamless integration with Ant Design X components

### 🔧 Customization Options
- Custom stream update handlers
- Configurable timeouts
- Multiple model support
- Custom error handling
- Environment-based configuration

## Troubleshooting

### Common Issues

#### 1. "VITE_OPENAI_API_KEY is required"
- Ensure your `.env` file exists and contains the API key
- Restart your development server after changing `.env`

#### 2. "Request timeout" or "Stream timeout"
- Increase timeout values in your `.env` file
- Check your network connection

#### 3. "Failed to initialize OpenAI provider"
- Verify your API key is valid
- Check the base URL if using a custom endpoint

#### 4. CORS Errors
- For production, use a backend proxy
- Ensure your API key has proper permissions

### Debug Mode
Enable debug logging by adding to your `.env`:
```bash
VITE_DEBUG=true
```

## Production Deployment

### Security Checklist
- [ ] Use backend proxy instead of browser API calls
- [ ] Implement proper authentication
- [ ] Set up rate limiting
- [ ] Monitor API usage and costs
- [ ] Use environment-specific API keys
- [ ] Implement proper error logging
- [ ] Set up monitoring and alerting

### Recommended Architecture
```
Frontend (Browser)
    ↓ HTTPS
Backend API (Node.js/Serverless)
    ↓ Internal
OpenAI API
```

## Support

For issues related to:
- **X SDK**: Check [Ant Design X documentation](https://x.ant.design/)
- **OpenAI**: Check [OpenAI API documentation](https://platform.openai.com/docs)
- **This Integration**: Review the code comments and examples above

## License

This integration code is provided as-is for educational and development purposes. Ensure compliance with OpenAI's terms of service and your local regulations when deploying to production.