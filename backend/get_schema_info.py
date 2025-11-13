"""
Script to get detailed schema information from OBIRDSS database
"""
import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from database import Database
import json

def get_table_schema(db, table_name):
    """Get detailed schema for a specific table"""
    query = f"""
    SELECT 
        c.COLUMN_NAME,
        c.DATA_TYPE,
        c.CHARACTER_MAXIMUM_LENGTH,
        c.IS_NULLABLE,
        c.COLUMN_DEFAULT,
        CASE WHEN pk.COLUMN_NAME IS NOT NULL THEN 'YES' ELSE 'NO' END AS IS_PRIMARY_KEY
    FROM INFORMATION_SCHEMA.COLUMNS c
    LEFT JOIN (
        SELECT ku.TABLE_NAME, ku.COLUMN_NAME
        FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS AS tc
        INNER JOIN INFORMATION_SCHEMA.KEY_COLUMN_USAGE AS ku
            ON tc.CONSTRAINT_TYPE = 'PRIMARY KEY' 
            AND tc.CONSTRAINT_NAME = ku.CONSTRAINT_NAME
    ) pk ON c.TABLE_NAME = pk.TABLE_NAME AND c.COLUMN_NAME = pk.COLUMN_NAME
    WHERE c.TABLE_NAME = '{table_name}'
    ORDER BY c.ORDINAL_POSITION
    """
    return db.execute_query(query)

def get_foreign_keys(db, table_name):
    """Get foreign key relationships for a table"""
    query = f"""
    SELECT 
        fk.name AS FK_NAME,
        OBJECT_NAME(fk.parent_object_id) AS TABLE_NAME,
        COL_NAME(fkc.parent_object_id, fkc.parent_column_id) AS COLUMN_NAME,
        OBJECT_NAME(fk.referenced_object_id) AS REFERENCED_TABLE,
        COL_NAME(fkc.referenced_object_id, fkc.referenced_column_id) AS REFERENCED_COLUMN
    FROM sys.foreign_keys AS fk
    INNER JOIN sys.foreign_key_columns AS fkc 
        ON fk.object_id = fkc.constraint_object_id
    WHERE OBJECT_NAME(fk.parent_object_id) = '{table_name}'
    """
    return db.execute_query(query)

def get_sample_data(db, table_name, limit=3):
    """Get sample data from table"""
    try:
        query = f"SELECT TOP {limit} * FROM [{table_name}]"
        return db.execute_query(query)
    except:
        return []

def main():
    db = Database()
    
    try:
        db.connect()
        print("✅ Connected to OBIRDSS database\n")
        
        tables = ['Role', 'User', 'LifeStage', 'Indicator', 'LifeStageDetails', 'DetailedIndicator']
        
        schema_info = {}
        
        for table in tables:
            print(f"\n{'='*80}")
            print(f"TABLE: {table}")
            print(f"{'='*80}")
            
            # Get schema
            columns = get_table_schema(db, table)
            print(f"\nColumns ({len(columns)}):")
            print(f"{'Column Name':<30} {'Type':<20} {'Nullable':<10} {'PK':<5}")
            print("-" * 80)
            
            table_info = {
                'columns': [],
                'foreign_keys': [],
                'sample_data': []
            }
            
            for col in columns:
                col_type = col['DATA_TYPE']
                if col['CHARACTER_MAXIMUM_LENGTH']:
                    col_type += f"({col['CHARACTER_MAXIMUM_LENGTH']})"
                
                print(f"{col['COLUMN_NAME']:<30} {col_type:<20} {col['IS_NULLABLE']:<10} {col['IS_PRIMARY_KEY']:<5}")
                
                table_info['columns'].append({
                    'name': col['COLUMN_NAME'],
                    'type': col['DATA_TYPE'],
                    'max_length': col['CHARACTER_MAXIMUM_LENGTH'],
                    'nullable': col['IS_NULLABLE'],
                    'is_pk': col['IS_PRIMARY_KEY'] == 'YES'
                })
            
            # Get foreign keys
            fks = get_foreign_keys(db, table)
            if fks:
                print(f"\nForeign Keys:")
                print(f"{'Column':<30} {'References':<50}")
                print("-" * 80)
                for fk in fks:
                    ref = f"{fk['REFERENCED_TABLE']}.{fk['REFERENCED_COLUMN']}"
                    print(f"{fk['COLUMN_NAME']:<30} {ref:<50}")
                    
                    table_info['foreign_keys'].append({
                        'column': fk['COLUMN_NAME'],
                        'referenced_table': fk['REFERENCED_TABLE'],
                        'referenced_column': fk['REFERENCED_COLUMN']
                    })
            
            # Get sample data
            samples = get_sample_data(db, table)
            if samples:
                print(f"\nSample Data (first 3 rows):")
                if len(samples) > 0:
                    # Print first row as example
                    print(json.dumps(dict(samples[0]), indent=2, default=str))
                    table_info['sample_data'] = [dict(row) for row in samples]
            
            schema_info[table] = table_info
        
        # Save to file
        with open('backend/schema_info.json', 'w') as f:
            json.dump(schema_info, f, indent=2, default=str)
        
        print(f"\n\n{'='*80}")
        print("✅ Schema information saved to backend/schema_info.json")
        print(f"{'='*80}")
        
    except Exception as e:
        print(f"❌ Error: {e}")
        import traceback
        traceback.print_exc()
    finally:
        db.close()

if __name__ == "__main__":
    main()

