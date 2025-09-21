import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Plus, Edit, Trash2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";

interface EmbedEditorProps {
  guildId: string;
}

export default function EmbedEditor({ guildId }: EmbedEditorProps) {
  const { toast } = useToast();
  const [embedForm, setEmbedForm] = useState({
    name: '',
    title: '',
    description: '',
    color: '#5865f2',
    url: '',
    imageUrl: ''
  });

  const { data: embeds, isLoading } = useQuery({
    queryKey: ['/api/guilds', guildId, 'embeds'],
  });

  const createEmbedMutation = useMutation({
    mutationFn: async (embedData: any) => {
      return apiRequest('POST', `/api/guilds/${guildId}/embeds`, embedData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/guilds', guildId, 'embeds'] });
      setEmbedForm({ name: '', title: '', description: '', color: '#5865f2', url: '', imageUrl: '' });
      toast({ title: "Success", description: "Embed created successfully" });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to create embed", variant: "destructive" });
    }
  });

  const deleteEmbedMutation = useMutation({
    mutationFn: async (embedId: string) => {
      return apiRequest('DELETE', `/api/embeds/${embedId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/guilds', guildId, 'embeds'] });
      toast({ title: "Success", description: "Embed deleted successfully" });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to delete embed", variant: "destructive" });
    }
  });

  const handleCreateEmbed = () => {
    if (!embedForm.name || !embedForm.title) {
      toast({ title: "Error", description: "Name and title are required", variant: "destructive" });
      return;
    }
    createEmbedMutation.mutate(embedForm);
  };

  const handleDeleteEmbed = (embedId: string) => {
    if (confirm('Are you sure you want to delete this embed?')) {
      deleteEmbedMutation.mutate(embedId);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Embed Messages</h2>
        <Button 
          onClick={handleCreateEmbed}
          disabled={createEmbedMutation.isPending}
          data-testid="button-create-embed"
        >
          <Plus size={16} className="mr-2" />
          Create New Embed
        </Button>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Embed Editor */}
        <Card data-testid="card-embed-editor">
          <CardHeader>
            <CardTitle>Embed Editor</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="embed-name">Name</Label>
              <Input
                id="embed-name"
                value={embedForm.name}
                onChange={(e) => setEmbedForm(prev => ({ ...prev, name: e.target.value }))}
                placeholder="Enter embed name"
                data-testid="input-embed-name"
              />
            </div>
            <div>
              <Label htmlFor="embed-title">Title</Label>
              <Input
                id="embed-title"
                value={embedForm.title}
                onChange={(e) => setEmbedForm(prev => ({ ...prev, title: e.target.value }))}
                placeholder="Enter embed title"
                data-testid="input-embed-title"
              />
            </div>
            <div>
              <Label htmlFor="embed-description">Description</Label>
              <Textarea
                id="embed-description"
                value={embedForm.description}
                onChange={(e) => setEmbedForm(prev => ({ ...prev, description: e.target.value }))}
                placeholder="Enter embed description"
                rows={4}
                data-testid="textarea-embed-description"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="embed-color">Color</Label>
                <Input
                  id="embed-color"
                  type="color"
                  value={embedForm.color}
                  onChange={(e) => setEmbedForm(prev => ({ ...prev, color: e.target.value }))}
                  data-testid="input-embed-color"
                />
              </div>
              <div>
                <Label htmlFor="embed-url">URL</Label>
                <Input
                  id="embed-url"
                  type="url"
                  value={embedForm.url}
                  onChange={(e) => setEmbedForm(prev => ({ ...prev, url: e.target.value }))}
                  placeholder="https://"
                  data-testid="input-embed-url"
                />
              </div>
            </div>
            <div>
              <Label htmlFor="embed-image">Image URL</Label>
              <Input
                id="embed-image"
                type="url"
                value={embedForm.imageUrl}
                onChange={(e) => setEmbedForm(prev => ({ ...prev, imageUrl: e.target.value }))}
                placeholder="https://example.com/image.png"
                data-testid="input-embed-image"
              />
            </div>
          </CardContent>
        </Card>

        {/* Embed Preview */}
        <Card data-testid="card-embed-preview">
          <CardHeader>
            <CardTitle>Preview</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="bg-secondary/30 rounded-lg p-4">
              <div 
                className="border-l-4 bg-card/50 rounded-r-lg p-4"
                style={{ borderLeftColor: embedForm.color }}
              >
                {embedForm.title && (
                  <h4 className="text-lg font-semibold mb-2" style={{ color: embedForm.color }}>
                    {embedForm.title}
                  </h4>
                )}
                {embedForm.description && (
                  <p className="text-muted-foreground mb-3">{embedForm.description}</p>
                )}
                {embedForm.imageUrl && (
                  <div className="w-full h-32 bg-muted rounded-lg flex items-center justify-center text-muted-foreground text-sm">
                    Image Preview
                  </div>
                )}
                {!embedForm.title && !embedForm.description && !embedForm.imageUrl && (
                  <p className="text-muted-foreground text-sm">Fill in the form to see preview</p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Existing Embeds */}
      <Card data-testid="card-saved-embeds">
        <CardHeader>
          <CardTitle>Saved Embeds</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-3">
              {[...Array(2)].map((_, i) => (
                <div key={i} className="animate-pulse flex items-center justify-between p-4 bg-secondary/30 rounded-lg">
                  <div>
                    <div className="h-4 bg-muted rounded w-32 mb-2"></div>
                    <div className="h-3 bg-muted rounded w-48"></div>
                  </div>
                  <div className="flex space-x-2">
                    <div className="w-8 h-8 bg-muted rounded"></div>
                    <div className="w-8 h-8 bg-muted rounded"></div>
                  </div>
                </div>
              ))}
            </div>
          ) : embeds?.length > 0 ? (
            <div className="space-y-3">
              {embeds.map((embed: any) => (
                <div key={embed.id} className="flex items-center justify-between p-4 bg-secondary/30 rounded-lg">
                  <div>
                    <p className="font-medium" data-testid={`text-embed-name-${embed.id}`}>{embed.name}</p>
                    <p className="text-sm text-muted-foreground" data-testid={`text-embed-title-${embed.id}`}>
                      {embed.title || 'No title'}
                    </p>
                  </div>
                  <div className="flex space-x-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-muted-foreground hover:text-foreground"
                      data-testid={`button-edit-embed-${embed.id}`}
                    >
                      <Edit size={16} />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDeleteEmbed(embed.id)}
                      className="text-destructive hover:text-destructive/80"
                      disabled={deleteEmbedMutation.isPending}
                      data-testid={`button-delete-embed-${embed.id}`}
                    >
                      <Trash2 size={16} />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              No embeds found. Create your first embed!
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
