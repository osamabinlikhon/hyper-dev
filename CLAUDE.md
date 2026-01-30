# Claude AI Assistant Setup & Usage Guide

## 🤖 Overview
This document provides comprehensive instructions for Claude AI assistants working with the Hyper-Dev project - an AI-driven interface application using Ant Design X with OpenAI/OpenRouter integration and E2B code execution capabilities.

## 🏗️ Project Architecture

### Core Components
- **Frontend**: React + TypeScript + Vite
- **UI Framework**: Ant Design X (Chat components)
- **AI Integration**: OpenAI/OpenRouter API with streaming support
- **Code Execution**: E2B sandboxed code interpreter
- **Logging**: Comprehensive logging service throughout the application

### Key Files Structure
```
src/
├── components/
│   ├── XSDKChat.tsx          # Main chat interface with streaming
│   └── CodeExecutionPanel.tsx # Code execution UI
├── services/
│   ├── Logger.ts             # Comprehensive logging service
│   ├── OpenAiRequest.ts      # OpenAI API integration
│   └── E2BCodeInterpreter.ts  # Code execution service
├── config/
│   └── environment.ts        # Environment configuration
├── App.tsx                    # Main application component
└── main.tsx                   # Application entry point
```

## 🔧 Environment Configuration

### Required Environment Variables
Create a `.env` file based on `.env.example`:

```bash
# OpenRouter (Recommended)
VITE_OPENAI_API_KEY=sk-or-v1-your_openrouter_key
VITE_OPENAI_BASE_URL=https://openrouter.ai/api/v1
VITE_OPENAI_MODEL=upstage/solar-pro-3:free

# Local Ollama Alternative
VITE_OPENAI_BASE_URL=http://localhost:11434
VITE_OPENAI_MODEL=llama2
VITE_OPENAI_API_KEY=ollama

# E2B Code Execution (Optional but recommended)
VITE_E2B_API_KEY=your_e2b_api_key
```

### Model Configuration
- **OpenRouter**: Access to multiple models including free tier
- **OpenAI**: Direct OpenAI API integration
- **Ollama**: Local model hosting
- **Anthropic**: Via compatibility layers

## 🚀 Development Workflow

### Starting Development
```bash
npm run dev          # Start development server
npm run type-check   # TypeScript checking
npm run lint         # ESLint checking
npm run build        # Production build
```

### Code Standards
- **TypeScript**: Strict mode enabled
- **ESLint**: React and TypeScript rules
- **Component Structure**: Functional components with hooks
- **Error Handling**: Comprehensive try-catch with logging

## 🔍 Logging System

### Logger Usage
The application uses a comprehensive logging system (`src/services/Logger.ts`):

```typescript
import { log } from '../services/Logger';

// Basic logging
log.info('ComponentName', 'Action description', { data: 'value' });
log.error('ComponentName', 'Error description', error, { context: 'data' });

// Specialized logging
log.chat.message('user', 'Message content', { messageId: 'id' });
log.api.request('POST', '/endpoint', requestData);
log.code.execution('python', code, result);
```

### Log Levels
- **DEBUG**: Detailed development information
- **INFO**: General application flow
- **WARN**: Warning conditions
- **ERROR**: Error conditions with stack traces

## 💬 Chat Integration

### XSDKChat Component Features
- **Streaming Responses**: Real-time message streaming
- **Markdown Support**: Rich text formatting
- **Abort Functionality**: Cancel ongoing requests
- **Error Handling**: Graceful error display
- **Configuration Validation**: Environment setup checking

### Chat Flow
1. User sends message
2. Message logged and displayed
3. API request initiated with streaming
4. Response streamed in real-time
5. Final message marked as completed

## 🔧 Code Execution

### E2B Integration
- **Languages**: Python (with data science libs), JavaScript
- **Sandboxed**: Secure execution environment
- **Real-time**: Execution results with timing
- **Error Handling**: Detailed error reporting

### Usage Pattern
```typescript
const interpreter = new E2BCodeInterpreter();
const result = await interpreter.executePython(code);
// result: { success, output, error, executionTime, logs }
```

## 🐛 Debugging Guidelines

### Common Issues
1. **Environment Variables**: Check `.env` file and variable names
2. **API Keys**: Verify keys and permissions
3. **Network**: Check API endpoint accessibility
4. **CORS**: Browser console for cross-origin issues

### Debugging Tools
- **Browser Console**: Real-time logs and errors
- **Network Tab**: API request monitoring
- **React DevTools**: Component state inspection
- **Logger Export**: `logger.exportLogs()` for analysis

### Error Patterns
```typescript
// Correct error logging
try {
  await riskyOperation();
} catch (error) {
  log.error('Component', 'Operation failed', 
    error instanceof Error ? error : new Error(String(error)),
    { context: 'additional data' }
  );
}
```

