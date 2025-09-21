import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search, Eye, AlertTriangle, Ban } from "lucide-react";

interface MemberTableProps {
  guildId: string;
}

export default function MemberTable({ guildId }: MemberTableProps) {
  const [searchQuery, setSearchQuery] = useState('');

  const { data: members, isLoading } = useQuery({
    queryKey: ['/api/guilds', guildId, 'members'],
  });

  const filteredMembers = members?.filter((member: any) => 
    member.nickname?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    member.userId.includes(searchQuery)
  ) || [];

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div className="h-8 bg-muted rounded w-48 animate-pulse"></div>
          <div className="flex space-x-2">
            <div className="h-10 bg-muted rounded w-48 animate-pulse"></div>
            <div className="h-10 bg-muted rounded w-24 animate-pulse"></div>
          </div>
        </div>
        <Card className="overflow-hidden animate-pulse">
          <div className="h-96 bg-muted"></div>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Member Management</h2>
        <div className="flex space-x-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" size={16} />
            <Input
              placeholder="Search members..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 w-64"
              data-testid="input-search-members"
            />
          </div>
          <Button data-testid="button-search-submit">
            <Search size={16} />
          </Button>
        </div>
      </div>

      <Card className="overflow-hidden" data-testid="card-member-table">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-secondary/50 border-b border-border">
              <tr>
                <th className="text-left p-4 font-medium">Member</th>
                <th className="text-left p-4 font-medium">Level</th>
                <th className="text-left p-4 font-medium">XP</th>
                <th className="text-left p-4 font-medium">Warnings</th>
                <th className="text-left p-4 font-medium">Roblox</th>
                <th className="text-left p-4 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filteredMembers.length > 0 ? (
                filteredMembers.map((member: any) => (
                  <tr key={member.id} className="hover:bg-secondary/30 transition-colors">
                    <td className="p-4">
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-xs text-primary-foreground">
                          {member.nickname?.[0]?.toUpperCase() || 'U'}
                        </div>
                        <div>
                          <p className="font-medium" data-testid={`text-member-name-${member.id}`}>
                            {member.nickname || 'Unknown User'}
                          </p>
                          <p className="text-sm text-muted-foreground" data-testid={`text-member-id-${member.id}`}>
                            {member.userId}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="p-4">
                      <span className="font-semibold text-discord-yellow" data-testid={`text-member-level-${member.id}`}>
                        {member.level || 1}
                      </span>
                    </td>
                    <td className="p-4" data-testid={`text-member-xp-${member.id}`}>
                      {member.totalXp?.toLocaleString() || 0}
                    </td>
                    <td className="p-4">
                      <Badge 
                        variant={member.warningCount > 0 ? "destructive" : "secondary"}
                        data-testid={`badge-warnings-${member.id}`}
                      >
                        {member.warningCount || 0}
                      </Badge>
                    </td>
                    <td className="p-4">
                      <Badge 
                        variant={member.robloxVerified ? "default" : "secondary"}
                        data-testid={`badge-roblox-${member.id}`}
                      >
                        {member.robloxVerified ? 'Verified' : 'Pending'}
                      </Badge>
                    </td>
                    <td className="p-4">
                      <div className="flex space-x-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-muted-foreground hover:text-foreground"
                          data-testid={`button-view-${member.id}`}
                        >
                          <Eye size={16} />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-discord-yellow hover:text-discord-yellow/80"
                          data-testid={`button-warn-${member.id}`}
                        >
                          <AlertTriangle size={16} />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-destructive hover:text-destructive/80"
                          data-testid={`button-ban-${member.id}`}
                        >
                          <Ban size={16} />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-muted-foreground">
                    {searchQuery ? 'No members match your search' : 'No members found'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
