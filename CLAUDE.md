# CLAUDE.md

## Project Overview

MCP (Model Context Protocol) server that provides unified database connectivity. Supports PostgreSQL, MySQL, SQLite, MongoDB, Redis, and SQL Server through a common interface, allowing LLMs to query and interact with databases.

## Commands

```bash
# Install dependencies
npm install

# Build the project
npm run build

# Run in development (watch mode)
npm run dev

# Start the server
npm start

# Run tests
npm test

# Type checking
npm run typecheck

# Lint
npm run lint
```

## Architecture

```
src/
├── index.ts              # MCP server entry point, tool registration
├── connectors/           # Database-specific connection logic
│   ├── base.ts           # Base connector interface
│   ├── postgresql.ts     # PostgreSQL connector
│   ├── mysql.ts          # MySQL connector
│   ├── sqlite.ts         # SQLite connector
│   ├── mongodb.ts        # MongoDB connector
│   ├── redis.ts          # Redis connector
│   └── mssql.ts          # SQL Server connector
└── tools/                # MCP tool implementations
    ├── connect.ts        # Connection management tools
    ├── query.ts          # Query execution tools
    └── schema.ts         # Schema inspection tools
```

### Key Patterns

- **Connector Pattern**: Each database type implements a common `DatabaseConnector` interface
- **Connection Pooling**: Connections are pooled and reused across requests
- **Parameterized Queries**: All queries use parameterized inputs to prevent SQL injection
- **STDIO Transport**: Server communicates via stdin/stdout (JSON-RPC)

### Important Notes

- **Never write to stdout** except through the MCP SDK - it corrupts JSON-RPC messages
- Use `console.error()` or proper logging for debug output
- All database credentials are passed per-request, never stored

## Conventions

- Use TypeScript strict mode
- Async/await for all database operations
- Zod schemas for input validation
- Error responses include database-specific error codes when available
- Tool names follow pattern: `db_<action>` (e.g., `db_query`, `db_connect`)

## Commit Rules

**IMPORTANT:** Before completing any task, you MUST run `/commit` to commit your changes.

- Only commit files YOU modified in this session - never commit unrelated changes
- Use atomic commits with descriptive messages
- If there are no changes to commit, skip this step
- Do not push unless explicitly asked

## Testing

Tests use Vitest. Database tests require local instances or use mocks.

```bash
# Run all tests
npm test

# Run specific test file
npm test -- connectors/postgresql.test.ts
```
