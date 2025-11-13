# Dashboard Tables Schema - OBIRDSS Database

## Table Structures and Relationships

### 1. Role Table - `[dbo].[Role]`

**Columns:**
- `RoleID` (int, PK) - Primary key
- `RoleName` (nvarchar) - Role name
- `Description` (nvarchar) - Role description
- `IsActive` (bit) - Active status (1=Active, 0=Inactive)
- `IsDeleted` (bit) - Soft delete flag (0=Not Deleted, 1=Deleted)
- `InsertedAt` (datetime) - Creation timestamp
- `InsertedBy` (nvarchar) - Created by user
- `UpdatedAt` (datetime) - Last update timestamp
- `UpdatedBy` (nvarchar) - Last updated by user

**Foreign Keys:** None

**Sample Count:** 5 roles

---

### 2. User Table - `[dbo].[User]`

**Columns:**
- `UserID` (int, PK) - Primary key
- `FirstName` (nvarchar) - First name
- `LastName` (nvarchar) - Last name
- `Login` (nvarchar) - Username for login
- `Password` (nvarchar) - Password
- `Gender` (nvarchar) - Gender (Male/Female)
- `IsActive` (bit) - Active status
- `IsDeleted` (bit) - Soft delete flag
- `InsertedAt` (datetime) - Creation timestamp
- `InsertedBy` (nvarchar) - Created by user
- `UpdatedAt` (datetime) - Last update timestamp
- `UpdatedBy` (nvarchar) - Last updated by user

**Foreign Keys:** None

**Sample Count:** 18 users

---

### 3. LifeStage Table - `[dbo].[LifeStage]`

**Columns:**
- `LifeStage_ID` (int, PK) - Primary key
- `LifeStageName` (nvarchar) - Life stage name
- `Description` (nvarchar) - Description
- `SequenceOrder` (int) - Display order
- `IsActive` (bit) - Active status
- `IsDeleted` (bit) - Soft delete flag
- `InsertedAt` (datetime) - Creation timestamp
- `InsertedBy` (nvarchar) - Created by user
- `UpdatedAt` (datetime) - Last update timestamp
- `UpdatedBy` (nvarchar) - Last updated by user

**Foreign Keys:** None

**Sample Count:** 7 life stages

---

### 4. Indicator Table - `[dbo].[Indicator]`

**Columns:**
- `Indicator_ID` (int, PK) - Primary key
- `IndicatorName` (nvarchar) - Indicator name
- `Description` (nvarchar) - Description
- `Category` (nvarchar) - Category/classification
- `IsActive` (bit) - Active status
- `IsDeleted` (bit) - Soft delete flag
- `InsertedAt` (datetime) - Creation timestamp
- `InsertedBy` (nvarchar) - Created by user
- `UpdatedAt` (datetime) - Last update timestamp
- `UpdatedBy` (nvarchar) - Last updated by user

**Foreign Keys:** None

**Sample Count:** 77 indicators

---

### 5. LifeStageDetails Table - `[dbo].[LifeStageDetails]`

**Columns:**
- `LifeStageDetail_ID` (int, PK) - Primary key
- `LifeStage_ID` (int, FK) - Foreign key to LifeStage table
- `DetailKey` (nvarchar) - Detail key/name
- `DetailValue` (nvarchar) - Detail value
- `Description` (nvarchar) - Description
- `IsActive` (bit) - Active status
- `IsDeleted` (bit) - Soft delete flag
- `InsertedAt` (datetime) - Creation timestamp
- `InsertedBy` (nvarchar) - Created by user
- `UpdatedAt` (datetime) - Last update timestamp
- `UpdatedBy` (nvarchar) - Last updated by user

**Foreign Keys:**
- `LifeStage_ID` → `LifeStage.LifeStage_ID`

**Sample Count:** 67 details

---

### 6. DetailedIndicator Table - `[dbo].[DetailedIndicator]`

