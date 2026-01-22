# MCP Database Server

A Model Context Protocol (MCP) server that provides unified access to multiple database types. Connect your LLM to PostgreSQL, MySQL, SQLite, MongoDB, Redis, and SQL Server through a single interface.

## Features

- **Multi-database support**: PostgreSQL, MySQL, SQLite, MongoDB, Redis, SQL Server
- **Unified interface**: Same tools work across all database types
- **Secure**: Parameterized queries prevent SQL injection
- **Schema inspection**: List tables, describe schemas, explore database structure
- **Connection management**: Automatic connection pooling and cleanup

## Installation

```bash
npm install
npm run build
```

## Usage with Claude Desktop

Add to your Claude Desktop configuration (`claude_desktop_config.json`):

```json
{
  "mcpServers": {
    "database": {
      "command": "node",
      "args": ["/path/to/mcp-database-server/dist/index.js"]
    }
  }
}
```

## Available Tools

| Tool | Description |
|------|-------------|
| `db_connect` | Connect to a database |
| `db_disconnect` | Close a database connection |
| `db_query` | Execute a query and return results |
| `db_execute` | Execute a statement (INSERT, UPDATE, DELETE) |
| `db_list_tables` | List all tables in the database |
| `db_describe_table` | Get schema information for a table |

## Supported Databases

| Database | Connection String Format |
|----------|-------------------------|
| PostgreSQL | `postgresql://user:pass@host:5432/dbname` |
| MySQL | `mysql://user:pass@host:3306/dbname` |
| SQLite | `sqlite:///path/to/database.db` |
| MongoDB | `mongodb://user:pass@host:27017/dbname` |
| Redis | `redis://user:pass@host:6379` |
| SQL Server | `mssql://user:pass@host:1433/dbname` |

## Development

```bash
# Install dependencies
npm install

# Build
npm run build

# Run in watch mode
npm run dev

# Run tests
npm test
```

## License

MIT
