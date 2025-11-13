import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Pencil, Trash2, Search, Loader2, FileText } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import api from "@/services/api";

interface LifeStageDetail {
  id: number;
  lifeStageId: number;
  lifeStageName: string;
  prefix: string;
  suffix: string;
  isActive: boolean;
  insertedAt: string | null;
  updatedAt: string | null;
}

interface LifeStageOption {
  id: number;
  name: string;
}

const LifeStageDetailsManagement = () => {
  const [details, setDetails] = useState<LifeStageDetail[]>([]);
  const [lifeStages, setLifeStages] = useState<LifeStageOption[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [editingDetail, setEditingDetail] = useState<LifeStageDetail | null>(null);
  const [detailToDelete, setDetailToDelete] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [formData, setFormData] = useState({
    lifeStageId: "",
    prefix: "",
    suffix: "",
    isActive: true,
  });
  const { toast } = useToast();

  useEffect(() => {
    fetchDetails();
    fetchLifeStages();
  }, []);

  const fetchDetails = async () => {
    try {
      setIsLoading(true);
      const response = await api.getLifeStageDetails();
      if (response.success) {
        setDetails(response.data);
      } else {
        toast({
          title: "Error",
          description: "Failed to fetch life stage details",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Error fetching life stage details:", error);
      toast({
        title: "Error",
        description: "Failed to fetch life stage details",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const fetchLifeStages = async () => {
    try {
      const response = await api.getLifeStagesDropdown();
      if (response.success) {
        setLifeStages(response.data);
      }
    } catch (error) {
      console.error("Error fetching life stages:", error);
    }
  };

  const handleOpenDialog = (detail?: LifeStageDetail) => {
    if (detail) {
      setEditingDetail(detail);
      setFormData({
        lifeStageId: detail.lifeStageId.toString(),
        prefix: detail.prefix,
        suffix: detail.suffix,
        isActive: detail.isActive,
      });
    } else {
      setEditingDetail(null);
      setFormData({
        lifeStageId: "",
        prefix: "",
        suffix: "",
        isActive: true,
      });
    }
    setIsDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setIsDialogOpen(false);
    setEditingDetail(null);
    setFormData({
      lifeStageId: "",
      prefix: "",
      suffix: "",
      isActive: true,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.lifeStageId || !formData.prefix.trim() || !formData.suffix.trim()) {
      toast({
        title: "Validation Error",
        description: "Life stage, prefix, and suffix are required",
        variant: "destructive",
      });
      return;
    }

    try {
      setIsSaving(true);
      let response;

      const submitData = {
        ...formData,
        lifeStageId: parseInt(formData.lifeStageId),
      };

      if (editingDetail) {
        response = await api.updateLifeStageDetail(editingDetail.id, submitData);
      } else {
        response = await api.createLifeStageDetail(submitData);
      }

      if (response.success) {
        toast({
          title: "Success",
          description: `Life stage detail ${editingDetail ? "updated" : "created"} successfully`,
        });
        handleCloseDialog();
        fetchDetails();
      } else {
        toast({
          title: "Error",
          description: response.error || "Failed to save life stage detail",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Error saving life stage detail:", error);
      toast({
        title: "Error",
        description: "Failed to save life stage detail",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleToggleStatus = async (detailId: number, currentStatus: boolean) => {
    try {
      const response = await api.toggleLifeStageDetailStatus(detailId, !currentStatus);
      
      if (response.success) {
        toast({
          title: "Success",
          description: `Life stage detail ${!currentStatus ? "activated" : "deactivated"} successfully`,
        });
        fetchDetails();
      } else {
        toast({
          title: "Error",
          description: "Failed to update life stage detail status",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Error toggling life stage detail status:", error);
      toast({
        title: "Error",
        description: "Failed to update life stage detail status",
        variant: "destructive",
      });
    }
  };

  const handleDeleteClick = (detailId: number) => {
    setDetailToDelete(detailId);
    setIsDeleteDialogOpen(true);
  };

  const handleDelete = async () => {
    if (!detailToDelete) return;

    try {
      const response = await api.deleteLifeStageDetail(detailToDelete);
      
      if (response.success) {
        toast({
          title: "Success",
          description: "Life stage detail deleted successfully",
        });
        setIsDeleteDialogOpen(false);
        setDetailToDelete(null);
        fetchDetails();
      } else {
        toast({
          title: "Error",
          description: "Failed to delete life stage detail",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Error deleting life stage detail:", error);
      toast({
        title: "Error",
        description: "Failed to delete life stage detail",
        variant: "destructive",
      });
    }
  };

  const filteredDetails = details.filter((detail) =>
    detail.lifeStageName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    detail.prefix.toLowerCase().includes(searchQuery.toLowerCase()) ||
    detail.suffix.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const activeDetails = details.filter((d) => d.isActive).length;
  const inactiveDetails = details.filter((d) => !d.isActive).length;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-2xl font-bold flex items-center gap-2">
                <FileText className="h-6 w-6 text-blue-500" />
                Life Stage Details Management
              </CardTitle>
              <CardDescription>Manage detailed information for each life stage</CardDescription>
            </div>
            <Button onClick={() => handleOpenDialog()} className="gap-2">
              <Plus className="h-4 w-4" />
              Add Detail
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {/* Search */}
          <div className="mb-6">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search life stage details..."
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
                    <TableHead>Life Stage</TableHead>
                    <TableHead>Prefix</TableHead>
                    <TableHead>Suffix</TableHead>
                    <TableHead className="w-[100px]">Status</TableHead>
                    <TableHead className="w-[150px]">Created</TableHead>
                    <TableHead className="w-[120px] text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredDetails.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8 text-gray-500">
                        No life stage details found
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredDetails.map((detail) => (
                      <TableRow key={detail.id}>
                        <TableCell>
                          <Badge variant="outline" className="bg-blue-50">
                            {detail.lifeStageName}
                          </Badge>
                        </TableCell>
                        <TableCell className="font-medium">
                          {detail.prefix}
                        </TableCell>
                        <TableCell className="text-gray-600">
                          {detail.suffix}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Switch
                              checked={detail.isActive}
                              onCheckedChange={() => handleToggleStatus(detail.id, detail.isActive)}
                            />
                            <span className="text-sm">
                              {detail.isActive ? (
                                <Badge className="bg-green-500">Active</Badge>
                              ) : (
                                <Badge variant="secondary">Inactive</Badge>
                              )}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell className="text-sm text-gray-500">
                          {detail.insertedAt
                            ? new Date(detail.insertedAt).toLocaleDateString()
                            : "-"}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-2">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleOpenDialog(detail)}
                            >
                              <Pencil className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleDeleteClick(detail.id)}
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
                <div className="text-2xl font-bold">{details.length}</div>
                <p className="text-sm text-gray-500">Total Details</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="text-2xl font-bold text-green-600">{activeDetails}</div>
                <p className="text-sm text-gray-500">Active</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="text-2xl font-bold text-gray-400">{inactiveDetails}</div>
                <p className="text-sm text-gray-500">Inactive</p>
              </CardContent>
            </Card>
          </div>
        </CardContent>
      </Card>

      {/* Create/Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editingDetail ? "Edit Life Stage Detail" : "Create New Life Stage Detail"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit}>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="lifeStageId">
                  Life Stage <span className="text-red-500">*</span>
                </Label>
                <Select
                  value={formData.lifeStageId}
                  onValueChange={(value) => setFormData({ ...formData, lifeStageId: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select a life stage" />
                  </SelectTrigger>
                  <SelectContent>
                    {lifeStages.map((ls) => (
                      <SelectItem key={ls.id} value={ls.id.toString()}>
                        {ls.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="prefix">
                    Prefix <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="prefix"
                    value={formData.prefix}
                    onChange={(e) => setFormData({ ...formData, prefix: e.target.value })}
                    placeholder="e.g., We are"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="suffix">
                    Suffix <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="suffix"
                    value={formData.suffix}
                    onChange={(e) => setFormData({ ...formData, suffix: e.target.value })}
                    placeholder="e.g., learning to..."
                    required
                  />
                </div>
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
                {editingDetail ? "Update" : "Create"}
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
              This will delete the life stage detail. This action cannot be undone.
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

export default LifeStageDetailsManagement;

