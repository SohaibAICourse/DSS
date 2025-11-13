import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Plus, Pencil, Trash2, Search, Loader2, BarChart3, TrendingUp, Target, Activity } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import api from "@/services/api";

interface Indicator {
  id: number;
  indicatorName: string;
  isActive: boolean;
  insertedAt: string | null;
  updatedAt: string | null;
}

const IndicatorManagement = () => {
  const [indicators, setIndicators] = useState<Indicator[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [editingIndicator, setEditingIndicator] = useState<Indicator | null>(null);
  const [indicatorToDelete, setIndicatorToDelete] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [formData, setFormData] = useState({
    indicatorName: "",
    isActive: true,
  });
  const { toast } = useToast();

  // Chart icons for indicators
  const indicatorIcons = [
    <BarChart3 className="h-5 w-5 text-blue-500" />,
    <TrendingUp className="h-5 w-5 text-green-500" />,
    <Target className="h-5 w-5 text-purple-500" />,
    <Activity className="h-5 w-5 text-orange-500" />,
  ];

  const getIndicatorIcon = (index: number) => {
    return indicatorIcons[index % indicatorIcons.length];
  };

  useEffect(() => {
    fetchIndicators();
  }, []);

  const fetchIndicators = async () => {
    try {
      setIsLoading(true);
      const response = await api.getIndicators();
      if (response.success) {
        setIndicators(response.data as Indicator[]);
      } else {
        toast({
          title: "Error",
          description: "Failed to fetch indicators",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Error fetching indicators:", error);
      toast({
        title: "Error",
        description: "Failed to fetch indicators",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleOpenDialog = (indicator?: Indicator) => {
    if (indicator) {
      setEditingIndicator(indicator);
      setFormData({
        indicatorName: indicator.indicatorName,
        isActive: indicator.isActive,
      });
    } else {
      setEditingIndicator(null);
      setFormData({
        indicatorName: "",
        isActive: true,
      });
    }
    setIsDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setIsDialogOpen(false);
    setEditingIndicator(null);
    setFormData({
      indicatorName: "",
      isActive: true,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.indicatorName.trim()) {
      toast({
        title: "Validation Error",
        description: "Indicator name is required",
        variant: "destructive",
      });
      return;
    }

    try {
      setIsSaving(true);
      let response;

      if (editingIndicator) {
        response = await api.updateIndicator(editingIndicator.id, formData);
      } else {
        response = await api.createIndicator(formData);
      }

      if (response.success) {
        toast({
          title: "Success",
          description: `Indicator ${editingIndicator ? "updated" : "created"} successfully`,
        });
        handleCloseDialog();
        fetchIndicators();
      } else {
        toast({
          title: "Error",
          description: response.error || "Failed to save indicator",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Error saving indicator:", error);
      toast({
        title: "Error",
        description: "Failed to save indicator",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleToggleStatus = async (indicatorId: number, currentStatus: boolean) => {
    try {
      const response = await api.toggleIndicatorStatus(indicatorId, !currentStatus);
      
      if (response.success) {
        toast({
          title: "Success",
          description: `Indicator ${!currentStatus ? "activated" : "deactivated"} successfully`,
        });
        fetchIndicators();
      } else {
        toast({
          title: "Error",
          description: "Failed to update indicator status",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Error toggling indicator status:", error);
      toast({
        title: "Error",
        description: "Failed to update indicator status",
        variant: "destructive",
      });
    }
  };

  const handleDeleteClick = (indicatorId: number) => {
    setIndicatorToDelete(indicatorId);
    setIsDeleteDialogOpen(true);
  };

  const handleDelete = async () => {
    if (!indicatorToDelete) return;

    try {
      const response = await api.deleteIndicator(indicatorToDelete);
      
      if (response.success) {
        toast({
          title: "Success",
          description: "Indicator deleted successfully",
        });
        setIsDeleteDialogOpen(false);
        setIndicatorToDelete(null);
        fetchIndicators();
      } else {
        toast({
          title: "Error",
          description: "Failed to delete indicator",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Error deleting indicator:", error);
      toast({
        title: "Error",
        description: "Failed to delete indicator",
        variant: "destructive",
      });
    }
  };

  const filteredIndicators = indicators.filter((ind) =>
    ind.indicatorName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const activeIndicators = indicators.filter((i) => i.isActive).length;
  const inactiveIndicators = indicators.filter((i) => !i.isActive).length;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-2xl font-bold flex items-center gap-2">
                <BarChart3 className="h-6 w-6 text-blue-500" />
                Indicators Management
              </CardTitle>
              <CardDescription>Manage performance indicators and metrics</CardDescription>
            </div>
            <Button onClick={() => handleOpenDialog()} className="gap-2">
              <Plus className="h-4 w-4" />
              Add Indicator
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {/* Search */}
          <div className="mb-6">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search indicators..."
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
                    <TableHead>Indicator Name</TableHead>
                    <TableHead className="w-[100px]">Status</TableHead>
                    <TableHead className="w-[150px]">Created</TableHead>
                    <TableHead className="w-[120px] text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredIndicators.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center py-8 text-gray-500">
                        No indicators found
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredIndicators.map((indicator, index) => (
                      <TableRow key={indicator.id}>
                        <TableCell>
                          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-50 to-purple-50 flex items-center justify-center">
                            {getIndicatorIcon(index)}
                          </div>
                        </TableCell>
                        <TableCell className="font-medium">
                          {indicator.indicatorName}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Switch
                              checked={indicator.isActive}
                              onCheckedChange={() => handleToggleStatus(indicator.id, indicator.isActive)}
                            />
                            <span className="text-sm">
                              {indicator.isActive ? (
                                <Badge className="bg-green-500">Active</Badge>
                              ) : (
                                <Badge variant="secondary">Inactive</Badge>
                              )}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell className="text-sm text-gray-500">
                          {indicator.insertedAt
                            ? new Date(indicator.insertedAt).toLocaleDateString()
                            : "-"}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-2">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleOpenDialog(indicator)}
                            >
                              <Pencil className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleDeleteClick(indicator.id)}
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
          <div className="mt-6 grid grid-cols-4 gap-4">
            <Card>
              <CardContent className="pt-6">
                <div className="text-2xl font-bold">{indicators.length}</div>
                <p className="text-sm text-gray-500">Total Indicators</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="text-2xl font-bold text-green-600">{activeIndicators}</div>
                <p className="text-sm text-gray-500">Active</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="text-2xl font-bold text-gray-400">{inactiveIndicators}</div>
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
            <DialogTitle>{editingIndicator ? "Edit Indicator" : "Create New Indicator"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit}>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="indicatorName">
                  Indicator Name <span className="text-red-500">*</span>
                </Label>
                <Input
                  id="indicatorName"
                  value={formData.indicatorName}
                  onChange={(e) => setFormData({ ...formData, indicatorName: e.target.value })}
                  placeholder="Enter indicator name"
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
                {editingIndicator ? "Update" : "Create"}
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
              This will delete the indicator. This action cannot be undone.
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

export default IndicatorManagement;

