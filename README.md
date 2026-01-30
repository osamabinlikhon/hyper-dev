# X SDK Integration with OpenAI

A production-ready integration of Ant Design X SDK with OpenAI, featuring real-time streaming responses, markdown support, and comprehensive error handling.

## 🚀 Features

- **Real-time Streaming**: Live message streaming from OpenAI with smooth UI updates
- **Markdown Support**: Full markdown rendering with code highlighting, math formulas, and mermaid charts
- **Abort Functionality**: Cancel requests mid-execution with proper cleanup
- **Error Handling**: Comprehensive error management with user-friendly messages
- **TypeScript Support**: Full type safety with proper interfaces
- **Environment Configuration**: Secure API key management with validation
- **Security Features**: Built-in timeout management and request cancellation
- **X SDK Integration**: Seamless integration with Ant Design X components

## 📦 Installation

1. **Install Dependencies**:
   ```bash
   npm install openai@^4.20.0
   ```

2. **Environment Setup**:
   ```bash
   cp .env.example .env
   ```

3. **Configure Environment Variables**:
   Edit `.env` file with your OpenAI API configuration:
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

## 🏗️ Architecture

```
src/
├── components/
│   └── XSDKChat.tsx          # Main chat interface component
├── services/
│   └── OpenAiRequest.ts      # OpenAI request handler with streaming
├── config/
│   └── environment.ts        # Environment configuration and validation
├── App.tsx                   # Updated main application
├── SECURITY.md              # Security guidelines and best practices
└── .env.example             # Environment variables template
```

## 🔧 Usage

### Basic Usage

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

### Advanced Usage with Custom Configuration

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

## 🔒 Security Considerations

⚠️ **Important**: This implementation uses `dangerouslyAllowBrowser: true` for development purposes. For production:

1. **Use a Backend Proxy**: Create a server-side endpoint that forwards requests to OpenAI
2. **Implement Authentication**: Add proper user authentication and rate limiting
3. **Monitor Usage**: Set up API usage monitoring and cost controls
4. **Environment Separation**: Use different API keys for development and production

See [SECURITY.md](./SECURITY.md) for detailed security guidelines.

## 🛠️ API Reference

### OpenAiRequest Class

#### Constructor Options
```typescript
interface OpenAIRequestOptions extends XRequestOptions<InputType, OutputType> {
  onStreamUpdate?: (content: string, delta: string) => void;
  onStreamComplete?: (fullContent: string) => void;
}
```

#### Methods
- `run(input: Input)`: Execute the request with streaming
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

## 🎯 Component Features

### XSDKChat Component
- **Real-time Streaming**: Live message updates during AI response generation
- **Markdown Rendering**: Support for code blocks, math formulas, and diagrams
- **Error Handling**: User-friendly error messages and recovery
- **Abort Support**: Cancel requests with proper cleanup
- **Responsive Design**: Works on desktop and mobile devices
- **Type Safety**: Full TypeScript support with proper interfaces

### Message Features
- **User Messages**: Right-aligned with user styling
- **Assistant Messages**: Left-aligned with AI styling and markdown support
- **Streaming Indicators**: Visual feedback during AI response generation
- **Timestamp Display**: Message timestamps for conversation tracking
- **Status Indicators**: Pending, streaming, completed, and error states

## 🔧 Customization

### Styling
The component uses Ant Design's theming system. Customize appearance by modifying:

```tsx
<ConfigProvider theme={{ 
  algorithm: theme.defaultAlgorithm,
  token: {
    colorPrimary: '#1890ff',
    borderRadius: 8,
  },
}}>
  <XSDKChat />
</ConfigProvider>
```

### Message Rendering
Enable or disable markdown rendering per message:

```tsx
interface ChatMessage extends XModelMessage {
  isMarkdown?: boolean; // Enable markdown for specific messages
}
```

## 🐛 Troubleshooting

### Common Issues

1. **"VITE_OPENAI_API_KEY is required"**
   - Ensure your `.env` file exists and contains the API key
   - Restart your development server after changing `.env`

2. **"Request timeout" or "Stream timeout"**
   - Increase timeout values in your `.env` file
   - Check your network connection

3. **"Failed to initialize OpenAI provider"**
   - Verify your API key is valid
   - Check the base URL if using a custom endpoint

4. **CORS Errors**
   - For production, use a backend proxy
   - Ensure your API key has proper permissions

### Debug Mode
Enable debug logging by adding to your `.env`:
```bash
VITE_DEBUG=true
```

## 📚 Additional Resources

- [Ant Design X Documentation](https://x.ant.design/)
- [OpenAI API Documentation](https://platform.openai.com/docs)
- [Security Guidelines](./SECURITY.md)
- [Environment Configuration](./.env.example)

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This integration code is provided as-is for educational and development purposes. Ensure compliance with OpenAI's terms of service and your local regulations when deploying to production.

---

**Built with ❤️ using Ant Design X and OpenAI**