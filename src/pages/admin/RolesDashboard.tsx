import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Plus, Pencil, Trash2, Search, Loader2, Shield } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import api from "@/services/api";

interface Role {
  id: number;
  roleName: string;
  isActive: boolean;
  insertedAt: string | null;
  updatedAt: string | null;
}

const RolesDashboard = () => {
  const [roles, setRoles] = useState<Role[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [editingRole, setEditingRole] = useState<Role | null>(null);
  const [roleToDelete, setRoleToDelete] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [formData, setFormData] = useState({
    roleName: "",
    isActive: true,
  });
  const { toast } = useToast();

  // Component mounted log
  useEffect(() => {
    console.log("🎯 RolesDashboard component mounted!");
  }, []);

  // Shield colors for different roles
  const shieldColors = [
    "text-blue-500",
    "text-green-500",
    "text-purple-500",
    "text-orange-500",
    "text-red-500",
    "text-pink-500",
    "text-indigo-500",
    "text-teal-500",
  ];

  const getShieldColor = (index: number) => {
    return shieldColors[index % shieldColors.length];
  };

  useEffect(() => {
    fetchRoles();
  }, []);

  const fetchRoles = async () => {
    try {
      setIsLoading(true);
      console.log("🔍 Fetching roles from API...");
      const response = await api.getRoles();
      console.log("📦 API Response:", response);

      if (response && response.success && response.data) {
        console.log("✅ Roles data:", response.data);
        // Ensure data is an array
        const rolesData = Array.isArray(response.data) ? response.data : [];
        console.log("✅ Roles data length:", rolesData.length);
        console.log("✅ Roles data is array?", Array.isArray(rolesData));
        console.log("✅ Setting roles to:", rolesData);
        setRoles(rolesData);
        console.log("✅ Roles set complete");
      } else {
        console.error("❌ API returned error:", response?.error || "Unknown error");
        setRoles([]); // Set empty array on error
        toast({
          title: "Error",
          description: response?.error || "Failed to fetch roles",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("💥 Error fetching roles:", error);
      setRoles([]); // Set empty array on error
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to fetch roles",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleOpenDialog = (role?: Role) => {
    if (role) {
      setEditingRole(role);
      setFormData({
        roleName: role.roleName,
        isActive: role.isActive,
      });
    } else {
      setEditingRole(null);
      setFormData({
        roleName: "",
        isActive: true,
      });
    }
    setIsDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setIsDialogOpen(false);
    setEditingRole(null);
    setFormData({
      roleName: "",
      isActive: true,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.roleName.trim()) {
      toast({
        title: "Validation Error",
        description: "Role name is required",
        variant: "destructive",
      });
      return;
    }

    try {
      setIsSaving(true);
      let response: any;

      if (editingRole) {
        response = await api.updateRole(editingRole.id, formData);
      } else {
        response = await api.createRole(formData);
      }

      if (response.success) {
        toast({
          title: "Success",
          description: `Role ${editingRole ? "updated" : "created"} successfully`,
        });
        handleCloseDialog();
        fetchRoles();
      } else {
        toast({
          title: "Error",
          description: response.error || "Failed to save role",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Error saving role:", error);
      toast({
        title: "Error",
        description: "Failed to save role",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleToggleStatus = async (roleId: number, currentStatus: boolean) => {
    try {
      const response = await api.toggleRoleStatus(roleId, !currentStatus);
      
      if (response.success) {
        toast({
          title: "Success",
          description: `Role ${!currentStatus ? "activated" : "deactivated"} successfully`,
        });
        fetchRoles();
      } else {
        toast({
          title: "Error",
          description: "Failed to update role status",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Error toggling role status:", error);
      toast({
        title: "Error",
        description: "Failed to update role status",
        variant: "destructive",
      });
    }
  };

  const handleDeleteClick = (roleId: number) => {
    setRoleToDelete(roleId);
    setIsDeleteDialogOpen(true);
  };

  const handleDelete = async () => {
    if (!roleToDelete) return;

    try {
      const response = await api.deleteRole(roleToDelete);
      
      if (response.success) {
        toast({
          title: "Success",
          description: "Role deleted successfully",
        });
        setIsDeleteDialogOpen(false);
        setRoleToDelete(null);
        fetchRoles();
      } else {
        toast({
          title: "Error",
          description: "Failed to delete role",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Error deleting role:", error);
      toast({
        title: "Error",
        description: "Failed to delete role",
        variant: "destructive",
      });
    }
  };

  const filteredRoles = Array.isArray(roles)
    ? roles.filter((role) =>
        role?.roleName?.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : [];

  const activeRoles = Array.isArray(roles) ? roles.filter((r) => r?.isActive).length : 0;
  const inactiveRoles = Array.isArray(roles) ? roles.filter((r) => !r?.isActive).length : 0;

  // Debug logging
  useEffect(() => {
    console.log("📊 Roles state:", roles);
    console.log("📊 Roles length:", roles.length);
    console.log("📊 Roles is array?", Array.isArray(roles));
    console.log("🔎 Filtered roles:", filteredRoles);
    console.log("🔎 Filtered roles length:", filteredRoles.length);
    console.log("🔍 Search query:", searchQuery);
    console.log("🔄 Is loading:", isLoading);

    // Log each role
    if (roles.length > 0) {
      roles.forEach((role, index) => {
        console.log(`  Role ${index}:`, role);
      });
    }
  }, [roles, filteredRoles, isLoading, searchQuery]);

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-2xl font-bold flex items-center gap-2">
                <Shield className="h-6 w-6 text-blue-500" />
                Roles Management
              </CardTitle>
              <CardDescription>Manage system roles and permissions</CardDescription>
            </div>
            <div className="flex gap-2">
              {/*<Button onClick={() => fetchRoles()} variant="outline" className="gap-2">
                🔄 Refresh
              </Button>*/}
              <Button onClick={() => handleOpenDialog()} className="gap-2">
                <Plus className="h-4 w-4" />
                Add Role
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {/* Debug Info */}
          {/*<div className="mb-4 p-4 bg-gray-100 rounded text-xs">
            <div><strong>Debug Info:</strong></div>
            <div>Roles count: {roles.length}</div>
            <div>Filtered count: {filteredRoles.length}</div>
            <div>Search query: "{searchQuery}"</div>
            <div>Is loading: {isLoading ? "Yes" : "No"}</div>
            <div>Roles is array: {Array.isArray(roles) ? "Yes" : "No"}</div>
          </div>*/}

          {/* Search */}
          <div className="mb-6">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search roles..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          {/* Table */}
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
            </div>
          ) : (
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[60px]">Icon</TableHead>
                    <TableHead>Role Name</TableHead>
                    <TableHead className="w-[100px]">Status</TableHead>
                    <TableHead className="w-[150px]">Created</TableHead>
                    <TableHead className="w-[120px] text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredRoles.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center py-8 text-gray-500">
                        No roles found
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredRoles.map((role, index) => (
                      <TableRow key={role.id}>
                        <TableCell>
                          <Shield className={`h-6 w-6 ${getShieldColor(index)}`} />
                        </TableCell>
                        <TableCell className="font-medium">
                          <Badge variant="outline">{role.roleName}</Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Switch
                              checked={role.isActive}
                              onCheckedChange={() => handleToggleStatus(role.id, role.isActive)}
                            />
                            <span className="text-sm">
                              {role.isActive ? (
                                <Badge className="bg-green-500">Active</Badge>
                              ) : (
                                <Badge variant="secondary">Inactive</Badge>
                              )}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell className="text-sm text-gray-500">
                          {role.insertedAt
                            ? new Date(role.insertedAt).toLocaleDateString()
                            : "-"}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-2">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleOpenDialog(role)}
                            >
                              <Pencil className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleDeleteClick(role.id)}
                            >
                              <Trash2 className="h-4 w-4 text-red-500" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          )}

          {/* Statistics */}
          <div className="mt-6 grid grid-cols-3 gap-4">
            <Card>
              <CardContent className="pt-6">
                <div className="text-2xl font-bold">{roles.length}</div>
                <p className="text-sm text-gray-500">Total Roles</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="text-2xl font-bold text-green-600">{activeRoles}</div>
                <p className="text-sm text-gray-500">Active</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="text-2xl font-bold text-gray-400">{inactiveRoles}</div>
                <p className="text-sm text-gray-500">Inactive</p>
              </CardContent>
            </Card>
          </div>
        </CardContent>
      </Card>

      {/* Create/Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingRole ? "Edit Role" : "Create New Role"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit}>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="roleName">
                  Role Name <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="roleName"
                  value={formData.roleName}
                  onChange={(e) => setFormData({ ...formData, roleName: e.target.value })}
                  placeholder="Enter role name"
                  required
                />
              </div>
              <div className="flex items-center space-x-2">
                <Switch
                  id="isActive"
                  checked={formData.isActive}
                  onCheckedChange={(checked) => setFormData({ ...formData, isActive: checked })}
                />
                <Label htmlFor="isActive">Active</Label>
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={handleCloseDialog}>
                Cancel
              </Button>
              <Button type="submit" disabled={isSaving}>
                {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {editingRole ? "Update" : "Create"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This will delete the role. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-red-500 hover:bg-red-600">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default RolesDashboard;

