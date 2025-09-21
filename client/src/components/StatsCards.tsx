import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Users, Eye, MessageCircle, AlertTriangle } from "lucide-react";

interface StatsCardsProps {
  guildId: string;
}

export default function StatsCards({ guildId }: StatsCardsProps) {
  const { data: stats, isLoading } = useQuery({
    queryKey: ['/api/guilds', guildId, 'stats'],
  });

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[...Array(4)].map((_, i) => (
          <Card key={i} className="animate-pulse">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <div className="h-4 bg-muted rounded w-20 mb-2"></div>
                  <div className="h-8 bg-muted rounded w-16"></div>
                </div>
                <div className="w-12 h-12 bg-muted rounded-lg"></div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  const statCards = [
    {
      title: "Total Members",
      value: stats?.totalMembers || 0,
      icon: Users,
      color: "bg-primary bg-opacity-20",
      iconColor: "text-primary",
      testId: "stat-total-members"
    },
    {
      title: "Active Users",
      value: stats?.activeUsers || 0,
      icon: Eye,
      color: "bg-discord-green/20",
      iconColor: "text-discord-green",
      testId: "stat-active-users"
    },
    {
      title: "Messages Today",
      value: stats?.messagesTotal || 0,
      icon: MessageCircle,
      color: "bg-discord-yellow/20",
      iconColor: "text-discord-yellow",
      testId: "stat-messages-today"
    },
    {
      title: "Active Warnings",
      value: stats?.activeWarnings || 0,
      icon: AlertTriangle,
      color: "bg-discord-red/20",
      iconColor: "text-discord-red",
      testId: "stat-active-warnings"
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {statCards.map((stat) => {
        const Icon = stat.icon;
        return (
          <Card key={stat.title} data-testid={stat.testId}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-muted-foreground text-sm">{stat.title}</p>
                  <p className={`text-2xl font-bold ${stat.title === 'Active Warnings' ? 'text-discord-red' : ''}`}>
                    {stat.value.toLocaleString()}
                  </p>
                </div>
                <div className={`w-12 h-12 ${stat.color} rounded-lg flex items-center justify-center`}>
                  <Icon className={stat.iconColor} size={24} />
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
