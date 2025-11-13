import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "@/hooks/use-toast";
import { Edit, Trash2, Search, Loader2, FileText, CheckCircle, XCircle, Clock } from "lucide-react";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";

interface AttributionForm {
  id: string;
  user_id: string | null;
  allocation_amount: number | null;
  allocation_date: string | null;
  allocation_bracket: string | null;
  status: string | null;
  notes: string | null;
  created_at: string;
}

export default function AttributionFormsManagement() {
  const [searchTerm, setSearchTerm] = useState("");
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [editingForm, setEditingForm] = useState<AttributionForm | null>(null);
  const [formData, setFormData] = useState({
    allocation_amount: "",
    allocation_bracket: "",
    status: "pending",
    notes: "",
  });
  const queryClient = useQueryClient();

  const { data: forms, isLoading } = useQuery({
    queryKey: ["attribution-forms"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("attribution_forms")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as AttributionForm[];
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: any }) => {
      const { error } = await supabase.from("attribution_forms").update(data).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["attribution-forms"] });
      setIsEditOpen(false);
      setEditingForm(null);
      toast({ title: "Success", description: "Form updated successfully" });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("attribution_forms").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["attribution-forms"] });
      setDeleteId(null);
      toast({ title: "Success", description: "Form deleted successfully" });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const filteredForms = forms?.filter((form) =>
    form.status?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    form.allocation_bracket?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleEdit = () => {
    if (editingForm) {
      updateMutation.mutate({
        id: editingForm.id,
        data: {
          allocation_amount: formData.allocation_amount ? parseFloat(formData.allocation_amount) : null,
          allocation_bracket: formData.allocation_bracket || null,
          status: formData.status,
          notes: formData.notes || null,
        },
      });
    }
  };

  const openEditDialog = (form: AttributionForm) => {
    setEditingForm(form);
    setFormData({
      allocation_amount: form.allocation_amount?.toString() || "",
      allocation_bracket: form.allocation_bracket || "",
      status: form.status || "pending",
      notes: form.notes || "",
    });
    setIsEditOpen(true);
  };

  const getStatusBadge = (status: string | null) => {
    const statusMap = {
      pending: { icon: Clock, color: "bg-amber-100 text-amber-700 border-amber-200" },
      approved: { icon: CheckCircle, color: "bg-emerald-100 text-emerald-700 border-emerald-200" },
      rejected: { icon: XCircle, color: "bg-red-100 text-red-700 border-red-200" },
    };
    const config = statusMap[status as keyof typeof statusMap] || statusMap.pending;
    const Icon = config.icon;
    return (
      <Badge variant="outline" className={`${config.color} border`}>
        <Icon className="h-3 w-3 mr-1" />
        {status || "pending"}
      </Badge>
    );
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
            Attribution Forms Management
          </h1>
          <p className="text-muted-foreground mt-1">Review and manage attribution forms</p>
        </div>
      </div>

      <Card className="border-0 shadow-lg">
        <CardHeader>
          <div className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-primary" />
            <CardTitle>Forms List</CardTitle>
          </div>
          <CardDescription>View and manage all attribution forms</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="mb-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by status or bracket..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : (
            <div className="rounded-lg border">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/50">
                    <TableHead className="font-semibold">Status</TableHead>
                    <TableHead className="font-semibold">Amount</TableHead>
                    <TableHead className="font-semibold">Bracket</TableHead>
                    <TableHead className="font-semibold">Date</TableHead>
                    <TableHead className="font-semibold">Notes</TableHead>
                    <TableHead className="text-right font-semibold">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredForms?.map((form) => (
                    <TableRow key={form.id} className="hover:bg-muted/30 transition-colors">
                      <TableCell>{getStatusBadge(form.status)}</TableCell>
                      <TableCell className="font-medium">
                        {form.allocation_amount ? `$${form.allocation_amount.toLocaleString()}` : "-"}
                      </TableCell>
                      <TableCell>{form.allocation_bracket || "-"}</TableCell>
                      <TableCell className="text-muted-foreground">
                        {form.allocation_date ? new Date(form.allocation_date).toLocaleDateString() : "-"}
                      </TableCell>
                      <TableCell className="text-muted-foreground max-w-xs truncate">
                        {form.notes || "-"}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => openEditDialog(form)}
                            className="hover:bg-primary/10 hover:text-primary"
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setDeleteId(form.id)}
                            className="hover:bg-destructive/10 hover:text-destructive"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                  {filteredForms?.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                        No forms found
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Edit Attribution Form</DialogTitle>
            <DialogDescription>Update form details and status</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="edit-amount">Allocation Amount</Label>
              <Input
                id="edit-amount"
                type="number"
                value={formData.allocation_amount}
                onChange={(e) => setFormData({ ...formData, allocation_amount: e.target.value })}
                placeholder="Enter amount"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-bracket">Allocation Bracket</Label>
              <Input
                id="edit-bracket"
                value={formData.allocation_bracket}
                onChange={(e) => setFormData({ ...formData, allocation_bracket: e.target.value })}
                placeholder="Enter bracket"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-status">Status</Label>
              <Select value={formData.status} onValueChange={(value) => setFormData({ ...formData, status: value })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="approved">Approved</SelectItem>
                  <SelectItem value="rejected">Rejected</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-notes">Notes</Label>
              <Textarea
                id="edit-notes"
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                placeholder="Enter notes"
                rows={3}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditOpen(false)}>Cancel</Button>
            <Button onClick={handleEdit} disabled={updateMutation.isPending}>
              {updateMutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Update
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete this form. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteId && deleteMutation.mutate(deleteId)}
              className="bg-destructive hover:bg-destructive/90"
            >
              {deleteMutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
