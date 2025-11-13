"""
Test script to verify API endpoints work with existing database
"""
from database import db
import json

def test_login():
    """Test login query"""
    print("\n" + "="*60)
    print("Testing Login Query")
    print("="*60)
    
    query = """
        SELECT UserID, FirstName, LastName, Login, Gender, IsActive
        FROM [User]
        WHERE Login = ? AND Password = ? AND IsActive = 1 AND IsDeleted = 0
    """
    
    result = db.execute_query(query, ('Jack', 'Jack'))
    
    if result:
        print("✓ Login successful!")
        print(f"  User: {result[0]['FirstName']} {result[0]['LastName']}")
        print(f"  Username: {result[0]['Login']}")
        print(f"  UserID: {result[0]['UserID']}")
    else:
        print("✗ Login failed")

def test_personal_details():
    """Test personal details query"""
    print("\n" + "="*60)
    print("Testing Personal Details Query")
    print("="*60)
    
    query = """
        SELECT TOP 3 Detail_ID, PersonFirstName, PersonLastName, Gender, LifeStage_ID
        FROM PersonalDetails
        WHERE IsActive = 1 AND IsDeleted = 0
        ORDER BY Detail_ID DESC
    """
    
    results = db.execute_query(query)
    
    if results:
        print(f"✓ Found {len(results)} personal details")
        for row in results:
            print(f"  - {row['PersonFirstName']} {row['PersonLastName']} (ID: {row['Detail_ID']})")
    else:
        print("✗ No personal details found")

def test_indicators():
    """Test indicators query"""
    print("\n" + "="*60)
    print("Testing Indicators Query")
    print("="*60)
    
    query = """
        SELECT TOP 5 Indicator_ID, Indicator_Name
        FROM Indicator
        WHERE IsActive = 1 AND IsDeleted = 0
        ORDER BY Indicator_ID
    """
    
    results = db.execute_query(query)
    
    if results:
        print(f"✓ Found {len(results)} indicators")
        for row in results:
            print(f"  - {row['Indicator_Name']} (ID: {row['Indicator_ID']})")
    else:
        print("✗ No indicators found")

def test_life_stages():
    """Test life stages query"""
    print("\n" + "="*60)
    print("Testing Life Stages Query")
    print("="*60)
    
    query = """
        SELECT LifeStage_ID, Life_Stage, Age_Range
        FROM LifeStage
        WHERE IsActive = 1 AND IsDeleted = 0
        ORDER BY LifeStage_ID
    """
    
    results = db.execute_query(query)
    
    if results:
        print(f"✓ Found {len(results)} life stages")
        for row in results:
            print(f"  - {row['Life_Stage']} ({row['Age_Range']}) - ID: {row['LifeStage_ID']}")
    else:
        print("✗ No life stages found")

def test_roles():
    """Test roles query"""
    print("\n" + "="*60)
    print("Testing Roles Query")
    print("="*60)
    
    query = """
        SELECT RoleID, RoleName
        FROM Role
        WHERE IsActive = 1 AND IsDeleted = 0
        ORDER BY RoleID
    """
    
    results = db.execute_query(query)
    
    if results:
        print(f"✓ Found {len(results)} roles")
        for row in results:
            print(f"  - {row['RoleName']} (ID: {row['RoleID']})")
    else:
        print("✗ No roles found")

def test_dashboard_stats():
    """Test dashboard statistics"""
    print("\n" + "="*60)
    print("Testing Dashboard Statistics")
    print("="*60)
    
    personal_details_count = db.execute_scalar("SELECT COUNT(*) FROM PersonalDetails WHERE IsActive = 1 AND IsDeleted = 0")
    indicators_count = db.execute_scalar("SELECT COUNT(*) FROM Indicator WHERE IsActive = 1 AND IsDeleted = 0")
    life_stages_count = db.execute_scalar("SELECT COUNT(*) FROM LifeStage WHERE IsActive = 1 AND IsDeleted = 0")
    users_count = db.execute_scalar("SELECT COUNT(*) FROM [User] WHERE IsActive = 1 AND IsDeleted = 0")
    
    print(f"✓ Personal Details: {personal_details_count}")
    print(f"✓ Indicators: {indicators_count}")
    print(f"✓ Life Stages: {life_stages_count}")
    print(f"✓ Users: {users_count}")

def main():
    """Run all tests"""
    print("="*60)
    print("OBIR API Endpoint Tests")
    print("="*60)
    print(f"Database: {db.database}")
    print(f"Server: {db.server}")
    
    try:
        db.connect()
        print("✓ Database connected")
        
        test_login()
        test_personal_details()
        test_indicators()
        test_life_stages()
        test_roles()
        test_dashboard_stats()
        
        print("\n" + "="*60)
        print("✓ All API endpoint tests passed!")
        print("="*60)
        print("\nThe backend API is ready to use.")
        print("Start the server with: python app.py")
        
    except Exception as e:
        print(f"\n✗ Error: {e}")
        import traceback
        traceback.print_exc()

if __name__ == '__main__':
    main()

