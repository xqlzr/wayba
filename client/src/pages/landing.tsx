import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Bot, UserCheck, Trophy, MessageSquare, AlertTriangle, DoorOpen, Settings } from "lucide-react";
import { useLocation } from "wouter";

export default function Landing() {
  const [, setLocation] = useLocation();

  const handleDiscordLogin = () => {
    window.location.href = '/api/auth/discord';
  };

  const handleAddToServer = () => {
    window.open('https://discord.com/api/oauth2/authorize?client_id=YOUR_BOT_ID&permissions=8&scope=bot', '_blank');
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Navigation Header */}
      <nav className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                <Bot className="text-primary-foreground text-sm" size={16} />
              </div>
              <span className="text-xl font-bold">XLZR Bot</span>
            </div>
            <div className="flex items-center space-x-4">
              <a href="#features" className="text-muted-foreground hover:text-foreground transition-colors">Features</a>
              <a href="#about" className="text-muted-foreground hover:text-foreground transition-colors">About</a>
              <Button 
                onClick={handleDiscordLogin} 
                className="bg-primary hover:bg-primary/90 text-primary-foreground"
                data-testid="button-discord-login"
              >
                <span className="mr-2">🚀</span>
                Login with Discord
              </Button>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-20 pb-16 px-4">
        <div className="max-w-6xl mx-auto text-center">
          <div className="gradient-border w-24 h-24 mx-auto mb-8">
            <div className="w-full h-full flex items-center justify-center">
              <Bot className="text-4xl text-primary" size={48} />
            </div>
          </div>
          <h1 className="text-5xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-primary via-discord-blurple to-primary bg-clip-text text-transparent">
            XLZR Discord Bot
          </h1>
          <p className="text-xl text-muted-foreground mb-8 max-w-3xl mx-auto">
            Advanced Discord server management with Roblox verification, leveling system, custom embeds, and comprehensive member management tools.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Button 
              onClick={handleDiscordLogin}
              size="lg"
              className="bg-primary hover:bg-primary/90 text-primary-foreground px-8 py-4 text-lg font-semibold shadow-lg hover:shadow-xl"
              data-testid="button-main-login"
            >
              <span className="mr-3">🚀</span>
              Login with Discord
            </Button>
            <Button 
              onClick={handleAddToServer}
              variant="secondary"
              size="lg" 
              className="bg-secondary hover:bg-secondary/90 text-secondary-foreground px-8 py-4 text-lg font-semibold"
              data-testid="button-add-server"
            >
              <span className="mr-3">➕</span>
              Add to Server
            </Button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 px-4">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-12">Powerful Features</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            <Card className="bg-card border border-border card-hover" data-testid="card-feature-verification">
              <CardContent className="p-6">
                <div className="w-12 h-12 bg-primary bg-opacity-20 rounded-lg flex items-center justify-center mb-4">
                  <UserCheck className="text-primary" size={24} />
                </div>
                <h3 className="text-xl font-semibold mb-3">Roblox Verification</h3>
                <p className="text-muted-foreground">Automatically verify Roblox usernames, update Discord nicknames, and assign roles based on configurable keywords.</p>
              </CardContent>
            </Card>

            <Card className="bg-card border border-border card-hover" data-testid="card-feature-leveling">
              <CardContent className="p-6">
                <div className="w-12 h-12 bg-discord-green/20 rounded-lg flex items-center justify-center mb-4">
                  <Trophy className="text-discord-green" size={24} />
                </div>
                <h3 className="text-xl font-semibold mb-3">Leveling System</h3>
                <p className="text-muted-foreground">Track member activity with XP and levels. Configure rewards and role assignments for active community members.</p>
              </CardContent>
            </Card>

            <Card className="bg-card border border-border card-hover" data-testid="card-feature-embeds">
              <CardContent className="p-6">
                <div className="w-12 h-12 bg-discord-yellow/20 rounded-lg flex items-center justify-center mb-4">
                  <MessageSquare className="text-discord-yellow" size={24} />
                </div>
                <h3 className="text-xl font-semibold mb-3">Custom Embeds</h3>
                <p className="text-muted-foreground">Create, edit, and manage rich embed messages with custom colors, media, and links through the dashboard.</p>
              </CardContent>
            </Card>

            <Card className="bg-card border border-border card-hover" data-testid="card-feature-warnings">
              <CardContent className="p-6">
                <div className="w-12 h-12 bg-discord-red/20 rounded-lg flex items-center justify-center mb-4">
                  <AlertTriangle className="text-discord-red" size={24} />
                </div>
                <h3 className="text-xl font-semibold mb-3">Warning System</h3>
                <p className="text-muted-foreground">Issue and track member warnings with detailed logging and automatic moderation actions.</p>
              </CardContent>
            </Card>

            <Card className="bg-card border border-border card-hover" data-testid="card-feature-welcome">
              <CardContent className="p-6">
                <div className="w-12 h-12 bg-primary bg-opacity-20 rounded-lg flex items-center justify-center mb-4">
                  <DoorOpen className="text-primary" size={24} />
                </div>
                <h3 className="text-xl font-semibold mb-3">Welcome Messages</h3>
                <p className="text-muted-foreground">Customizable welcome and goodbye messages with embed support and media attachments.</p>
              </CardContent>
            </Card>

            <Card className="bg-card border border-border card-hover" data-testid="card-feature-channels">
              <CardContent className="p-6">
                <div className="w-12 h-12 bg-secondary/40 rounded-lg flex items-center justify-center mb-4">
                  <Settings className="text-foreground" size={24} />
                </div>
                <h3 className="text-xl font-semibold mb-3">Channel Management</h3>
                <p className="text-muted-foreground">Configure channel types for command-only, media-only, or chat-only restrictions with easy dashboard controls.</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>
    </div>
  );
}
