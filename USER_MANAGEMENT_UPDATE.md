# User Management Update - Roles Tab

## ✅ Changes Completed

### 1. Backend API Updates (`backend/app.py`)

Added complete CRUD operations for User management:

#### New Endpoints:

- **GET /api/users** - Get all users (including inactive)
  - Returns all users from `[dbo].[User]` table
  - Includes: id, firstName, lastName, username, password, gender, isActive, insertedAt, updatedAt
  - Filters out soft-deleted users (IsDeleted = 0)

- **GET /api/users/<id>** - Get specific user by ID
  - Returns single user details
  - 404 if user not found

- **POST /api/users** - Create new user
  - Required fields: firstName, lastName, username, password, gender
  - Optional: isActive (defaults to true)
  - Auto-sets InsertedBy and UpdatedBy to '1'

- **PUT /api/users/<id>** - Update existing user
  - Updates all user fields
  - Auto-updates UpdatedAt timestamp
  - Sets UpdatedBy to '1'

- **PATCH /api/users/<id>/toggle-status** - Toggle user active/inactive status
  - Accepts: { isActive: boolean }
  - Updates only IsActive field
  - Auto-updates UpdatedAt timestamp

- **DELETE /api/users/<id>** - Soft delete user
  - Sets IsDeleted = 1
  - User remains in database but won't appear in listings
  - Auto-updates UpdatedAt timestamp

### 2. Frontend API Service Updates (`src/services/api.ts`)

Added user management methods:

```typescript
// Users
async getUsers() - Fetch all users
async getUser(id: number) - Fetch single user
async createUser(data: any) - Create new user
async updateUser(id: number, data: any) - Update user
async toggleUserStatus(id: number, isActive: boolean) - Toggle active status
async deleteUser(id: number) - Soft delete user
```

### 3. Roles Management Page Complete Rewrite (`src/pages/admin/RolesManagement.tsx`)

#### Major Changes:

**Data Structure:**
- Changed from mock Role data to real User data from database
- New interface matches database schema:
  ```typescript
  interface User {
    id: number;
    firstName: string;
    lastName: string;
    username: string;
    password: string;
    gender: string;
    isActive: boolean;
    insertedAt: string | null;
    updatedAt: string | null;
  }
  ```

**User Avatars:**
- Added dummy profile pictures using randomuser.me API
- Avatar generation based on user's first name, last name, and gender
- Fallback to initials if image fails to load
- Function: `getAvatarUrl(firstName, lastName, gender)`

**Active/Inactive Toggle:**
- Replaced status Badge with Switch component
- Real-time toggle functionality
- Visual feedback: Green when active, Gray when inactive
- Calls API to update database immediately
- Shows success/error toast notifications

**CRUD Operations:**
- ✅ **Create**: Add new user with all fields
- ✅ **Read**: Fetch and display all users from database
- ✅ **Update**: Edit existing user details
- ✅ **Delete**: Soft delete users
- ✅ **Toggle Status**: Quick active/inactive switching

**UI Improvements:**
- Loading state with spinner while fetching data
- Saving state with spinner during create/update
- Error handling with toast notifications
- Search functionality (name, username, gender)
- User count statistics (Total, Active, Inactive)
- Responsive table with user avatars
- Smooth animations for table rows

**Form Fields:**
- First Name (required)
- Last Name (required)
- Username (required)
- Password (required, password input type)
- Gender (dropdown: Male/Female)
- Active Status (toggle switch in form)

**Table Columns:**
1. **User** - Avatar + Full Name + ID
2. **Username** - Login username (monospace font)
3. **Gender** - Badge with gender
4. **Created** - Formatted insertion date
5. **Status** - Toggle switch with label
6. **Actions** - Edit and Delete buttons

### 4. Features Implemented

✅ Display all data from `[dbo].[User]` table
✅ Full CRUD operations (Create, Read, Update, Delete)
✅ Dummy profile pictures for each user
✅ Toggle switch for active/inactive status
✅ Real-time database updates
✅ Soft delete (preserves data)
✅ Loading and error states
✅ Toast notifications for all actions
✅ Search and filter functionality
✅ User statistics display

## 🎯 How to Use

### Start the Backend Server:
```bash
cd backend
python app.py
```
Server will run on: http://localhost:5000

### Access the Users Management:
1. Navigate to Admin → Roles Management tab
2. The page will automatically load all users from the database

### Operations:

**View Users:**
- All users are displayed with their profile pictures
- Active users show green toggle, inactive show gray

**Add New User:**
1. Click "Add User" button
2. Fill in all required fields
3. Set gender from dropdown
4. Toggle active status if needed
5. Click "Create"

**Edit User:**
1. Click pencil icon on any user row
2. Modify fields as needed
3. Click "Update"

**Toggle Active/Inactive:**
- Simply click the toggle switch in the Status column
- Change is immediate and updates database

**Delete User:**
1. Click trash icon on any user row
2. Confirm deletion
3. User is soft-deleted (IsDeleted = 1)

**Search Users:**
- Type in search box to filter by name, username, or gender

## 📊 Database Schema Used

```sql
Table: [dbo].[User]
Columns:
- UserID (int, Primary Key)
- FirstName (nvarchar)
- LastName (nvarchar)
- Login (nvarchar) - Username
- Password (nvarchar)
- Gender (nvarchar)
- IsActive (bit) - 1 = Active, 0 = Inactive
- IsDeleted (bit) - 0 = Not Deleted, 1 = Deleted
- InsertedAt (datetime)
- InsertedBy (nvarchar)
- UpdatedAt (datetime)
- UpdatedBy (nvarchar)
```

## 🔧 Technical Details

**Backend:**
- Python Flask REST API
- SQL Server database (OBIRDSS)
- Soft delete pattern (IsDeleted flag)
- Audit fields (InsertedAt, UpdatedAt, InsertedBy, UpdatedBy)

**Frontend:**
- React with TypeScript
- shadcn/ui components
- Real-time API integration
- Optimistic UI updates
- Error handling and recovery

**Avatar Service:**
- randomuser.me API for dummy portraits
- Gender-based avatar selection
- Deterministic generation (same user = same avatar)
- Fallback to initials

## 🎨 UI Components Used

- Avatar (profile pictures)
- Switch (toggle active/inactive)
- Dialog (create/edit forms)
- AlertDialog (delete confirmation)
- Table (user listing)
- Badge (gender display)
- Button (actions)
- Input (form fields)
- Select (dropdown for gender)
- Toast (notifications)
- Loader2 (loading spinner)

## ✅ Testing Checklist

- [ ] Backend server starts successfully
- [ ] Users load from database
- [ ] Profile pictures display correctly
- [ ] Create new user works
- [ ] Edit existing user works
- [ ] Toggle active/inactive works
- [ ] Delete user works (soft delete)
- [ ] Search functionality works
- [ ] Statistics update correctly
- [ ] Error handling works
- [ ] Loading states display properly

## 🚀 Next Steps

1. Start the backend server: `python backend/app.py`
2. Start the frontend: `npm run dev`
3. Navigate to Roles Management tab
4. Test all CRUD operations
5. Verify toggle functionality
6. Check that avatars load correctly

All changes are complete and ready for testing! 🎉

