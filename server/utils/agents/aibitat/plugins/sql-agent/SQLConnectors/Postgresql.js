const pgSql = require("pg");
const { uniqueColumnNames } = require("./utils");

/**
 * Type OIDs that are parsed as another type.
 * date and timestamp columns (and their arrays) have no time zone, so they are
 * returned as the text the database sent.
 * @type {Record<number, number>}
 */
const PARSE_AS = {
  1082: 25, // date -> text
  1114: 25, // timestamp -> text
  1182: 1009, // date[] -> text[]
  1115: 1009, // timestamp[] -> text[]
};
const types = {
  getTypeParser: (oid, format) =>
    pgSql.types.getTypeParser(PARSE_AS[oid] ?? oid, format),
};

class PostgresSQLConnector {
  #connected = false;
  constructor(
    config = {
      connectionString: null,
      schema: null,
    }
  ) {
    this.className = "PostgresSQLConnector";
    this.connectionString = config.connectionString;
    this.schema = config.schema || "public";
    this._client = new pgSql.Client({
      connectionString: this.connectionString,
      types,
    });
  }

  async connect() {
    await this._client.connect();
    this.#connected = true;
    return this._client;
  }

  /**
   *
   * @param {string} queryString the SQL query to be run
   * @param {Array} params optional parameters for prepared statement
   * @returns {Promise<import(".").QueryResult>}
   */
  async runQuery(queryString = "", params = []) {
    const result = { rows: [], count: 0, error: null };
    try {
      if (!this.#connected) await this.connect();
      // Read rows as arrays, since an object can only hold one of the columns
      // that share a name, eg: SELECT SUM(amount), SUM(refunded).
      const query = await this._client.query({
        text: queryString,
        values: params,
        rowMode: "array",
      });
      const columns = uniqueColumnNames(query.fields?.map(({ name }) => name));
      result.rows = query.rows?.map((row) =>
        Object.fromEntries(columns.map((column, i) => [column, row[i]]))
      );
      result.count = query.rowCount;
    } catch (err) {
      console.log(this.className, err);
      result.error = err.message;
    } finally {
      // Check client is connected before closing since we use this for validation
      if (this._client) {
        await this._client.end();
        this.#connected = false;
      }
    }
    return result;
  }

  async validateConnection() {
    try {
      const result = await this.runQuery("SELECT 1");
      return { success: !result.error, error: result.error };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  getTablesSql() {
    return {
      query: `SELECT * FROM pg_catalog.pg_tables WHERE schemaname = $1`,
      params: [this.schema],
    };
  }

  getTableSchemaSql(table_name) {
    return {
      query: `SELECT column_name, data_type, character_maximum_length, column_default, is_nullable FROM INFORMATION_SCHEMA.COLUMNS WHERE table_name = $1 AND table_schema = $2`,
      params: [table_name, this.schema],
    };
  }
}

module.exports.PostgresSQLConnector = PostgresSQLConnector;
