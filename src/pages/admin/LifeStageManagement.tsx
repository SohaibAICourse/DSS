import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Plus, Pencil, Trash2, Search, Loader2, Baby } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import api from "@/services/api";

interface LifeStage {
  id: number;
  lifeStageName: string;
  description: string | null;
  ageRange: string | null;
  isActive: boolean;
  insertedAt: string | null;
  updatedAt: string | null;
}

const LifeStageManagement = () => {
  const [lifeStages, setLifeStages] = useState<LifeStage[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [editingLifeStage, setEditingLifeStage] = useState<LifeStage | null>(null);
  const [lifeStageToDelete, setLifeStageToDelete] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [formData, setFormData] = useState({
    lifeStageName: "",
    description: "",
    ageRange: "",
    isActive: true,
  });
  const { toast } = useToast();

  // Lifecycle icons based on index
  const getLifecycleIcon = (index: number) => {
    const icons = ["👶", "🧒", "👦", "👨", "👴", "🧓", "👵"];
    return icons[index % icons.length] || "👤";
  };

  const getLifecycleColor = (index: number) => {
    const colors = [
      "bg-pink-100 text-pink-700",
      "bg-blue-100 text-blue-700",
      "bg-green-100 text-green-700",
      "bg-purple-100 text-purple-700",
      "bg-orange-100 text-orange-700",
      "bg-indigo-100 text-indigo-700",
      "bg-teal-100 text-teal-700",
    ];
    return colors[index % colors.length];
  };

  useEffect(() => {
    fetchLifeStages();
  }, []);

  const fetchLifeStages = async () => {
    try {
      setIsLoading(true);
      const response = await api.getLifeStages();
      if (response.success) {
        setLifeStages(response.data as LifeStage[]);
      } else {
        toast({
          title: "Error",
          description: "Failed to fetch life stages",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Error fetching life stages:", error);
      toast({
        title: "Error",
        description: "Failed to fetch life stages",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleOpenDialog = (lifeStage?: LifeStage) => {
    if (lifeStage) {
      setEditingLifeStage(lifeStage);
      setFormData({
        lifeStageName: lifeStage.lifeStageName,
        description: lifeStage.description || "",
        ageRange: lifeStage.ageRange || "",
        isActive: lifeStage.isActive,
      });
    } else {
      setEditingLifeStage(null);
      setFormData({
        lifeStageName: "",
        description: "",
        ageRange: "",
        isActive: true,
      });
    }
    setIsDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setIsDialogOpen(false);
    setEditingLifeStage(null);
    setFormData({
      lifeStageName: "",
      description: "",
      ageRange: "",
      isActive: true,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.lifeStageName.trim()) {
      toast({
        title: "Validation Error",
        description: "Life stage name is required",
        variant: "destructive",
      });
      return;
    }

    try {
      setIsSaving(true);
      let response;

      if (editingLifeStage) {
        response = await api.updateLifeStage(editingLifeStage.id, formData);
      } else {
        response = await api.createLifeStage(formData);
      }

      if (response.success) {
        toast({
          title: "Success",
          description: `Life stage ${editingLifeStage ? "updated" : "created"} successfully`,
        });
        handleCloseDialog();
        fetchLifeStages();
      } else {
        toast({
          title: "Error",
          description: response.error || "Failed to save life stage",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Error saving life stage:", error);
      toast({
        title: "Error",
        description: "Failed to save life stage",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleToggleStatus = async (lifeStageId: number, currentStatus: boolean) => {
    try {
      const response = await api.toggleLifeStageStatus(lifeStageId, !currentStatus);
      
      if (response.success) {
        toast({
          title: "Success",
          description: `Life stage ${!currentStatus ? "activated" : "deactivated"} successfully`,
        });
        fetchLifeStages();
      } else {
        toast({
          title: "Error",
          description: "Failed to update life stage status",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Error toggling life stage status:", error);
      toast({
        title: "Error",
        description: "Failed to update life stage status",
        variant: "destructive",
      });
    }
  };

  const handleDeleteClick = (lifeStageId: number) => {
    setLifeStageToDelete(lifeStageId);
    setIsDeleteDialogOpen(true);
  };

  const handleDelete = async () => {
    if (!lifeStageToDelete) return;

    try {
      const response = await api.deleteLifeStage(lifeStageToDelete);
      
      if (response.success) {
        toast({
          title: "Success",
          description: "Life stage deleted successfully",
        });
        setIsDeleteDialogOpen(false);
        setLifeStageToDelete(null);
        fetchLifeStages();
      } else {
        toast({
          title: "Error",
          description: "Failed to delete life stage",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Error deleting life stage:", error);
      toast({
        title: "Error",
        description: "Failed to delete life stage",
        variant: "destructive",
      });
    }
  };

  const filteredLifeStages = lifeStages.filter((ls) =>
    ls.lifeStageName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    (ls.description && ls.description.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const activeLifeStages = lifeStages.filter((ls) => ls.isActive).length;
  const inactiveLifeStages = lifeStages.filter((ls) => !ls.isActive).length;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-2xl font-bold flex items-center gap-2">
                <Baby className="h-6 w-6 text-blue-500" />
                Life Stages Management
              </CardTitle>
              <CardDescription>Manage life stages and their sequence</CardDescription>
            </div>
            <Button onClick={() => handleOpenDialog()} className="gap-2">
              <Plus className="h-4 w-4" />
              Add Life Stage
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {/* Search */}
          <div className="mb-6">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search life stages..."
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
                    <TableHead className="w-[120px]">Age Range</TableHead>
                    <TableHead>Life Stage Name</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead className="w-[100px]">Status</TableHead>
                    <TableHead className="w-[150px]">Created</TableHead>
                    <TableHead className="w-[120px] text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredLifeStages.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-8 text-gray-500">
                        No life stages found
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredLifeStages.map((lifeStage, index) => (
                      <TableRow key={lifeStage.id}>
                        <TableCell>
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center text-xl ${getLifecycleColor(index)}`}>
                            {getLifecycleIcon(index)}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">{lifeStage.ageRange || "-"}</Badge>
                        </TableCell>
                        <TableCell className="font-medium">
                          {lifeStage.lifeStageName}
                        </TableCell>
                        <TableCell className="text-gray-600">
                          {lifeStage.description || "-"}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Switch
                              checked={lifeStage.isActive}
                              onCheckedChange={() => handleToggleStatus(lifeStage.id, lifeStage.isActive)}
                            />
                            <span className="text-sm">
                              {lifeStage.isActive ? (
                                <Badge className="bg-green-500">Active</Badge>
                              ) : (
                                <Badge variant="secondary">Inactive</Badge>
                              )}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell className="text-sm text-gray-500">
                          {lifeStage.insertedAt
                            ? new Date(lifeStage.insertedAt).toLocaleDateString()
                            : "-"}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-2">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleOpenDialog(lifeStage)}
                            >
                              <Pencil className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleDeleteClick(lifeStage.id)}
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
                <div className="text-2xl font-bold">{lifeStages.length}</div>
                <p className="text-sm text-gray-500">Total Life Stages</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="text-2xl font-bold text-green-600">{activeLifeStages}</div>
                <p className="text-sm text-gray-500">Active</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="text-2xl font-bold text-gray-400">{inactiveLifeStages}</div>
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
            <DialogTitle>{editingLifeStage ? "Edit Life Stage" : "Create New Life Stage"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit}>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="lifeStageName">
                  Life Stage Name <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="lifeStageName"
                  value={formData.lifeStageName}
                  onChange={(e) => setFormData({ ...formData, lifeStageName: e.target.value })}
                  placeholder="Enter life stage name"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Enter description"
                  rows={3}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="ageRange">
                  Age Range <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="ageRange"
                  type="text"
                  value={formData.ageRange}
                  onChange={(e) => setFormData({ ...formData, ageRange: e.target.value })}
                  placeholder="e.g., 0 - 4"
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
                {editingLifeStage ? "Update" : "Create"}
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
              This will delete the life stage. This action cannot be undone.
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

export default LifeStageManagement;

