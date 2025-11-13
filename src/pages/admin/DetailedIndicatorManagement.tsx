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
import { Plus, Pencil, Trash2, Search, Loader2, Target } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import api from "@/services/api";

interface DetailedIndicator {
  id: number;
  lifeStageId: number;
  lifeStageName: string;
  lifeStageDetailsId: number;
  indicatorId: number;
  indicatorName: string;
  signalling: string;
  sustaining: string;
  strengths: string;
  isActive: boolean;
  insertedAt: string | null;
  updatedAt: string | null;
}

interface DropdownOption {
  id: number;
  name: string;
}

const DetailedIndicatorManagement = () => {
  const [detailedIndicators, setDetailedIndicators] = useState<DetailedIndicator[]>([]);
  const [lifeStages, setLifeStages] = useState<DropdownOption[]>([]);
  const [lifeStageDetails, setLifeStageDetails] = useState<DropdownOption[]>([]);
  const [indicators, setIndicators] = useState<DropdownOption[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [editingIndicator, setEditingIndicator] = useState<DetailedIndicator | null>(null);
  const [indicatorToDelete, setIndicatorToDelete] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [formData, setFormData] = useState({
    lifeStageId: "",
    lifeStageDetailsId: "",
    indicatorId: "",
    signalling: "",
    sustaining: "",
    strengths: "",
    isActive: true,
  });
  const { toast } = useToast();

  useEffect(() => {
    fetchDetailedIndicators();
    fetchLifeStages();
    fetchLifeStageDetails();
    fetchIndicators();
  }, []);

  const fetchDetailedIndicators = async () => {
    try {
      setIsLoading(true);
      const response = await api.getDetailedIndicators();
      if (response.success) {
        setDetailedIndicators(response.data);
      } else {
        toast({
          title: "Error",
          description: "Failed to fetch detailed indicators",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Error fetching detailed indicators:", error);
      toast({
        title: "Error",
        description: "Failed to fetch detailed indicators",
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

  const fetchLifeStageDetails = async () => {
    try {
      const response = await api.getLifeStageDetailsDropdown();
      if (response.success) {
        setLifeStageDetails(response.data);
      }
    } catch (error) {
      console.error("Error fetching life stage details:", error);
    }
  };

  const fetchIndicators = async () => {
    try {
      const response = await api.getIndicatorsDropdown();
      if (response.success) {
        setIndicators(response.data);
      }
    } catch (error) {
      console.error("Error fetching indicators:", error);
    }
  };

  const handleOpenDialog = (indicator?: DetailedIndicator) => {
    if (indicator) {
      setEditingIndicator(indicator);
      setFormData({
        lifeStageId: indicator.lifeStageId.toString(),
        lifeStageDetailsId: indicator.lifeStageDetailsId.toString(),
        indicatorId: indicator.indicatorId.toString(),
        signalling: indicator.signalling || "",
        sustaining: indicator.sustaining || "",
        strengths: indicator.strengths || "",
        isActive: indicator.isActive,
      });
    } else {
      setEditingIndicator(null);
      setFormData({
        lifeStageId: "",
        lifeStageDetailsId: "",
        indicatorId: "",
        signalling: "",
        sustaining: "",
        strengths: "",
        isActive: true,
      });
    }
    setIsDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setIsDialogOpen(false);
    setEditingIndicator(null);
    setFormData({
      lifeStageId: "",
      lifeStageDetailsId: "",
      indicatorId: "",
      signalling: "",
      sustaining: "",
      strengths: "",
      isActive: true,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.lifeStageId || !formData.lifeStageDetailsId || !formData.indicatorId) {
      toast({
        title: "Validation Error",
        description: "Life stage, life stage details, and indicator are required",
        variant: "destructive",
      });
      return;
    }

    try {
      setIsSaving(true);
      let response;

      const submitData = {
        lifeStageId: parseInt(formData.lifeStageId),
        lifeStageDetailsId: parseInt(formData.lifeStageDetailsId),
        indicatorId: parseInt(formData.indicatorId),
        signalling: formData.signalling,
        sustaining: formData.sustaining,
        strengths: formData.strengths,
        isActive: formData.isActive,
      };

      if (editingIndicator) {
        response = await api.updateDetailedIndicator(editingIndicator.id, submitData);
      } else {
        response = await api.createDetailedIndicator(submitData);
      }

      if (response.success) {
        toast({
          title: "Success",
          description: `Detailed indicator ${editingIndicator ? "updated" : "created"} successfully`,
        });
        handleCloseDialog();
        fetchDetailedIndicators();
      } else {
        toast({
          title: "Error",
          description: response.error || "Failed to save detailed indicator",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Error saving detailed indicator:", error);
      toast({
        title: "Error",
        description: "Failed to save detailed indicator",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleToggleStatus = async (indicatorId: number, currentStatus: boolean) => {
    try {
      const response = await api.toggleDetailedIndicatorStatus(indicatorId, !currentStatus);
      
      if (response.success) {
        toast({
          title: "Success",
          description: `Detailed indicator ${!currentStatus ? "activated" : "deactivated"} successfully`,
        });
        fetchDetailedIndicators();
      } else {
        toast({
          title: "Error",
          description: "Failed to update detailed indicator status",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Error toggling detailed indicator status:", error);
      toast({
        title: "Error",
        description: "Failed to update detailed indicator status",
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
      const response = await api.deleteDetailedIndicator(indicatorToDelete);
      
      if (response.success) {
        toast({
          title: "Success",
          description: "Detailed indicator deleted successfully",
        });
        setIsDeleteDialogOpen(false);
        setIndicatorToDelete(null);
        fetchDetailedIndicators();
      } else {
        toast({
          title: "Error",
          description: "Failed to delete detailed indicator",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Error deleting detailed indicator:", error);
      toast({
        title: "Error",
        description: "Failed to delete detailed indicator",
        variant: "destructive",
      });
    }
  };

  const filteredIndicators = detailedIndicators.filter((ind) =>
    ind.lifeStageName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    ind.indicatorName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    ind.signalling.toLowerCase().includes(searchQuery.toLowerCase()) ||
    ind.sustaining.toLowerCase().includes(searchQuery.toLowerCase()) ||
    ind.strengths.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const activeIndicators = detailedIndicators.filter((i) => i.isActive).length;
  const inactiveIndicators = detailedIndicators.filter((i) => !i.isActive).length;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-2xl font-bold flex items-center gap-2">
                <Target className="h-6 w-6 text-blue-500" />
                Detailed Indicators Management
              </CardTitle>
              <CardDescription>Manage detailed indicators with weights and thresholds</CardDescription>
            </div>
            <Button onClick={() => handleOpenDialog()} className="gap-2">
              <Plus className="h-4 w-4" />
              Add Detailed Indicator
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {/* Search */}
          <div className="mb-6">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search detailed indicators..."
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
                    <TableHead>Indicator</TableHead>
                    <TableHead>Signalling</TableHead>
                    <TableHead>Sustaining</TableHead>
                    <TableHead>Strengths</TableHead>
                    <TableHead className="w-[100px]">Status</TableHead>
                    <TableHead className="w-[120px] text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredIndicators.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-8 text-gray-500">
                        No detailed indicators found
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredIndicators.map((indicator) => (
                      <TableRow key={indicator.id}>
                        <TableCell>
                          <Badge variant="outline" className="bg-blue-50">
                            {indicator.lifeStageName}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className="bg-green-50">
                            {indicator.indicatorName}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-gray-600 max-w-[200px] truncate">
                          {indicator.signalling || "-"}
                        </TableCell>
                        <TableCell className="text-gray-600 max-w-[200px] truncate">
                          {indicator.sustaining || "-"}
                        </TableCell>
                        <TableCell className="text-gray-600 max-w-[200px] truncate">
                          {indicator.strengths || "-"}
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
          <div className="mt-6 grid grid-cols-3 gap-4">
            <Card>
              <CardContent className="pt-6">
                <div className="text-2xl font-bold">{detailedIndicators.length}</div>
                <p className="text-sm text-gray-500">Total Detailed Indicators</p>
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
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editingIndicator ? "Edit Detailed Indicator" : "Create New Detailed Indicator"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit}>
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4">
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
                <div className="space-y-2">
                  <Label htmlFor="lifeStageDetailsId">
                    Life Stage Details <span className="text-red-500">*</span>
                  </Label>
                  <Select
                    value={formData.lifeStageDetailsId}
                    onValueChange={(value) => setFormData({ ...formData, lifeStageDetailsId: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select life stage details" />
                    </SelectTrigger>
                    <SelectContent>
                      {lifeStageDetails.map((lsd) => (
                        <SelectItem key={lsd.id} value={lsd.id.toString()}>
                          {lsd.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="indicatorId">
                  Indicator <span className="text-red-500">*</span>
                </Label>
                <Select
                  value={formData.indicatorId}
                  onValueChange={(value) => setFormData({ ...formData, indicatorId: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select an indicator" />
                  </SelectTrigger>
                  <SelectContent>
                    {indicators.map((ind) => (
                      <SelectItem key={ind.id} value={ind.id.toString()}>
                        {ind.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="signalling">Signalling</Label>
                <Textarea
                  id="signalling"
                  value={formData.signalling}
                  onChange={(e) => setFormData({ ...formData, signalling: e.target.value })}
                  placeholder="Enter signalling information"
                  rows={2}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="sustaining">Sustaining</Label>
                <Textarea
                  id="sustaining"
                  value={formData.sustaining}
                  onChange={(e) => setFormData({ ...formData, sustaining: e.target.value })}
                  placeholder="Enter sustaining information"
                  rows={2}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="strengths">Strengths</Label>
                <Textarea
                  id="strengths"
                  value={formData.strengths}
                  onChange={(e) => setFormData({ ...formData, strengths: e.target.value })}
                  placeholder="Enter strengths information"
                  rows={2}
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
              This will delete the detailed indicator. This action cannot be undone.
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

export default DetailedIndicatorManagement;

