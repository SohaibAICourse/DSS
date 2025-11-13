import pyodbc
import os
from dotenv import load_dotenv
from pathlib import Path
from typing import List

# Load environment variables from backend/.env and project root .env (if present)
# This makes configuration robust regardless of where the server is started from.
def _load_env():
    backend_env = Path(__file__).with_name('.env')
    root_env = Path(__file__).resolve().parent.parent / '.env'
    for p in (backend_env, root_env):
        try:
            if p.exists():
                load_dotenv(dotenv_path=str(p), override=False)
        except Exception:
            pass
    # Fallback to default .env resolution without overriding existing values
    load_dotenv(override=False)


_load_env()


class Database:
    def __init__(self):
        # Server can be provided as DB_SERVER or composed from DB_HOST/DB_PORT or DB_HOST/DB_INSTANCE
        self.server = os.getenv('DB_SERVER')
        if not self.server:
            host = os.getenv('DB_HOST')
            port = os.getenv('DB_PORT')
            instance = os.getenv('DB_INSTANCE')
            if host and instance:
                self.server = f"{host}\\{instance}"
            elif host and port:
                self.server = f"{host},{port}"

        self.database = os.getenv('DB_NAME')
        self.username = os.getenv('DB_USER')
        self.password = os.getenv('DB_PASSWORD')
        self.trusted = str(os.getenv('DB_TRUSTED_CONNECTION', '0')).lower() in ('1', 'true', 'yes')
        self.driver = os.getenv('DB_DRIVER') or self._detect_driver()
        self.trust_cert = str(os.getenv('DB_TRUST_CERT', '1')).lower() in ('1', 'true', 'yes')
        self.timeout = int(os.getenv('DB_CONNECT_TIMEOUT', '5'))
        self.connection = None

    def _available_drivers(self) -> List[str]:
        try:
            return [d for d in pyodbc.drivers() if 'SQL Server' in d]
        except Exception:
            return []

    def _detect_driver(self) -> str:
        drivers = self._available_drivers()
        for pref in ('ODBC Driver 18 for SQL Server', 'ODBC Driver 17 for SQL Server', 'ODBC Driver 13 for SQL Server', 'SQL Server'):
            if pref in drivers:
                return pref
        return drivers[-1] if drivers else 'ODBC Driver 17 for SQL Server'

    def get_connection_string(self, driver: str = None):
        d = driver or self.driver
        server = self.server or ''
        dbname = self.database or ''
        parts = [
            f"DRIVER={{{d}}}",
            f"SERVER={server}",
            f"DATABASE={dbname}",
        ]
        if self.trusted:
            parts.append("Trusted_Connection=yes")
        else:
            parts.append(f"UID={self.username or ''}")
            parts.append(f"PWD={self.password or ''}")
        # For ODBC Driver 18, Encrypt=yes is default; include TrustServerCertificate for local/dev
        if 'ODBC Driver 18' in d:
            parts.append('Encrypt=yes')
            if self.trust_cert:
                parts.append('TrustServerCertificate=yes')
        # Add a reasonable connection timeout
        parts.append(f"Connection Timeout={self.timeout}")
        return '; '.join(parts)

    def _connection_attempt(self, driver: str):
        conn_str = self.get_connection_string(driver)
        try:
            return pyodbc.connect(conn_str, timeout=self.timeout)
        except pyodbc.Error as e:
            print(f"Database connection attempt failed with driver '{driver}': {e}")
            raise

    def connect(self):
        """Establish database connection with driver fallback and helpful errors"""
        try:
            if self.connection is not None and not getattr(self.connection, 'closed', True):
                return self.connection
        except Exception:
            pass

        if not self.server or not self.database:
            raise RuntimeError(
                'Database configuration missing. Set DB_SERVER and DB_NAME in backend/.env (or project root .env).'
            )

        candidates = []
        if self.driver:
            candidates.append(self.driver)
        for alt in ('ODBC Driver 13 for SQL Server', 'ODBC Driver 17 for SQL Server', 'ODBC Driver 18 for SQL Server', 'SQL Server'):
            if alt not in candidates and alt in self._available_drivers():
                candidates.append(alt)

        last_error = None
        for drv in candidates:
            try:
                self.connection = self._connection_attempt(drv)
                self.driver = drv
                return self.connection
            except pyodbc.Error as e:
                last_error = e
                continue

        msg = (
            f"Unable to connect to SQL Server. Server='{self.server}', Database='{self.database}', "
            f"User='{self.username}', Drivers tried={candidates}. Last error: {last_error}"
        )
        # Provide actionable hint if the ODBC driver is not found (IM002)
        try:
            if last_error and ('IM002' in str(last_error)):
                arch_hint = "(Ensure driver architecture matches Python: x64 Python requires x64 ODBC driver)"
                msg += (
                    "\nHint: ODBC driver not found. Install 'Microsoft ODBC Driver 17 for SQL Server' or '18' and restart. "
                    + arch_hint
                )
        except Exception:
            pass
        raise RuntimeError(msg)

    def disconnect(self):
        """Close database connection"""
        if self.connection and not getattr(self.connection, 'closed', True):
            self.connection.close()
            self.connection = None

    def execute_query(self, query, params=None):
        """Execute a SELECT query and return results"""
        try:
            conn = self.connect()
            cursor = conn.cursor()

            if params:
                cursor.execute(query, params)
            else:
                cursor.execute(query)

            columns = [column[0] for column in cursor.description]
            results = []

            for row in cursor.fetchall():
                results.append(dict(zip(columns, row)))

            cursor.close()
            return results
        except pyodbc.Error as e:
            print(f"Query execution error: {e}")
            raise

    def execute_non_query(self, query, params=None):
        """Execute INSERT, UPDATE, DELETE queries"""
        try:
            conn = self.connect()
            cursor = conn.cursor()

            if params:
                cursor.execute(query, params)
            else:
                cursor.execute(query)

            conn.commit()
            affected_rows = cursor.rowcount
            cursor.close()

            return affected_rows
        except pyodbc.Error as e:
            print(f"Non-query execution error: {e}")
            try:
                conn.rollback()
            except Exception:
                pass
            raise

    def execute_scalar(self, query, params=None):
        """Execute a query and return a single value"""
        try:
            conn = self.connect()
            cursor = conn.cursor()

            if params:
                cursor.execute(query, params)
            else:
                cursor.execute(query)

            result = cursor.fetchone()
            cursor.close()

            return result[0] if result else None
        except pyodbc.Error as e:
            print(f"Scalar query execution error: {e}")
            raise

# Create a singleton instance
db = Database()

