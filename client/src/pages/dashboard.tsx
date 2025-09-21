import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useIsMobile } from "@/hooks/use-mobile";
import Sidebar from "@/components/Sidebar";
import DashboardHeader from "@/components/DashboardHeader";
import StatsCards from "@/components/StatsCards";
import RecentActivity from "@/components/RecentActivity";
import EmbedEditor from "@/components/EmbedEditor";
import MemberTable from "@/components/MemberTable";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useLocation } from "wouter";

type Section = 'overview' | 'bot-config' | 'embeds' | 'members' | 'verification' | 'leveling' | 'warnings';

export default function Dashboard() {
  const [activeSection, setActiveSection] = useState<Section>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [, setLocation] = useLocation();
  const isMobile = useIsMobile();

  // Check if user is authenticated
  const { data: user, isLoading, error } = useQuery({
    queryKey: ['/api/auth/user'],
    retry: false,
  });

  // Redirect to landing if not authenticated
  if (error && !isLoading) {
    setLocation('/');
    return null;
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  const guildId = "mock-guild-id"; // In real app, this would come from URL or user selection

  const renderSection = () => {
    switch (activeSection) {
      case 'overview':
        return (
          <div className="space-y-6">
            <StatsCards guildId={guildId} />
            <RecentActivity guildId={guildId} />
          </div>
        );
      case 'bot-config':
        return <BotConfigSection guildId={guildId} />;
      case 'embeds':
        return <EmbedEditor guildId={guildId} />;
      case 'members':
        return <MemberTable guildId={guildId} />;
      case 'verification':
        return <VerificationSection guildId={guildId} />;
      case 'leveling':
        return <LevelingSection guildId={guildId} />;
      case 'warnings':
        return <WarningsSection guildId={guildId} />;
      default:
        return <div>Section not implemented</div>;
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Mobile Overlay */}
      {isMobile && sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
          data-testid="overlay-mobile"
        />
      )}
      
      {/* Sidebar */}
      <Sidebar 
        activeSection={activeSection}
        setActiveSection={setActiveSection}
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
        user={user}
      />

      {/* Main Content */}
      <main className="lg:ml-64 min-h-screen">
        <DashboardHeader 
          activeSection={activeSection}
          setSidebarOpen={setSidebarOpen}
        />

        <div className="p-6">
          {renderSection()}
        </div>
      </main>
    </div>
  );
}

function BotConfigSection({ guildId }: { guildId: string }) {
  return (
    <div className="space-y-6">
      <Card data-testid="card-bot-settings">
        <CardHeader>
          <CardTitle>Bot Settings</CardTitle>
        </CardHeader>
        <CardContent className="grid md:grid-cols-2 gap-6">
          <div>
            <Label htmlFor="prefix">Command Prefix</Label>
            <Input id="prefix" defaultValue="!" data-testid="input-prefix" />
          </div>
          <div>
            <Label htmlFor="default-role">Default Role for New Members</Label>
            <Select defaultValue="member" data-testid="select-default-role">
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="member">@Member</SelectItem>
                <SelectItem value="newcomer">@Newcomer</SelectItem>
                <SelectItem value="none">None</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <Card data-testid="card-channel-config">
        <CardHeader>
          <CardTitle>Channel Configuration</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between p-4 bg-secondary/30 rounded-lg">
            <div>
              <p className="font-medium">#general</p>
              <p className="text-sm text-muted-foreground">General chat channel</p>
            </div>
            <Select defaultValue="chatonly" data-testid="select-channel-general">
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="chatonly">Chat Only</SelectItem>
                <SelectItem value="commandonly">Command Only</SelectItem>
                <SelectItem value="mediaonly">Media Only</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex items-center justify-between p-4 bg-secondary/30 rounded-lg">
            <div>
              <p className="font-medium">#commands</p>
              <p className="text-sm text-muted-foreground">Bot commands channel</p>
            </div>
            <Select defaultValue="commandonly" data-testid="select-channel-commands">
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="commandonly">Command Only</SelectItem>
                <SelectItem value="chatonly">Chat Only</SelectItem>
                <SelectItem value="mediaonly">Media Only</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function VerificationSection({ guildId }: { guildId: string }) {
  return (
    <Card data-testid="card-verification">
      <CardHeader>
        <CardTitle>Roblox Verification Settings</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-muted-foreground">Configure Roblox verification settings here...</p>
        {/* TODO: Implement verification configuration */}
      </CardContent>
    </Card>
  );
}

function LevelingSection({ guildId }: { guildId: string }) {
  return (
    <Card data-testid="card-leveling">
      <CardHeader>
        <CardTitle>Leveling System Configuration</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-muted-foreground">Configure XP rates and level rewards here...</p>
        {/* TODO: Implement leveling configuration */}
      </CardContent>
    </Card>
  );
}

function WarningsSection({ guildId }: { guildId: string }) {
  return (
    <Card data-testid="card-warnings">
      <CardHeader>
        <CardTitle>Warning System Settings</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-muted-foreground">Configure warning thresholds and actions here...</p>
        {/* TODO: Implement warning system configuration */}
      </CardContent>
    </Card>
  );
}