## 🔄 Common Tasks

### Adding New Features
1. Create/update TypeScript interfaces
2. Implement comprehensive logging
3. Add error handling with try-catch
4. Update environment configuration if needed
5. Test with type checking and linting

### Modifying API Integration
1. Update `OpenAiRequest.ts` for request handling
2. Modify `environment.ts` for new configuration
3. Add logging for new endpoints/parameters
4. Test with different models/providers

### Code Execution Updates
1. Extend `E2BCodeInterpreter.ts` for new languages
2. Update `CodeExecutionPanel.tsx` for UI changes
3. Add execution logging
4. Test with various code examples

## 📝 Best Practices

### Code Quality
- Always use TypeScript interfaces for data structures
- Implement comprehensive error handling
- Add logging at key decision points
- Follow React hooks best practices
- Use environment variables for configuration

### Performance
- Use React.memo for expensive components
- Implement proper cleanup in useEffect
- Optimize re-renders with useCallback/useMemo
- Monitor bundle size and imports

### Security
- Never expose API keys in client-side code
- Use environment variables for sensitive data
- Validate user inputs
- Implement proper error boundaries

## 🆘 Getting Help

### Project Resources
- **SECURITY.md**: Security guidelines and setup
- **README.md**: Project overview and quick start
- **package.json**: Dependencies and scripts
- **tsconfig.json**: TypeScript configuration

### Common Commands
```bash
# Check types
npm run type-check

# Lint code
npm run lint

# Start development
npm run dev

# Build for production
npm run build
```

### Debugging Commands
```javascript
// Export logs for debugging
logger.exportLogs()

// Check configuration
validateConfig()

// Test E2B connection
interpreter.testConnection()
```

## 🎯 Current Status

### Active Integrations
- ✅ OpenRouter API with streaming
- ✅ E2B Code Execution (Python/JavaScript)
- ✅ Comprehensive logging system
- ✅ React + TypeScript foundation
- ✅ Ant Design X components

### Development Server
- **URL**: http://localhost:3001 (or next available port)
- **Hot Reload**: Enabled for development
- **Type Checking**: Available via npm script

### Model Support
- **OpenRouter**: Multiple models including free tier
- **Local Ollama**: Self-hosted models
- **OpenAI**: Direct API integration
- **Anthropic**: Via compatibility layers

---

## 🤖 Auto-Approve Mode Usage

### ⚡ Enabling Auto-Approve
For faster development on this project, you can enable Claude Code's auto-approve mode:

**Activation Methods:**
- **Keyboard Shortcut**: Press `Shift+Tab` to cycle through permission modes
- **Mode Selector**: Click mode selector at bottom of prompt box to choose "Code" mode
- **Configuration**: Add trusted commands to `settings.json`

**Available Modes:**
- **Ask** (default): Prompts for approval on every action
- **Code**: Auto-accepts file edits and filesystem commands
- **Plan**: Creates detailed plan before execution

### ⚠️ Safety Considerations
Auto-approve mode is **recommended for this project** but requires monitoring:

**Risks:**
- Immediate file modifications without confirmation
- Automatic execution of bash commands
- Potential destructive actions if not monitored

**Safe Usage Practices:**
1. **Monitor console output** for all executed actions
2. **Check git status** frequently to review changes
3. **Review file changes** before committing
4. **Use with caution** when working with critical files

**Recommended for this project:**
- ✅ File edits in `src/` directory
- ✅ Development commands (`npm run dev`, `npm run type-check`)
- ✅ Testing commands (`npm run lint`)
- ⚠️ Use caution with destructive commands (`rm`, `mv` on critical files)

### 🛠️ Trusted Commands for settings.json
Consider adding these commands to your trusted list:

```json
{
  "trustedCommands": [
    "npm run dev",
    "npm run type-check", 
    "npm run lint",
    "npm run build",
    "git status",
    "git diff",
    "git add",
    "git log --oneline -10"
  ]
}
```

## 📞 Claude Assistant Instructions

When working on this project:

1. **Always check the logger** - Use the comprehensive logging system for debugging
2. **Validate environment** - Check environment variables before making changes
3. **Follow TypeScript patterns** - Use proper typing for all new code
4. **Test integrations** - Verify API connections and code execution
5. **Update documentation** - Keep this file current with changes
6. **Use error boundaries** - Implement proper error handling throughout
7. **Monitor performance** - Watch for bundle size and runtime performance
8. **Auto-approve awareness** - Monitor actions when in auto-approve mode
9. **Git hygiene** - Review changes before committing

### 🚀 Development Workflow with Auto-Approve
1. Enable auto-approve for faster iteration
2. Monitor console output for executed actions
3. Run type checking and linting frequently
4. Use git status to track changes
5. Review all changes before final commit

The application is designed for extensibility - add new AI providers, code execution environments, or UI components following the established patterns.