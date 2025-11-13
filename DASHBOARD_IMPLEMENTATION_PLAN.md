# Dashboard Implementation Plan - Complete Guide

## Overview
This document provides a complete implementation plan for all 6 dashboard tabs with CRUD operations, toggles, modern design, and foreign key dropdowns.

## Backend API Status

### ✅ Completed Endpoints

1. **Users** (`/api/users`) - FULLY IMPLEMENTED
   - GET /api/users
   - GET /api/users/:id
   - POST /api/users
   - PUT /api/users/:id
   - PATCH /api/users/:id/toggle-status
   - DELETE /api/users/:id

2. **Roles** (`/api/roles`) - FULLY IMPLEMENTED
   - GET /api/roles
   - GET /api/roles/:id
   - POST /api/roles
   - PUT /api/roles/:id
   - PATCH /api/roles/:id/toggle-status
   - DELETE /api/roles/:id

3. **Life Stages** (`/api/life-stages`) - FULLY IMPLEMENTED
   - GET /api/life-stages
   - GET /api/life-stages/dropdown (for foreign key dropdowns)
   - GET /api/life-stages/:id
   - POST /api/life-stages
   - PUT /api/life-stages/:id
   - PATCH /api/life-stages/:id/toggle-status
   - DELETE /api/life-stages/:id

4. **Indicators** (`/api/indicators`) - PARTIALLY IMPLEMENTED
   - GET /api/indicators ✅
   - GET /api/indicators/dropdown ✅ (for foreign key dropdowns)
   - Need to add: POST, PUT, PATCH, DELETE

5. **Life Stage Details** (`/api/life-stage-details`) - NOT YET REGISTERED
   - Functions created in dashboard_endpoints.py
   - Need to register routes in app.py

6. **Detailed Indicators** (`/api/detailed-indicators`) - NOT YET REGISTERED
   - Functions created in dashboard_endpoints.py
   - Need to register routes in app.py

### 🔧 TODO: Complete Backend

Add these routes to `backend/app.py`:

```python
# Indicator CRUD (after line 1031)
@app.route('/api/indicators/<int:id>', methods=['GET', 'PUT', 'DELETE'])
@app.route('/api/indicators', methods=['POST'])
@app.route('/api/indicators/<int:id>/toggle-status', methods=['PATCH'])

# Life Stage Details CRUD
@app.route('/api/life-stage-details', methods=['GET', 'POST'])
@app.route('/api/life-stage-details/<int:id>', methods=['GET', 'PUT', 'DELETE'])
@app.route('/api/life-stage-details/<int:id>/toggle-status', methods=['PATCH'])

# Detailed Indicators CRUD
@app.route('/api/detailed-indicators', methods=['GET', 'POST'])
@app.route('/api/detailed-indicators/<int:id>', methods=['GET', 'PUT', 'DELETE'])
@app.route('/api/detailed-indicators/<int:id>/toggle-status', methods=['PATCH'])
```

## Frontend Implementation Plan

### File Structure

```
src/pages/admin/
├── RolesManagement.tsx          ✅ DONE (Users tab)
├── RolesDashboard.tsx            ⏳ TODO (Roles from Role table)
├── LifeStageManagement.tsx       ⏳ TODO
├── IndicatorManagement.tsx       ⏳ TODO
├── LifeStageDetailsManagement.tsx ⏳ TODO
└── DetailedIndicatorManagement.tsx ⏳ TODO
```

### 1. Roles Dashboard Tab (`RolesDashboard.tsx`)

**Data Source:** `[dbo].[Role]` table

**Columns to Display:**
- ID (RoleID)
- Role Icon (dummy colored shield icon)
- Role Name
- Description
- Active Status (Toggle Switch)
- Created Date
- Actions (Edit, Delete)

**Form Fields:**
- Role Name * (required)
- Description (textarea)
- Active Status (toggle)

**Design Features:**
- Shield icons with different colors for each role
- Badge for role name
- Toggle switch for IsActive
- Modern card layout
- Search by role name or description

