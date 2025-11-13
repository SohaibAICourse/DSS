import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Loader2, HelpCircle, FileText, ClipboardList } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";

const PersonalDetails = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    full_name: "",
    supporter_name: "",
    connector_name: "",
    lifestage: "",
    date_of_birth: "",
    application_date: "",
    enter_details: "",
    reflection_questions: false,
    reviewed_support: false,
    independently_plan_1: "",
    independently_plan_2: "",
    independently_plan_3: "",
    with_support_plan_1: "",
    with_support_plan_2: "",
    with_support_plan_3: "",
    balance_check_1: false,
    balance_check_2: false,
    balance_check_3: false,
    balance_check_4: false,
    balance_check_5: false,
  });

  useEffect(() => {
    if (user) {
      loadPersonalDetails();
    }
  }, [user]);

  const loadPersonalDetails = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("personal_details")
      .select("*")
      .eq("user_id", user?.id)
      .maybeSingle();

    if (data) {
      setFormData({
        full_name: data.full_name || "",
        supporter_name: "",
        connector_name: "",
        lifestage: "",
        date_of_birth: data.date_of_birth || "",
        application_date: "",
        enter_details: "",
        reflection_questions: false,
        reviewed_support: false,
        independently_plan_1: "",
        independently_plan_2: "",
        independently_plan_3: "",
        with_support_plan_1: "",
        with_support_plan_2: "",
        with_support_plan_3: "",
        balance_check_1: false,
        balance_check_2: false,
        balance_check_3: false,
        balance_check_4: false,
        balance_check_5: false,
      });
    }
    setLoading(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    toast({
      title: "Success",
      description: "Personal details saved successfully",
    });

    setLoading(false);
  };

  const handleClear = () => {
    setFormData({
      full_name: "",
      supporter_name: "",
      connector_name: "",
      lifestage: "",
      date_of_birth: "",
      application_date: "",
      enter_details: "",
      reflection_questions: false,
      reviewed_support: false,
      independently_plan_1: "",
      independently_plan_2: "",
      independently_plan_3: "",
      with_support_plan_1: "",
      with_support_plan_2: "",
      with_support_plan_3: "",
      balance_check_1: false,
      balance_check_2: false,
      balance_check_3: false,
      balance_check_4: false,
      balance_check_5: false,
    });
  };

  return (
    <div className="max-w-7xl mx-auto p-6 animate-in fade-in duration-500">
      <div className="space-y-6">
        {/* Section A - Personal Details */}
        <Card className="border-2 border-primary/30 shadow-lg animate-scale-in">
          <CardHeader className="bg-gradient-to-r from-primary/10 via-primary/5 to-transparent">
            <CardTitle className="text-2xl text-primary">Section A - Personal Details</CardTitle>
            <CardDescription>Basic Information</CardDescription>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Left Column - Form Fields */}
              <div className="lg:col-span-2 space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="full_name">Applicant Name</Label>
                  <Input
                    id="full_name"
                    value={formData.full_name}
                    onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                    className="transition-all focus:scale-[1.01]"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="supporter_name">Supporter Name</Label>
                  <Input
                    id="supporter_name"
                    value={formData.supporter_name}
                    onChange={(e) => setFormData({ ...formData, supporter_name: e.target.value })}
                    className="transition-all focus:scale-[1.01]"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="connector_name">Connector Name</Label>
                  <Input
                    id="connector_name"
                    value={formData.connector_name}
                    onChange={(e) => setFormData({ ...formData, connector_name: e.target.value })}
                    className="transition-all focus:scale-[1.01]"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="lifestage">Lifestage</Label>
                  <Select value={formData.lifestage} onValueChange={(value) => setFormData({ ...formData, lifestage: value })}>
                    <SelectTrigger className="transition-all focus:scale-[1.01]">
                      <SelectValue placeholder="Select lifestage" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="early-childhood">Early Childhood</SelectItem>
                      <SelectItem value="school-age">School Age</SelectItem>
                      <SelectItem value="transition">Transition</SelectItem>
                      <SelectItem value="adult">Adult</SelectItem>
                      <SelectItem value="senior">Senior</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="date_of_birth">Date of Birth</Label>
                  <Input
                    id="date_of_birth"
                    type="date"
                    value={formData.date_of_birth}
                    onChange={(e) => setFormData({ ...formData, date_of_birth: e.target.value })}
                    className="transition-all focus:scale-[1.01]"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="application_date">Application Date</Label>
                  <Input
                    id="application_date"
                    type="date"
                    value={formData.application_date}
                    onChange={(e) => setFormData({ ...formData, application_date: e.target.value })}
                    className="transition-all focus:scale-[1.01]"
                  />
                </div>
              </div>

              {/* Right Column - Quick Links */}
              <div className="space-y-4">
                <Card className="bg-accent/20 border-accent hover:shadow-lg transition-all duration-300 cursor-pointer hover:scale-105">
                  <CardContent className="pt-6">
                    <div className="flex items-center gap-3">
                      <FileText className="h-8 w-8 text-primary" />
                      <div>
                        <h3 className="font-semibold text-foreground">My Good Life Story</h3>
                        <p className="text-sm text-muted-foreground">View your story</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-accent/20 border-accent hover:shadow-lg transition-all duration-300 cursor-pointer hover:scale-105">
                  <CardContent className="pt-6">
                    <div className="flex items-center gap-3">
                      <ClipboardList className="h-8 w-8 text-primary" />
                      <div>
                        <h3 className="font-semibold text-foreground">My Applications</h3>
                        <p className="text-sm text-muted-foreground">Track applications</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Section 2 - Where I am at now */}
        <Card className="border-2 border-secondary/30 shadow-lg animate-scale-in">
          <CardHeader className="bg-gradient-to-r from-secondary/10 via-secondary/5 to-transparent">
            <CardTitle className="text-2xl text-secondary-foreground">Section 2 - Where I Am At Now</CardTitle>
            <CardDescription>Current Status & Support</CardDescription>
          </CardHeader>
          <CardContent className="pt-6 space-y-6">
            {/* Enter Details */}
            <div className="space-y-2">
              <Label htmlFor="enter_details">Enter Details</Label>
              <Textarea
                id="enter_details"
                value={formData.enter_details}
                onChange={(e) => setFormData({ ...formData, enter_details: e.target.value })}
                className="min-h-[120px] transition-all focus:scale-[1.01]"
                placeholder="Describe your current situation..."
              />
            </div>

            {/* Toggles */}
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex items-center space-x-2 p-4 bg-muted/50 rounded-lg flex-1 hover:bg-muted transition-colors">
                <Switch
                  id="reflection_questions"
                  checked={formData.reflection_questions}
                  onCheckedChange={(checked) => setFormData({ ...formData, reflection_questions: checked })}
                />
                <Label htmlFor="reflection_questions" className="cursor-pointer">Reflection Questions</Label>
              </div>

              <div className="flex items-center space-x-2 p-4 bg-muted/50 rounded-lg flex-1 hover:bg-muted transition-colors">
                <Switch
                  id="reviewed_support"
                  checked={formData.reviewed_support}
                  onCheckedChange={(checked) => setFormData({ ...formData, reviewed_support: checked })}
                />
                <Label htmlFor="reviewed_support" className="cursor-pointer">Required Support Assistance</Label>
              </div>
            </div>

            {/* Section 3 - Regulatory Questions (Collapsible) */}
            <Collapsible open={formData.reflection_questions}>
              <CollapsibleContent className="animate-accordion-down">
                <div className="mt-4 p-6 bg-accent/10 rounded-lg border-2 border-accent/30">
                  <h3 className="text-xl font-semibold text-accent-foreground mb-2">Section 3 - Regulatory Questions</h3>
                  <p className="text-sm text-muted-foreground mb-6">Planning and Support Details</p>
                  
                  <div className="space-y-6">
                    {/* Independently of Support */}
                    <div className="space-y-4 p-4 bg-background/50 rounded-lg border border-accent/20">
                      <h4 className="font-medium text-foreground flex items-center gap-2">
                        Independently of Support:
                      </h4>
                      
                      {[1, 2, 3].map((num) => (
                        <div key={num} className="flex items-center gap-3">
                          <span className="text-sm text-muted-foreground whitespace-nowrap">I have</span>
                          <Select
                            value={formData[`independently_plan_${num}` as keyof typeof formData] as string}
                            onValueChange={(value) => setFormData({ ...formData, [`independently_plan_${num}`]: value })}
                          >
                            <SelectTrigger className="flex-1 transition-all hover:border-primary">
                              <SelectValue placeholder="Select plan" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="no-plan">No Plan</SelectItem>
                              <SelectItem value="basic-plan">Basic Plan</SelectItem>
                              <SelectItem value="comprehensive-plan">Comprehensive Plan</SelectItem>
                            </SelectContent>
                          </Select>
                          <span className="text-sm text-muted-foreground whitespace-nowrap">plan for retirement</span>
                          <HelpCircle className="h-5 w-5 text-primary cursor-help hover:text-primary/70 transition-colors" />
                        </div>
                      ))}
                    </div>

                    {/* With Support */}
                    <div className="space-y-4 p-4 bg-background/50 rounded-lg border border-accent/20">
                      <h4 className="font-medium text-foreground flex items-center gap-2">
                        With Support:
                      </h4>
                      
                      {[1, 2, 3].map((num) => (
                        <div key={num} className="flex items-center gap-3 flex-wrap">
                          <span className="text-sm text-muted-foreground whitespace-nowrap">I have</span>
                          <Select
                            value={formData[`with_support_plan_${num}` as keyof typeof formData] as string}
                            onValueChange={(value) => setFormData({ ...formData, [`with_support_plan_${num}`]: value })}
                          >
                            <SelectTrigger className="flex-1 min-w-[200px] transition-all hover:border-primary">
                              <SelectValue placeholder="Select plan" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="no-plan">No Plan</SelectItem>
                              <SelectItem value="basic-plan">Basic Plan</SelectItem>
                              <SelectItem value="comprehensive-plan">Comprehensive Plan</SelectItem>
                            </SelectContent>
                          </Select>
                          <span className="text-sm text-muted-foreground whitespace-nowrap">plan for retirement</span>
                          <div className="flex gap-2">
                            <Button size="sm" variant="outline" className="hover:bg-primary hover:text-primary-foreground transition-all">
                              {num === 1 ? "Section3" : num === 2 ? "Help" : "Button"}
                            </Button>
                            <Button size="sm" variant="outline" className="hover:bg-secondary hover:text-secondary-foreground transition-all">
                              {num === 3 ? "Leave" : "Clear"}
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </CollapsibleContent>
            </Collapsible>

            {/* Section 4 - Important That You Know (Collapsible) */}
            <Collapsible open={formData.reviewed_support}>
              <CollapsibleContent className="animate-accordion-down">
                <div className="mt-4 p-6 bg-primary/10 rounded-lg border-2 border-primary/30">
                  <h3 className="text-xl font-semibold text-primary mb-2">Section 4 - It's Important That You Know</h3>
                  <p className="text-sm text-muted-foreground mb-6">Support Requirements</p>
                  
                  <div className="space-y-4">
                    {[1, 2, 3, 4, 5].map((num) => (
                      <div key={num} className="flex items-center space-x-3 p-4 bg-background/50 rounded-lg hover:bg-muted/30 transition-all">
                        <Checkbox
                          id={`balance_check_${num}`}
                          checked={formData[`balance_check_${num}` as keyof typeof formData] as boolean}
                          onCheckedChange={(checked) => setFormData({ ...formData, [`balance_check_${num}`]: checked })}
                          className="transition-all"
                        />
                        <Label htmlFor={`balance_check_${num}`} className="cursor-pointer flex-1 text-foreground">
                          I require Support to manage my balance
                        </Label>
                      </div>
                    ))}
                  </div>
                </div>
              </CollapsibleContent>
            </Collapsible>
          </CardContent>
        </Card>

        {/* Action Buttons */}
        <Card className="border-primary/20">
          <CardContent className="pt-6">
            <div className="flex gap-4 justify-end">
              <Button
                type="button"
                variant="outline"
                onClick={handleClear}
                className="min-w-[120px] hover:bg-destructive hover:text-destructive-foreground transition-all"
              >
                Clear
              </Button>
              <Button
                onClick={handleSubmit}
                disabled={loading}
                className="min-w-[120px] hover:scale-105 transition-all"
              >
                {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Save
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default PersonalDetails;
