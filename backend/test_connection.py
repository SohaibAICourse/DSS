"""
Test script to verify database connection and basic functionality
"""
from database import db
import sys

def test_connection():
    """Test database connection"""
    print("Testing database connection...")
    try:
        conn = db.connect()
        print("✓ Database connection successful!")
        print(f"  Server: {db.server}")
        print(f"  Database: {db.database}")
        print(f"  User: {db.username}")
        return True
    except Exception as e:
        print(f"✗ Database connection failed!")
        print(f"  Error: {e}")
        return False

def test_tables():
    """Test if required tables exist"""
    print("\nTesting database tables...")
    
    required_tables = [
        'User',
        'Role',
        'UserRoleMapping',
        'LifeStage',
        'Indicator'
    ]

    try:
        query = """
            SELECT TABLE_NAME
            FROM INFORMATION_SCHEMA.TABLES
            WHERE TABLE_TYPE = 'BASE TABLE' AND TABLE_SCHEMA = 'dbo'
        """
        results = db.execute_query(query)
        existing_tables = [row['TABLE_NAME'] for row in results]
        
        all_exist = True
        for table in required_tables:
            if table in existing_tables:
                print(f"✓ Table '{table}' exists")
            else:
                print(f"✗ Table '{table}' missing")
                all_exist = False
        
        return all_exist
    except Exception as e:
        print(f"✗ Error checking tables: {e}")
        return False

def test_default_users():
    """Test if default users exist"""
    print("\nTesting default users...")
    
    try:
        query = "SELECT TOP 5 UserID, FirstName, LastName FROM [dbo].[User] WHERE ISNULL(IsDeleted,0)=0"
        results = db.execute_query(query)
        
        if len(results) > 0:
            print(f"✓ Found {len(results)} user(s):")
            for user in results:
                print(f"  - {user['username']} ({user['full_name']})")
            return True
        else:
            print("✗ No users found in database")
            return False
    except Exception as e:
        print(f"✗ Error checking users: {e}")
        return False

def main():
    """Run all tests"""
    print("=" * 60)
    print("OBIR Backend Database Connection Test")
    print("=" * 60)
    
    tests_passed = 0
    tests_total = 3
    
    if test_connection():
        tests_passed += 1
    
    if test_tables():
        tests_passed += 1
    
    if test_default_users():
        tests_passed += 1
    
    print("\n" + "=" * 60)
    print(f"Tests Passed: {tests_passed}/{tests_total}")
    print("=" * 60)
    
    if tests_passed == tests_total:
        print("\n✓ All tests passed! Backend is ready to use.")
        sys.exit(0)
    else:
        print("\n✗ Some tests failed. Please check the setup.")
        print("  Refer to SETUP_GUIDE.md for troubleshooting.")
        sys.exit(1)

if __name__ == '__main__':
    main()

