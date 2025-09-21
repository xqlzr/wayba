import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface RecentActivityProps {
  guildId: string;
}

export default function RecentActivity({ guildId }: RecentActivityProps) {
  const { data: activity, isLoading } = useQuery({
    queryKey: ['/api/guilds', guildId, 'activity'],
  });

  if (isLoading) {
    return (
      <div className="grid lg:grid-cols-2 gap-6">
        <Card className="animate-pulse">
          <CardHeader>
            <div className="h-6 bg-muted rounded w-40"></div>
          </CardHeader>
          <CardContent className="space-y-3">
            {[...Array(2)].map((_, i) => (
              <div key={i} className="flex items-center justify-between p-3 bg-secondary/30 rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-muted rounded-full"></div>
                  <div>
                    <div className="h-4 bg-muted rounded w-24 mb-1"></div>
                    <div className="h-3 bg-muted rounded w-32"></div>
                  </div>
                </div>
                <div className="h-3 bg-muted rounded w-16"></div>
              </div>
            ))}
          </CardContent>
        </Card>
        <Card className="animate-pulse">
          <CardHeader>
            <div className="h-6 bg-muted rounded w-40"></div>
          </CardHeader>
          <CardContent className="space-y-3">
            {[...Array(2)].map((_, i) => (
              <div key={i} className="flex items-center justify-between p-3 bg-secondary/30 rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-muted rounded-full"></div>
                  <div>
                    <div className="h-4 bg-muted rounded w-24 mb-1"></div>
                    <div className="h-3 bg-muted rounded w-32"></div>
                  </div>
                </div>
                <div className="h-4 bg-muted rounded w-8"></div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="grid lg:grid-cols-2 gap-6">
      <Card data-testid="card-recent-verifications">
        <CardHeader>
          <CardTitle>Recent Verifications</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {activity?.recentVerifications?.length > 0 ? (
            activity.recentVerifications.map((verification: any, index: number) => (
              <div key={index} className="flex items-center justify-between p-3 bg-secondary/30 rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center text-xs text-primary-foreground">
                    {verification.username?.[0]?.toUpperCase() || 'U'}
                  </div>
                  <div>
                    <p className="font-medium" data-testid={`text-verified-user-${index}`}>
                      {verification.username}
                    </p>
                    <p className="text-sm text-muted-foreground" data-testid={`text-roblox-user-${index}`}>
                      Verified as: {verification.robloxUsername}
                    </p>
                  </div>
                </div>
                <span className="text-xs text-muted-foreground">
                  {new Date(verification.timestamp).toLocaleDateString()}
                </span>
              </div>
            ))
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              No recent verifications
            </div>
          )}
        </CardContent>
      </Card>

      <Card data-testid="card-top-members">
        <CardHeader>
          <CardTitle>Top Members by Level</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {activity?.topMembers?.length > 0 ? (
            activity.topMembers.map((member: any, index: number) => (
              <div key={index} className="flex items-center justify-between p-3 bg-secondary/30 rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-discord-yellow rounded-full flex items-center justify-center text-xs">
                    {index === 0 ? '🏆' : index === 1 ? '🥈' : '🥉'}
                  </div>
                  <div>
                    <p className="font-medium" data-testid={`text-top-member-${index}`}>
                      {member.username}
                    </p>
                    <p className="text-sm text-muted-foreground" data-testid={`text-member-stats-${index}`}>
                      Level {member.level} • {member.xp?.toLocaleString()} XP
                    </p>
                  </div>
                </div>
                <span className="text-primary font-semibold" data-testid={`text-member-rank-${index}`}>
                  #{index + 1}
                </span>
              </div>
            ))
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              No members found
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
