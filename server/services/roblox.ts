/**
 * Service for interacting with Roblox API for user verification
 */
export class RobloxService {
  private static readonly BASE_URL = 'https://users.roblox.com';

  /**
   * Get Roblox user information by username
   */
  static async getUserByUsername(username: string): Promise<{ id: number; displayName: string; name: string } | null> {
    try {
      const response = await fetch(`${this.BASE_URL}/v1/users/search?keyword=${encodeURIComponent(username)}&limit=1`);
      const data = await response.json();
      
      if (data.data && data.data.length > 0) {
        return data.data[0];
      }
      
      return null;
    } catch (error) {
      console.error('Failed to fetch Roblox user:', error);
      return null;
    }
  }

  /**
   * Check if display name contains specific keywords
   */
  static checkKeywords(displayName: string, keywords: string[]): boolean {
    const lowerDisplayName = displayName.toLowerCase();
    return keywords.some(keyword => lowerDisplayName.includes(keyword.toLowerCase()));
  }
}
