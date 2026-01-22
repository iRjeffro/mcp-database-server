/**
 * Base interface for all database connectors.
 * Each database type implements this interface to provide a unified API.
 */

export interface QueryResult {
  rows: Record<string, unknown>[];
  rowCount: number;
  fields?: { name: string; type: string }[];
}

export interface ExecuteResult {
  affectedRows: number;
  insertId?: string | number;
}

export interface TableInfo {
  name: string;
  schema?: string;
  type: "table" | "view";
}

export interface ColumnInfo {
  name: string;
  type: string;
  nullable: boolean;
  defaultValue?: string;
  primaryKey: boolean;
}

export interface ConnectionConfig {
  type: "postgresql" | "mysql" | "sqlite" | "mongodb" | "redis" | "mssql";
  connectionString?: string;
  host?: string;
  port?: number;
  database?: string;
  user?: string;
  password?: string;
}

export interface DatabaseConnector {
  /**
   * Connect to the database
   */
  connect(config: ConnectionConfig): Promise<void>;

  /**
   * Disconnect from the database
   */
  disconnect(): Promise<void>;

  /**
   * Check if connected
   */
  isConnected(): boolean;

  /**
   * Execute a query that returns rows
   */
  query(sql: string, params?: unknown[]): Promise<QueryResult>;

  /**
   * Execute a statement that modifies data
   */
  execute(sql: string, params?: unknown[]): Promise<ExecuteResult>;

  /**
   * List all tables in the database
   */
  listTables(): Promise<TableInfo[]>;

  /**
   * Get column information for a table
   */
  describeTable(tableName: string): Promise<ColumnInfo[]>;
}

/**
 * Base class with common functionality for database connectors
 */
export abstract class BaseDatabaseConnector implements DatabaseConnector {
  protected connected = false;

  abstract connect(config: ConnectionConfig): Promise<void>;
  abstract disconnect(): Promise<void>;
  abstract query(sql: string, params?: unknown[]): Promise<QueryResult>;
  abstract execute(sql: string, params?: unknown[]): Promise<ExecuteResult>;
  abstract listTables(): Promise<TableInfo[]>;
  abstract describeTable(tableName: string): Promise<ColumnInfo[]>;

  isConnected(): boolean {
    return this.connected;
  }

  protected ensureConnected(): void {
    if (!this.connected) {
      throw new Error("Not connected to database");
    }
  }
}
