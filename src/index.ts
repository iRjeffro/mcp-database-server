#!/usr/bin/env node

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import type { ConnectionConfig, DatabaseConnector } from "./connectors/base.js";

// Connection registry - stores active connections by ID
const connections = new Map<string, DatabaseConnector>();

// Create the MCP server
const server = new McpServer({
  name: "mcp-database-server",
  version: "0.1.0",
});

// Schema for connection configuration
const ConnectionConfigSchema = z.object({
  type: z.enum(["postgresql", "mysql", "sqlite", "mongodb", "redis", "mssql"]),
  connectionString: z.string().optional(),
  host: z.string().optional(),
  port: z.number().optional(),
  database: z.string().optional(),
  user: z.string().optional(),
  password: z.string().optional(),
});

// Tool: Connect to a database
server.tool(
  "db_connect",
  "Connect to a database. Returns a connection ID for subsequent operations.",
  {
    connectionId: z.string().describe("Unique identifier for this connection"),
    config: ConnectionConfigSchema.describe("Database connection configuration"),
  },
  async ({ connectionId, config }) => {
    if (connections.has(connectionId)) {
      return {
        content: [
          {
            type: "text",
            text: `Connection "${connectionId}" already exists. Disconnect first or use a different ID.`,
          },
        ],
        isError: true,
      };
    }

    try {
      const connector = await createConnector(config.type);
      await connector.connect(config as ConnectionConfig);
      connections.set(connectionId, connector);

      return {
        content: [
          {
            type: "text",
            text: `Successfully connected to ${config.type} database as "${connectionId}"`,
          },
        ],
      };
    } catch (error) {
      return {
        content: [
          {
            type: "text",
            text: `Failed to connect: ${error instanceof Error ? error.message : String(error)}`,
          },
        ],
        isError: true,
      };
    }
  }
);

// Tool: Disconnect from a database
server.tool(
  "db_disconnect",
  "Disconnect from a database",
  {
    connectionId: z.string().describe("The connection ID to disconnect"),
  },
  async ({ connectionId }) => {
    const connector = connections.get(connectionId);
    if (!connector) {
      return {
        content: [
          { type: "text", text: `No connection found with ID "${connectionId}"` },
        ],
        isError: true,
      };
    }

    try {
      await connector.disconnect();
      connections.delete(connectionId);
      return {
        content: [
          { type: "text", text: `Disconnected from "${connectionId}"` },
        ],
      };
    } catch (error) {
      return {
        content: [
          {
            type: "text",
            text: `Failed to disconnect: ${error instanceof Error ? error.message : String(error)}`,
          },
        ],
        isError: true,
      };
    }
  }
);

// Tool: Execute a query
server.tool(
  "db_query",
  "Execute a SELECT query and return results",
  {
    connectionId: z.string().describe("The connection ID to use"),
    sql: z.string().describe("The SQL query to execute"),
    params: z.array(z.unknown()).optional().describe("Query parameters for prepared statements"),
  },
  async ({ connectionId, sql, params }) => {
    const connector = connections.get(connectionId);
    if (!connector) {
      return {
        content: [
          { type: "text", text: `No connection found with ID "${connectionId}"` },
        ],
        isError: true,
      };
    }

    try {
      const result = await connector.query(sql, params);
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(
              {
                rowCount: result.rowCount,
                rows: result.rows,
                fields: result.fields,
              },
              null,
              2
            ),
          },
        ],
      };
    } catch (error) {
      return {
        content: [
          {
            type: "text",
            text: `Query failed: ${error instanceof Error ? error.message : String(error)}`,
          },
        ],
        isError: true,
      };
    }
  }
);

// Tool: Execute a statement (INSERT, UPDATE, DELETE)
server.tool(
  "db_execute",
  "Execute an INSERT, UPDATE, or DELETE statement",
  {
    connectionId: z.string().describe("The connection ID to use"),
    sql: z.string().describe("The SQL statement to execute"),
    params: z.array(z.unknown()).optional().describe("Statement parameters"),
  },
  async ({ connectionId, sql, params }) => {
    const connector = connections.get(connectionId);
    if (!connector) {
      return {
        content: [
          { type: "text", text: `No connection found with ID "${connectionId}"` },
        ],
        isError: true,
      };
    }

    try {
      const result = await connector.execute(sql, params);
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(
              {
                affectedRows: result.affectedRows,
                insertId: result.insertId,
              },
              null,
              2
            ),
          },
        ],
      };
    } catch (error) {
      return {
        content: [
          {
            type: "text",
            text: `Execute failed: ${error instanceof Error ? error.message : String(error)}`,
          },
        ],
        isError: true,
      };
    }
  }
);

// Tool: List tables
server.tool(
  "db_list_tables",
  "List all tables in the connected database",
  {
    connectionId: z.string().describe("The connection ID to use"),
  },
  async ({ connectionId }) => {
    const connector = connections.get(connectionId);
    if (!connector) {
      return {
        content: [
          { type: "text", text: `No connection found with ID "${connectionId}"` },
        ],
        isError: true,
      };
    }

    try {
      const tables = await connector.listTables();
      return {
        content: [
          { type: "text", text: JSON.stringify(tables, null, 2) },
        ],
      };
    } catch (error) {
      return {
        content: [
          {
            type: "text",
            text: `Failed to list tables: ${error instanceof Error ? error.message : String(error)}`,
          },
        ],
        isError: true,
      };
    }
  }
);

// Tool: Describe table
server.tool(
  "db_describe_table",
  "Get schema information for a specific table",
  {
    connectionId: z.string().describe("The connection ID to use"),
    tableName: z.string().describe("The name of the table to describe"),
  },
  async ({ connectionId, tableName }) => {
    const connector = connections.get(connectionId);
    if (!connector) {
      return {
        content: [
          { type: "text", text: `No connection found with ID "${connectionId}"` },
        ],
        isError: true,
      };
    }

    try {
      const columns = await connector.describeTable(tableName);
      return {
        content: [
          { type: "text", text: JSON.stringify(columns, null, 2) },
        ],
      };
    } catch (error) {
      return {
        content: [
          {
            type: "text",
            text: `Failed to describe table: ${error instanceof Error ? error.message : String(error)}`,
          },
        ],
        isError: true,
      };
    }
  }
);

// Factory function to create database connectors
async function createConnector(
  type: ConnectionConfig["type"]
): Promise<DatabaseConnector> {
  switch (type) {
    case "postgresql":
      // TODO: Implement PostgreSQL connector
      throw new Error("PostgreSQL connector not yet implemented");
    case "mysql":
      // TODO: Implement MySQL connector
      throw new Error("MySQL connector not yet implemented");
    case "sqlite":
      // TODO: Implement SQLite connector
      throw new Error("SQLite connector not yet implemented");
    case "mongodb":
      // TODO: Implement MongoDB connector
      throw new Error("MongoDB connector not yet implemented");
    case "redis":
      // TODO: Implement Redis connector
      throw new Error("Redis connector not yet implemented");
    case "mssql":
      // TODO: Implement SQL Server connector
      throw new Error("SQL Server connector not yet implemented");
    default:
      throw new Error(`Unknown database type: ${type}`);
  }
}

// Start the server
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);

  // Log to stderr (not stdout!) to avoid corrupting JSON-RPC
  console.error("MCP Database Server started");
}

main().catch((error) => {
  console.error("Fatal error:", error);
  process.exit(1);
});