**API Service Methods Needed:**
```typescript
async getRoles()
async getRole(id: number)
async createRole(data: any)
async updateRole(id: number, data: any)
async toggleRoleStatus(id: number, isActive: boolean)
async deleteRole(id: number)
```

---

### 2. Life Stage Dashboard Tab (`LifeStageManagement.tsx`)

**Data Source:** `[dbo].[LifeStage]` table

**Columns to Display:**
- ID (LifeStage_ID)
- Life Stage Icon (lifecycle icons: 👶 🧒 👦 👨 👴)
- Life Stage Name
- Description
- Sequence Order
- Active Status (Toggle Switch)
- Created Date
- Actions (Edit, Delete)

**Form Fields:**
- Life Stage Name * (required)
- Description (textarea)
- Sequence Order * (number input)
- Active Status (toggle)

**Design Features:**
- Lifecycle icons based on sequence order
- Sortable by sequence order
- Drag-and-drop reordering (optional enhancement)
- Color-coded badges
- Toggle switch for IsActive

**API Service Methods Needed:**
```typescript
async getLifeStages()
async getLifeStage(id: number)
async createLifeStage(data: any)
async updateLifeStage(id: number, data: any)
async toggleLifeStageStatus(id: number, isActive: boolean)
async deleteLifeStage(id: number)
async getLifeStagesDropdown() // For foreign key dropdowns
```

---

### 3. Indicators Dashboard Tab (`IndicatorManagement.tsx`)

**Data Source:** `[dbo].[Indicator]` table

**Columns to Display:**
- ID (Indicator_ID)
- Indicator Icon (chart/metric icons: 📊 📈 📉 🎯)
- Indicator Name
- Description
- Category (Badge)
- Active Status (Toggle Switch)
- Created Date
- Actions (Edit, Delete)

**Form Fields:**
- Indicator Name * (required)
- Description (textarea)
- Category * (dropdown or input)
- Active Status (toggle)

**Design Features:**
- Chart/metric icons with colors
- Category badges with different colors
- Filter by category
- Toggle switch for IsActive
- Statistics: Total indicators, Active, by Category

**API Service Methods Needed:**
```typescript
async getIndicators()
async getIndicator(id: number)
async createIndicator(data: any)
async updateIndicator(id: number, data: any)
async toggleIndicatorStatus(id: number, isActive: boolean)
async deleteIndicator(id: number)
async getIndicatorsDropdown() // For foreign key dropdowns
```

---

### 4. Life Stage Details Dashboard Tab (`LifeStageDetailsManagement.tsx`)

**Data Source:** `[dbo].[LifeStageDetails]` table

**Columns to Display:**
- ID (LifeStageDetail_ID)
- **Life Stage** (Dropdown - show LifeStageName, not ID) 🔑
- Detail Key
- Detail Value
- Description
- Active Status (Toggle Switch)
- Created Date
- Actions (Edit, Delete)

**Form Fields:**
- Life Stage * (dropdown - populated from LifeStage table)
- Detail Key * (required)
- Detail Value * (required)
- Description (textarea)
- Active Status (toggle)

**Design Features:**
- Life stage dropdown with icons
- Key-value pair display
- Filter by life stage
- Group by life stage (optional)
- Toggle switch for IsActive

**Foreign Key Handling:**
```typescript
// In form, use dropdown
<Select value={formData.lifeStageId} onValueChange={...}>
  {lifeStages.map(ls => (
    <SelectItem key={ls.id} value={ls.id}>
      {ls.name}
    </SelectItem>
  ))}
</Select>

// In table, display name not ID
<TableCell>{row.lifeStageName}</TableCell>
```

**API Service Methods Needed:**
```typescript
async getLifeStageDetails()
async getLifeStageDetail(id: number)
async createLifeStageDetail(data: any)
async updateLifeStageDetail(id: number, data: any)
async toggleLifeStageDetailStatus(id: number, isActive: boolean)
async deleteLifeStageDetail(id: number)
```

---

### 5. Detailed Indicators Dashboard Tab (`DetailedIndicatorManagement.tsx`)

**Data Source:** `[dbo].[DetailedIndicator]` table

