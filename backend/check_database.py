"""
Script to check current database structure
"""
from database import db

def check_database():
    """Check what exists in the database"""
    print("=" * 60)
    print("Database Structure Check")
    print("=" * 60)
    print(f"Server: {db.server}")
    print(f"Database: {db.database}")
    print("=" * 60)
    print()
    
    # Get all tables
    print("Existing Tables:")
    print("-" * 60)
    query = """
        SELECT TABLE_NAME 
        FROM INFORMATION_SCHEMA.TABLES 
        WHERE TABLE_TYPE = 'BASE TABLE'
        ORDER BY TABLE_NAME
    """
    tables = db.execute_query(query)
    
    if tables:
        for table in tables:
            table_name = table['TABLE_NAME']
            print(f"\n📋 Table: {table_name}")
            
            # Get columns for this table
            col_query = f"""
                SELECT COLUMN_NAME, DATA_TYPE, CHARACTER_MAXIMUM_LENGTH, IS_NULLABLE
                FROM INFORMATION_SCHEMA.COLUMNS
                WHERE TABLE_NAME = '{table_name}'
                ORDER BY ORDINAL_POSITION
            """
            columns = db.execute_query(col_query)
            
            for col in columns:
                nullable = "NULL" if col['IS_NULLABLE'] == 'YES' else "NOT NULL"
                max_len = f"({col['CHARACTER_MAXIMUM_LENGTH']})" if col['CHARACTER_MAXIMUM_LENGTH'] else ""
                print(f"  - {col['COLUMN_NAME']}: {col['DATA_TYPE']}{max_len} {nullable}")
            
            # Get row count
            count_query = f"SELECT COUNT(*) as count FROM {table_name}"
            count_result = db.execute_query(count_query)
            if count_result:
                print(f"  📊 Rows: {count_result[0]['count']}")
    else:
        print("No tables found in database")
    
    print("\n" + "=" * 60)

if __name__ == '__main__':
    try:
        db.connect()
        check_database()
    except Exception as e:
        print(f"Error: {e}")

