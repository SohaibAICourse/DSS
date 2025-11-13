import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, Calendar, TrendingUp, TrendingDown, Activity, FileText, Database, ArrowUpRight } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { LineChart, Line, AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";

export default function Dashboard() {
  const { user } = useAuth();

  const { data: stats } = useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: async () => {
      const [personalDetails, attributionForms, indicators, lifeStages] = await Promise.all([
        supabase.from('personal_details').select('id', { count: 'exact', head: true }),
        supabase.from('attribution_forms').select('id', { count: 'exact', head: true }),
        supabase.from('indicators').select('id', { count: 'exact', head: true }),
        supabase.from('life_stages').select('id', { count: 'exact', head: true }),
      ]);
      
      return {
        clients: personalDetails.count || 0,
        forms: attributionForms.count || 0,
        indicators: indicators.count || 0,
        lifeStages: lifeStages.count || 0,
      };
    },
  });

  // Dummy data for charts
  const weeklyData = [
    { day: "Mon", clients: 12, forms: 8, indicators: 15 },
    { day: "Tue", clients: 19, forms: 12, indicators: 22 },
    { day: "Wed", clients: 15, forms: 10, indicators: 18 },
    { day: "Thu", clients: 25, forms: 18, indicators: 30 },
    { day: "Fri", clients: 22, forms: 15, indicators: 28 },
    { day: "Sat", clients: 18, forms: 11, indicators: 20 },
    { day: "Sun", clients: 14, forms: 9, indicators: 16 },
  ];

  const statusData = [
    { name: "Completed", value: 45, color: "hsl(var(--primary))" },
    { name: "In Progress", value: 30, color: "hsl(var(--accent))" },
    { name: "Pending", value: 15, color: "hsl(var(--muted))" },
    { name: "Rejected", value: 10, color: "hsl(var(--destructive))" },
  ];

  const recentActivities = [
    { action: "New client registered", user: "John Doe", time: "2 hours ago", type: "user" },
    { action: "Form submitted", user: "Jane Smith", time: "3 hours ago", type: "form" },
    { action: "Indicator updated", user: "Admin", time: "5 hours ago", type: "update" },
    { action: "Life stage created", user: "Admin", time: "1 day ago", type: "create" },
    { action: "Report generated", user: "System", time: "1 day ago", type: "system" },
  ];

  const statCards = [
    {
      title: "Total Clients",
      value: stats?.clients || 127,
      change: "+15.4%",
      icon: Users,
      trend: "up",
      description: "vs last month",
      gradient: "from-blue-500 to-blue-600",
    },
    {
      title: "Active Forms",
      value: stats?.forms || 89,
      change: "+4.9%",
      icon: FileText,
      trend: "up",
      description: "vs last month",
      gradient: "from-purple-500 to-purple-600",
    },
    {
      title: "Total Indicators",
      value: stats?.indicators || 45,
      change: "+12.14%",
      icon: Activity,
      trend: "up",
      description: "vs last month",
      gradient: "from-emerald-500 to-emerald-600",
    },
    {
      title: "Life Stages",
      value: stats?.lifeStages || 12,
      change: "+8.13%",
      icon: Database,
      trend: "up",
      description: "vs last month",
      gradient: "from-amber-500 to-amber-600",
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20 p-4 md:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between animate-fade-in">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent">
              Welcome back, {user?.email?.split('@')[0] || 'User'} 👋
            </h1>
            <p className="text-muted-foreground mt-2">Here's what's happening with your platform today</p>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid gap-4 md:gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 animate-scale-in">
          {statCards.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <Card 
                key={stat.title} 
                className="relative overflow-hidden border-0 shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <div className={`absolute inset-0 bg-gradient-to-br ${stat.gradient} opacity-10`}></div>
                <CardContent className="p-6 relative">
                  <div className="flex items-start justify-between mb-4">
                    <div className={`p-3 rounded-xl bg-gradient-to-br ${stat.gradient} shadow-lg`}>
                      <Icon className="h-6 w-6 text-white" />
                    </div>
                    <span className={`text-sm font-semibold flex items-center gap-1 px-2 py-1 rounded-full ${
                      stat.trend === 'up' ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'
                    }`}>
                      {stat.trend === 'up' ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
                      {stat.change}
                    </span>
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm font-medium text-muted-foreground">{stat.title}</p>
                    <h2 className="text-3xl font-bold text-foreground">{stat.value.toLocaleString()}</h2>
                    <p className="text-xs text-muted-foreground">{stat.description}</p>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Charts Row */}
        <div className="grid gap-6 md:grid-cols-2">
          <Card className="border-0 shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="h-5 w-5 text-primary" />
                Weekly Activity
              </CardTitle>
              <CardDescription>Overview of the past 7 days</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={weeklyData}>
                  <defs>
                    <linearGradient id="colorClients" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.8}/>
                      <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="day" stroke="hsl(var(--muted-foreground))" />
                  <YAxis stroke="hsl(var(--muted-foreground))" />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'hsl(var(--card))', 
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px'
                    }} 
                  />
                  <Area type="monotone" dataKey="clients" stroke="hsl(var(--primary))" fillOpacity={1} fill="url(#colorClients)" />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Database className="h-5 w-5 text-primary" />
                Form Status Distribution
              </CardTitle>
              <CardDescription>Current status breakdown</CardDescription>
            </CardHeader>
            <CardContent className="flex items-center justify-center">
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={statusData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={(entry) => `${entry.name}: ${entry.value}%`}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {statusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Performance Chart */}
        <Card className="border-0 shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-primary" />
              Performance Metrics
            </CardTitle>
            <CardDescription>Clients, Forms, and Indicators trend</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={350}>
              <LineChart data={weeklyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="day" stroke="hsl(var(--muted-foreground))" />
                <YAxis stroke="hsl(var(--muted-foreground))" />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'hsl(var(--card))', 
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px'
                  }} 
                />
                <Legend />
                <Line type="monotone" dataKey="clients" stroke="hsl(var(--primary))" strokeWidth={2} dot={{ r: 4 }} />
                <Line type="monotone" dataKey="forms" stroke="hsl(var(--accent))" strokeWidth={2} dot={{ r: 4 }} />
                <Line type="monotone" dataKey="indicators" stroke="hsl(var(--secondary))" strokeWidth={2} dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Bottom Section */}
        <div className="grid gap-6 md:grid-cols-3">
          <Card className="border-0 shadow-lg md:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="h-5 w-5 text-primary" />
                Recent Activity
              </CardTitle>
              <CardDescription>Latest actions in the system</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {recentActivities.map((activity, index) => (
                <div key={index} className="flex items-center gap-4 p-3 rounded-lg hover:bg-muted/50 transition-colors">
                  <div className={`w-2 h-2 rounded-full ${
                    activity.type === 'user' ? 'bg-blue-500' :
                    activity.type === 'form' ? 'bg-purple-500' :
                    activity.type === 'update' ? 'bg-emerald-500' :
                    activity.type === 'create' ? 'bg-amber-500' : 'bg-gray-500'
                  }`}></div>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-foreground">{activity.action}</p>
                    <p className="text-xs text-muted-foreground">{activity.user}</p>
                  </div>
                  <span className="text-xs text-muted-foreground">{activity.time}</span>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg bg-gradient-to-br from-primary/10 via-accent/10 to-primary/10">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ArrowUpRight className="h-5 w-5 text-primary" />
                Quick Actions
              </CardTitle>
              <CardDescription>Common tasks</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <button className="w-full text-left p-3 rounded-lg bg-card hover:bg-accent transition-all duration-200 hover:shadow-md border border-border">
                <div className="font-medium text-foreground">Manage Indicators</div>
                <div className="text-sm text-muted-foreground">Configure indicators</div>
              </button>
              <button className="w-full text-left p-3 rounded-lg bg-card hover:bg-accent transition-all duration-200 hover:shadow-md border border-border">
                <div className="font-medium text-foreground">Life Stages</div>
                <div className="text-sm text-muted-foreground">Manage life stages</div>
              </button>
              <button className="w-full text-left p-3 rounded-lg bg-card hover:bg-accent transition-all duration-200 hover:shadow-md border border-border">
                <div className="font-medium text-foreground">Review Forms</div>
                <div className="text-sm text-muted-foreground">Check submissions</div>
              </button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