**Columns to Display:**
- ID (DetailedIndicator_ID)
- **Life Stage** (Dropdown - show LifeStageName) 🔑
- **Indicator** (Dropdown - show IndicatorName) 🔑
- Weight (numeric with 2 decimals)
- Threshold Value (numeric with 2 decimals)
- Description
- Active Status (Toggle Switch)
- Created Date
- Actions (Edit, Delete)

**Form Fields:**
- Life Stage * (dropdown - populated from LifeStage table)
- Indicator * (dropdown - populated from Indicator table)
- Weight (number input, decimal)
- Threshold Value (number input, decimal)
- Description (textarea)
- Active Status (toggle)

**Design Features:**
- Two foreign key dropdowns (Life Stage + Indicator)
- Numeric inputs with validation
- Filter by life stage or indicator
- Matrix view (optional enhancement)
- Toggle switch for IsActive
- Visual indicators for weight/threshold

**Foreign Key Handling:**
```typescript
// Two dropdowns in form
<Select value={formData.lifeStageId} ...>
  {lifeStages.map(ls => <SelectItem ...>{ls.name}</SelectItem>)}
</Select>

<Select value={formData.indicatorId} ...>
  {indicators.map(ind => <SelectItem ...>{ind.name}</SelectItem>)}
</Select>

// In table, display both names
<TableCell>{row.lifeStageName}</TableCell>
<TableCell>{row.indicatorName}</TableCell>
```

**API Service Methods Needed:**
```typescript
async getDetailedIndicators()
async getDetailedIndicator(id: number)
async createDetailedIndicator(data: any)
async updateDetailedIndicator(id: number, data: any)
async toggleDetailedIndicatorStatus(id: number, isActive: boolean)
async deleteDetailedIndicator(id: number)
```

---

## Common UI Components Pattern

All dashboard tabs should follow this pattern:

```typescript
// 1. State Management
const [items, setItems] = useState([]);
const [isLoading, setIsLoading] = useState(true);
const [isDialogOpen, setIsDialogOpen] = useState(false);
const [editingItem, setEditingItem] = useState(null);
const [searchQuery, setSearchQuery] = useState("");

// 2. Fetch Data on Mount
useEffect(() => {
  fetchItems();
}, []);

// 3. CRUD Operations
const fetchItems = async () => { ... };
const handleCreate = async () => { ... };
const handleUpdate = async () => { ... };
const handleToggleStatus = async (id, currentStatus) => { ... };
const handleDelete = async (id) => { ... };

// 4. UI Structure
<Card>
  <CardHeader>
    <Title + Add Button>
  </CardHeader>
  <CardContent>
    <Search Input>
    <Table>
      <Columns with Toggle Switch>
      <Actions (Edit, Delete)>
    </Table>
    <Statistics>
  </CardContent>
</Card>

<Dialog> (Create/Edit Form) </Dialog>
<AlertDialog> (Delete Confirmation) </AlertDialog>
```

## Next Steps

1. ✅ Complete backend API endpoints (add missing routes)
2. ✅ Update `src/services/api.ts` with all methods
3. ⏳ Create RolesDashboard.tsx
4. ⏳ Create LifeStageManagement.tsx
5. ⏳ Create IndicatorManagement.tsx
6. ⏳ Create LifeStageDetailsManagement.tsx
7. ⏳ Create DetailedIndicatorManagement.tsx
8. ⏳ Update navigation/routing to include all tabs
9. ⏳ Test all CRUD operations
10. ⏳ Add dummy pictures/icons

## Priority Order

1. **HIGH**: Complete backend endpoints (30 min)
2. **HIGH**: Update API service (15 min)
3. **MEDIUM**: Roles Dashboard (simple, no FK) (45 min)
4. **MEDIUM**: Life Stage Dashboard (simple, no FK) (45 min)
5. **MEDIUM**: Indicators Dashboard (simple, no FK) (45 min)
6. **LOW**: Life Stage Details (1 FK) (60 min)
7. **LOW**: Detailed Indicators (2 FKs) (75 min)

**Total Estimated Time:** 5-6 hours for complete implementation

