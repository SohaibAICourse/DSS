import { useEffect, useMemo, useRef, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { HelpCircle, Loader2, FileText } from "lucide-react";
import api from "@/services/api";
import { useToast } from "@/hooks/use-toast";

interface LifeStageOption { id: number; name: string }

const ReflectionQuestions = () => {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [lifeStages, setLifeStages] = useState<LifeStageOption[]>([]);

  // Section 1 - Personal Details
  const [details, setDetails] = useState({
    applicantName: "",
    supporterName: "",
    connectorName: "",
    lifeStageId: "",
    dateOfBirth: "",
    applicationDate: "",
    myStory: "",
  });

  // Section 2 - Questionairs
  const [whereNow, setWhereNow] = useState({
    enterDetails: "",
  });

  // Section 3 - Reflection Questions (independent/with support)
  const [independentPlans, setIndependentPlans] = useState<string[]>(["", "", ""]);
  const [withSupportPlans, setWithSupportPlans] = useState<string[]>(["", "", ""]);

  // Section 4 - It's important that you know
  const [importantChecks, setImportantChecks] = useState<boolean[]>([false, false, false, false, false]);

  // Slider state for step transition (Section 1 -> Section 2)
  const [activeStep, setActiveStep] = useState<1 | 2 | 3>(1);
  const [touchStartX, setTouchStartX] = useState<number | null>(null);
  const [touchDelta, setTouchDelta] = useState(0);

  // Basic swipe support (no external libs)
  const onTouchStart = (e: any) => {
    setTouchStartX(e.touches[0]?.clientX ?? null);
    setTouchDelta(0);
  };
  const onTouchMove = (e: any) => {
    if (touchStartX !== null) {
      setTouchDelta((e.touches[0]?.clientX ?? 0) - touchStartX);
    }
  };
  const onTouchEnd = () => {
    if (Math.abs(touchDelta) > 60) {
      if (touchDelta < 0 && activeStep < 3) setActiveStep(activeStep === 1 ? 2 : 3);
      if (touchDelta > 0 && activeStep > 1) setActiveStep(activeStep === 3 ? 2 : 1);
    }
    setTouchStartX(null);
    setTouchDelta(0);
  };

  // Touch capability detection
  const [isTouch, setIsTouch] = useState(false);
  useEffect(() => {
    try {
      setIsTouch(("ontouchstart" in window) || ((navigator as any).maxTouchPoints ?? 0) > 0);
    } catch {
      setIsTouch(false);
    }
  }, []);

  // Autofocus refs for first field of each slide
  const step1Ref = useRef<HTMLInputElement | null>(null);
  const step2Ref = useRef<HTMLTextAreaElement | null>(null);
  const step3Ref = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    const t = setTimeout(() => {
      if (activeStep === 1) step1Ref.current?.focus();
      else if (activeStep === 2) step2Ref.current?.focus();
      else step3Ref.current?.focus();
    }, 300);
    return () => clearTimeout(t);
  }, [activeStep]);

  useEffect(() => {
    const loadLifeStages = async () => {
      try {
        const res = await api.getLifeStagesDropdown();
        const data = res?.data ?? [];
        const normalized: LifeStageOption[] = Array.isArray(data)
          ? data.map((d: any) => ({ id: d.id ?? d.LifeStage_ID ?? d.value, name: d.name ?? d.label ?? d.lifeStageName ?? d.Life_Stage }))
          : [];
        setLifeStages(normalized.filter((x) => x.id && x.name));
      } catch (e) {
        // non-blocking
      }
    };
    loadLifeStages();
  }, []);

  const planOptions = useMemo(() => (
    [
      { value: "no-plan", label: "No Plan" },
      { value: "basic-plan", label: "Basic Plan" },


      { value: "comprehensive-plan", label: "Comprehensive Plan" },
    ]
  ), []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      toast({ title: "Saved", description: "Reflection Questions saved locally." });
    }, 600);
  };

  const handleClear = () => {
    setDetails({ applicantName: "", supporterName: "", connectorName: "", lifeStageId: "", dateOfBirth: "", applicationDate: "", myStory: "" });
    setWhereNow({ enterDetails: "" });
    setIndependentPlans(["", "", ""]);
    setWithSupportPlans(["", "", ""]);
    setImportantChecks([false, false, false, false, false]);
  };


	  // Translate percentage for the slider track based on activeStep (1..3)
	  const stepOffsetPct = -100 * (activeStep - 1);

  return (
    <div className="max-w-7xl mx-auto p-6 animate-in fade-in duration-500">
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Top step indicator + progress */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Step {activeStep} of 3</span>
            <span>{activeStep === 1 ? "Personal Details" : activeStep === 2 ? "Questionairs" : "Required Support Assistance"}</span>
          </div>
          <div className="h-2 bg-muted rounded overflow-hidden">
            <div className="h-2 bg-primary rounded transition-all duration-500" style={{ width: `${(activeStep - 1) * 50}%` }} />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
          <aside className="md:col-span-3">
            <nav className="space-y-2">
              <button type="button" className={`w-full text-left px-3 py-2 rounded-md border ${activeStep===1?'border-primary text-primary bg-primary/5':'border-muted-foreground/20 text-muted-foreground hover:bg-muted/50'}`} onClick={()=>setActiveStep(1)}>Personal Details</button>
              <button type="button" className={`w-full text-left px-3 py-2 rounded-md border ${activeStep===2?'border-primary text-primary bg-primary/5':'border-muted-foreground/20 text-muted-foreground hover:bg-muted/50'}`} onClick={()=>setActiveStep(2)}>Questionairs</button>
              <button type="button" className={`w-full text-left px-3 py-2 rounded-md border ${activeStep===3?'border-primary text-primary bg-primary/5':'border-muted-foreground/20 text-muted-foreground hover:bg-muted/50'}`} onClick={()=>setActiveStep(3)}>Required Support Assistance</button>
            </nav>
            <div className="mt-6 space-y-2">
              <Button type="button" variant="outline" className="w-full" onClick={handleClear}>Clear</Button>
              <Button type="submit" disabled={loading} className="w-full">
                {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />} Save
              </Button>
            </div>

          </aside>
          <div className="md:col-span-9 relative overflow-hidden">
            <div
              className={`${touchStartX === null ? "transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]" : "transition-none"} flex`}
              style={{ transform: `translateX(calc(${stepOffsetPct}% + ${touchStartX !== null ? touchDelta : 0}px))` }}
              onTouchStart={isTouch ? onTouchStart : undefined}
              onTouchMove={isTouch ? onTouchMove : undefined}
              onTouchEnd={isTouch ? onTouchEnd : undefined}
            >
            <div className="w-full flex-shrink-0 pr-2">
              {/* Section 1 - Personal Details */}
              <Card className="border-2 border-primary/30 shadow-lg">
                <CardHeader className="bg-gradient-to-r from-primary/10 via-primary/5 to-transparent">
                  <CardTitle className="text-2xl text-primary">Personal Details</CardTitle>
                  {/*<CardDescription>Section 1</CardDescription>*/}
                </CardHeader>
                <CardContent className="pt-6">
                  <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                    {/* Left: fields */}
                    <div className="lg:col-span-3 space-y-4">
                      <div className="space-y-2">
                        <Label>Applicant Name</Label>
                        <Input ref={step1Ref} value={details.applicantName} onChange={(e) => setDetails({ ...details, applicantName: e.target.value })} />
                      </div>
                      <div className="space-y-2">
                        <Label>Supporter Name</Label>
                        <Input value={details.supporterName} onChange={(e) => setDetails({ ...details, supporterName: e.target.value })} />
                      </div>
                      <div className="space-y-2">
                        <Label>Connector Name</Label>
                        <Input value={details.connectorName} onChange={(e) => setDetails({ ...details, connectorName: e.target.value })} />
                      </div>
                      <div className="space-y-2">
                        <Label>Life Stage</Label>
                        <Select value={details.lifeStageId} onValueChange={(v) => setDetails({ ...details, lifeStageId: v })}>
                          <SelectTrigger>
                            <SelectValue placeholder="Select life stage" />
                          </SelectTrigger>
                          <SelectContent>
                            {lifeStages.map((ls) => (
                              <SelectItem key={ls.id} value={String(ls.id)}>{ls.name}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label>Date of Birth</Label>
                          <Input type="date" value={details.dateOfBirth} onChange={(e) => setDetails({ ...details, dateOfBirth: e.target.value })} />
                        </div>
                        <div className="space-y-2">
                          <Label>Application Date</Label>
                          <Input type="date" value={details.applicationDate} onChange={(e) => setDetails({ ...details, applicationDate: e.target.value })} />
                        </div>
                      </div>
                    </div>

                    {/* Right: My Good Life Story / Aspirations */}
                    <div className="lg:col-span-2">
                      <Card className="bg-accent/20 border-accent">
                        <CardHeader className="pb-2">
                          <CardTitle className="text-base flex items-center gap-2"><FileText className="h-5 w-5" /> My Good Life Story / My Aspirations</CardTitle>
                        </CardHeader>
                        <CardContent>
                          <Textarea value={details.myStory} onChange={(e) => setDetails({ ...details, myStory: e.target.value })} className="min-h-[340px]" placeholder="Write here..." />
                        </CardContent>
                      </Card>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <div className="mt-4 flex items-center justify-end">
                <Button type="button" onClick={() => setActiveStep(2)}>Next</Button>
              </div>
            </div>

            <div className="w-full flex-shrink-0 pl-2">
              {/* Section 2 - Questionairs */}
              <Card className="border-2 border-secondary/30 shadow-lg">
                <CardHeader className="bg-gradient-to-r from-secondary/10 via-secondary/5 to-transparent">
                  <CardTitle className="text-2xl">Questionairs</CardTitle>
                </CardHeader>
                <CardContent className="pt-6 space-y-6">
                  
                  {/* Reflection Questions */}
                  <div className="mt-4 p-6 bg-accent/10 rounded-lg border-2 border-accent/30 space-y-6">
                    <h3 className="text-xl font-semibold mb-2">Reflection Questions</h3>

                    {/* Independently of Support */}
                    <div className="space-y-4 p-4 bg-background/50 rounded-lg border">
                      <h4 className="font-medium">Independently of Support</h4>
                      {[0,1,2].map((i) => (
                        <div key={i} className="flex items-center gap-3 flex-nowrap">
                          <span className="text-sm text-muted-foreground shrink-0 whitespace-nowrap">I have</span>
                          <div className="flex-[0_1_20%] max-w-[30%] min-w-[180px]">
                            <Select value={independentPlans[i]} onValueChange={(v) => setIndependentPlans((prev) => prev.map((p, idx) => idx===i? v : p))}>
                              <SelectTrigger className="w-full">
                                <SelectValue placeholder="Select plan" />
                              </SelectTrigger>
                              <SelectContent>
                                {planOptions.map((o) => (<SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>))}
                              </SelectContent>
                            </Select>
                          </div>
                          <span className="text-sm text-muted-foreground flex-1 min-w-0 whitespace-nowrap overflow-hidden text-ellipsis">plan for retirement</span>
                          <HelpCircle className="h-5 w-5 text-primary shrink-0" />
                        </div>
                      ))}
                    </div>

                    {/* With Support */}
                    <div className="space-y-4 p-4 bg-background/50 rounded-lg border">
                      <h4 className="font-medium">With Support</h4>
                      {[0,1,2].map((i) => (
                        <div key={i} className="flex items-center gap-3 flex-nowrap">
                          <span className="text-sm text-muted-foreground shrink-0 whitespace-nowrap">I have</span>
                          <div className="flex-[0_1_20%] max-w-[30%] min-w-[180px]">
                            <Select value={withSupportPlans[i]} onValueChange={(v) => setWithSupportPlans((prev) => prev.map((p, idx) => idx===i? v : p))}>
                              <SelectTrigger className="w-full">
                                <SelectValue placeholder="Select plan" />
                              </SelectTrigger>
                              <SelectContent>
                                {planOptions.map((o) => (<SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>))}
                              </SelectContent>
                            </Select>
                          </div>
                          <span className="text-sm text-muted-foreground flex-1 min-w-0 whitespace-nowrap overflow-hidden text-ellipsis">plan for retirement</span>

                        </div>
                      ))}
                    </div>

                    {/* Enter Details */}
                  <div className="space-y-2">
                    <Label>Enter Details</Label>
                    <Textarea ref={step2Ref} value={whereNow.enterDetails} onChange={(e) => setWhereNow({ ...whereNow, enterDetails: e.target.value })} className="min-h-[120px] w-full" />
                  </div>

                  </div>


                </CardContent>
              </Card>


            </div>
            <div className="w-full flex-shrink-0 pl-2">
              {/* Section 3 - Required Support Assistance */}
              <Card className="border-2 border-primary/30 shadow-lg">
                <CardHeader className="bg-gradient-to-r from-primary/10 via-primary/5 to-transparent">
                  <CardTitle className="text-2xl">Required Support Assistance</CardTitle>
                </CardHeader>
                <CardContent className="pt-6">
                  <div className="p-6 bg-primary/10 rounded-lg border-2 border-primary/30">
                    <h3 className="text-xl font-semibold mb-2">It's Important That You Know</h3>
                    <div className="space-y-4">
                      {importantChecks.map((checked, i) => (
                        <div key={i} className="flex items-center gap-3 p-3 bg-background/50 rounded-lg">
                          <Checkbox ref={i===0 ? (step3Ref as any) : undefined} checked={checked} onCheckedChange={(c) => setImportantChecks((prev) => prev.map((v, idx) => idx===i? Boolean(c) : v))} id={`imp_${i}`} />
                          <Label htmlFor={`imp_${i}`} className="flex-1">I require Support to manage my balance</Label>
                        </div>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>


            </div>

          </div>
        </div>
        </div>

      </form>
    </div>
  );
};

export default ReflectionQuestions;