**Columns:**
- `DetailedIndicator_ID` (int, PK) - Primary key
- `LifeStage_ID` (int, FK) - Foreign key to LifeStage table
- `Indicator_ID` (int, FK) - Foreign key to Indicator table
- `Weight` (decimal/numeric) - Weight/importance value
- `ThresholdValue` (decimal/numeric) - Threshold value
- `Description` (nvarchar) - Description
- `IsActive` (bit) - Active status
- `IsDeleted` (bit) - Soft delete flag
- `InsertedAt` (datetime) - Creation timestamp
- `InsertedBy` (nvarchar) - Created by user
- `UpdatedAt` (datetime) - Last update timestamp
- `UpdatedBy` (nvarchar) - Last updated by user

**Foreign Keys:**
- `LifeStage_ID` → `LifeStage.LifeStage_ID`
- `Indicator_ID` → `Indicator.Indicator_ID`

**Sample Count:** 335 detailed indicators

---

## Relationships Diagram

```
LifeStage (1) ──────< (Many) LifeStageDetails
    │
    │
    └──────< (Many) DetailedIndicator >────── (Many) Indicator
```

## Common Patterns

### Audit Fields (All Tables)
- `InsertedAt` - Auto-set on creation
- `InsertedBy` - User who created (default: '1')
- `UpdatedAt` - Auto-updated on modification
- `UpdatedBy` - User who modified (default: '1')

### Soft Delete Pattern (All Tables)
- `IsDeleted` - 0 = Active record, 1 = Deleted record
- Never physically delete records
- Filter queries with `WHERE IsDeleted = 0`

### Active/Inactive Toggle (All Tables)
- `IsActive` - 1 = Active, 0 = Inactive
- Use Switch component in UI
- Separate from IsDeleted

## UI Requirements

### For Each Dashboard Tab:

1. **Table Display:**
   - Show all columns (except audit fields in main view)
   - Use badges for status indicators
   - Implement search/filter functionality
   - Pagination for large datasets

2. **CRUD Operations:**
   - ✅ Create - Add new records with validation
   - ✅ Read - Display all records with filtering
   - ✅ Update - Edit existing records
   - ✅ Delete - Soft delete (set IsDeleted = 1)

3. **Toggle Switches:**
   - IsActive toggle in table row
   - Real-time API updates
   - Visual feedback (green/gray)

4. **Foreign Key Dropdowns:**
   - LifeStageDetails: LifeStage dropdown (show LifeStageName, not ID)
   - DetailedIndicator: LifeStage dropdown + Indicator dropdown

5. **Design Elements:**
   - Modern card-based layout
   - Smooth animations
   - Loading states
   - Error handling with toasts
   - Responsive design
   - Icon usage (Lucide icons)

6. **Dummy Pictures:**
   - Role: Shield/badge icons with colors
   - User: Already implemented with avatars
   - LifeStage: Lifecycle icons (baby, child, teen, adult, senior)
   - Indicator: Chart/metric icons
   - Others: Relevant icons based on context

## API Endpoints Pattern

For each table, implement:

```
GET    /api/{table-name}              - Get all records
GET    /api/{table-name}/:id          - Get single record
POST   /api/{table-name}              - Create new record
PUT    /api/{table-name}/:id          - Update record
PATCH  /api/{table-name}/:id/toggle-status - Toggle IsActive
DELETE /api/{table-name}/:id          - Soft delete (set IsDeleted=1)
```

Additional endpoints for foreign key data:
```
GET    /api/life-stages/dropdown      - Get life stages for dropdown
GET    /api/indicators/dropdown       - Get indicators for dropdown
```

## Implementation Order

1. ✅ User - Already implemented
2. Role - Simple table, no foreign keys
3. LifeStage - Simple table, no foreign keys
4. Indicator - Simple table, no foreign keys
5. LifeStageDetails - Has 1 foreign key (LifeStage)
6. DetailedIndicator - Has 2 foreign keys (LifeStage, Indicator)

