"""
Get detailed information about specific tables we'll use in the API
"""
from database import db

def get_table_columns(table_name):
    """Get column details for a table"""
    query = f"""
        SELECT 
            COLUMN_NAME, 
            DATA_TYPE, 
            CHARACTER_MAXIMUM_LENGTH, 
            IS_NULLABLE,
            COLUMN_DEFAULT
        FROM INFORMATION_SCHEMA.COLUMNS
        WHERE TABLE_NAME = '{table_name}'
        ORDER BY ORDINAL_POSITION
    """
    return db.execute_query(query)

def get_sample_data(table_name, limit=3):
    """Get sample data from a table"""
    # Handle reserved keyword 'User'
    safe_table_name = f"[{table_name}]" if table_name == 'User' else table_name
    query = f"SELECT TOP {limit} * FROM {safe_table_name}"
    return db.execute_query(query)

def main():
    db.connect()
    
    tables = ['User', 'PersonalDetails', 'Indicator', 'LifeStage', 'Role']
    
    for table in tables:
        print(f"\n{'='*80}")
        print(f"Table: {table}")
        print('='*80)
        
        # Get columns
        print("\nColumns:")
        columns = get_table_columns(table)
        for col in columns:
            nullable = "NULL" if col['IS_NULLABLE'] == 'YES' else "NOT NULL"
            max_len = f"({col['CHARACTER_MAXIMUM_LENGTH']})" if col['CHARACTER_MAXIMUM_LENGTH'] else ""
            default = f" DEFAULT {col['COLUMN_DEFAULT']}" if col['COLUMN_DEFAULT'] else ""
            print(f"  {col['COLUMN_NAME']}: {col['DATA_TYPE']}{max_len} {nullable}{default}")
        
        # Get sample data
        print("\nSample Data (first 3 rows):")
        try:
            samples = get_sample_data(table)
            if samples:
                for i, row in enumerate(samples, 1):
                    print(f"\n  Row {i}:")
                    for key, value in row.items():
                        # Truncate long values
                        str_value = str(value)
                        if len(str_value) > 50:
                            str_value = str_value[:50] + "..."
                        print(f"    {key}: {str_value}")
            else:
                print("  No data found")
        except Exception as e:
            print(f"  Error getting sample data: {e}")

if __name__ == '__main__':
    main()

