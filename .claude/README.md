# Claude Code Auto-Approve Configuration

## ✅ Configuration Complete

This directory contains the Claude Code auto-approve configuration for the Hyper-Dev project.

### What This Does

- **Enables Auto-Approve Mode**: All file edits and safe commands execute automatically without prompting
- **Protects Sensitive Files**: Blocks access to `.env`, credentials, and other sensitive files
- **Allows Development Workflow**: Permits npm, git, TypeScript, and Vite commands
- **Blocks Dangerous Operations**: Prevents curl, wget, sudo, and system administration commands

### Quick Reference

#### Allowed Operations
- ✅ File read/write/edit in project directory
- ✅ All npm commands (`npm run dev`, `npm run build`, etc.)
- ✅ Git operations (status, add, commit, diff, log)
- ✅ TypeScript compilation and linting
- ✅ Vite development server

#### Blocked Operations
- ❌ Access to `.env` files
- ❌ Access to credentials (`~/.ssh`, `~/.aws`, etc.)
- ❌ Network requests (`curl`, `wget`)
- ❌ System administration (`sudo`, `chmod`, etc.)

### Mode Switching

**Shift+Tab** - Cycle between permission modes:
- **Accept Edits** (current) - Auto-approve enabled
- **Ask** - Default with prompts
- **Plan** - Read-only research mode

### Configuration File

See `settings.json` for the complete permission configuration.

---
*Generated automatically for the Hyper-Dev project*