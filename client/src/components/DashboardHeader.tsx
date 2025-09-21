import { Menu, Save } from "lucide-react";
import { Button } from "@/components/ui/button";

type Section = 'overview' | 'bot-config' | 'embeds' | 'members' | 'verification' | 'leveling' | 'warnings';

interface DashboardHeaderProps {
  activeSection: Section;
  setSidebarOpen: (open: boolean) => void;
}

const sectionTitles: Record<Section, string> = {
  'overview': 'Dashboard Overview',
  'bot-config': 'Bot Configuration',
  'embeds': 'Embed Messages',
  'members': 'Member Management',
  'verification': 'Roblox Verification',
  'leveling': 'Leveling System',
  'warnings': 'Warning System'
};

export default function DashboardHeader({ activeSection, setSidebarOpen }: DashboardHeaderProps) {
  return (
    <header className="bg-card/50 backdrop-blur-sm border-b border-border sticky top-0 z-30">
      <div className="flex items-center justify-between h-16 px-6">
        <div className="flex items-center space-x-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden"
            data-testid="button-menu"
          >
            <Menu size={20} />
          </Button>
          <h1 className="text-xl font-semibold" data-testid="text-page-title">
            {sectionTitles[activeSection]}
          </h1>
        </div>
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2 bg-secondary/50 px-3 py-1 rounded-full">
            <div className="status-indicator status-online w-2 h-2" data-testid="status-bot-online"></div>
            <span className="text-sm text-muted-foreground">Bot Online</span>
          </div>
          <Button 
            className="bg-primary hover:bg-primary/90 text-primary-foreground"
            data-testid="button-save-changes"
          >
            <Save size={16} className="mr-2" />
            Save Changes
          </Button>
        </div>
      </div>
    </header>
  );
}
