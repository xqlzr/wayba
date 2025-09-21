import { X, BarChart3, Settings, MessageSquare, Users, UserCheck, Trophy, AlertTriangle, Bot, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";

type Section = 'overview' | 'bot-config' | 'embeds' | 'members' | 'verification' | 'leveling' | 'warnings';

interface SidebarProps {
  activeSection: Section;
  setActiveSection: (section: Section) => void;
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
  user: any;
}

export default function Sidebar({ activeSection, setActiveSection, sidebarOpen, setSidebarOpen, user }: SidebarProps) {
  const [, setLocation] = useLocation();

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      setLocation('/');
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  const navItems = [
    { id: 'overview' as Section, label: 'Overview', icon: BarChart3, testId: 'nav-overview' },
    { id: 'bot-config' as Section, label: 'Bot Configuration', icon: Settings, testId: 'nav-bot-config' },
    { id: 'embeds' as Section, label: 'Embed Messages', icon: MessageSquare, testId: 'nav-embeds' },
    { id: 'members' as Section, label: 'Member Management', icon: Users, testId: 'nav-members' },
    { id: 'verification' as Section, label: 'Roblox Verification', icon: UserCheck, testId: 'nav-verification' },
    { id: 'leveling' as Section, label: 'Leveling System', icon: Trophy, testId: 'nav-leveling' },
    { id: 'warnings' as Section, label: 'Warning System', icon: AlertTriangle, testId: 'nav-warnings' },
  ];

  return (
    <aside 
      className={`fixed top-0 left-0 z-50 w-64 h-screen bg-card border-r border-border sidebar-transition transform ${
        sidebarOpen ? 'translate-x-0' : '-translate-x-full'
      } lg:translate-x-0`}
      data-testid="sidebar"
    >
      <div className="flex items-center justify-between h-16 px-6 border-b border-border">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
            <Bot className="text-primary-foreground" size={16} />
          </div>
          <span className="text-lg font-semibold">XLZR Dashboard</span>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden"
          data-testid="button-close-sidebar"
        >
          <X size={20} />
        </Button>
      </div>
      
      <nav className="flex-1 px-4 py-6 space-y-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeSection === item.id;
          
          return (
            <button
              key={item.id}
              onClick={() => {
                setActiveSection(item.id);
                if (window.innerWidth < 1024) {
                  setSidebarOpen(false);
                }
              }}
              className={`w-full flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors ${
                isActive 
                  ? 'nav-item-active' 
                  : 'nav-item-inactive'
              }`}
              data-testid={item.testId}
            >
              <Icon size={20} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>
      
      <div className="p-4 border-t border-border">
        <div className="flex items-center space-x-3 p-3 bg-secondary/30 rounded-lg">
          <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-xs text-primary-foreground">
            {user?.username?.[0]?.toUpperCase() || 'U'}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-foreground truncate" data-testid="text-username">
              {user?.username || 'Discord User'}
            </p>
            <p className="text-xs text-muted-foreground truncate" data-testid="text-discriminator">
              #{user?.discriminator || '0000'}
            </p>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleLogout}
            className="text-muted-foreground hover:text-foreground"
            data-testid="button-logout"
          >
            <LogOut size={16} />
          </Button>
        </div>
      </div>
    </aside>
  );
}
