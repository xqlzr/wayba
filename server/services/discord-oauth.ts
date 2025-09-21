import type { Request, Response } from "express";

// Extend session to include user data
declare module 'express-session' {
  interface SessionData {
    user?: {
      id: string;
      username: string;
      discriminator: string;
      avatar: string;
      accessToken: string;
    };
  }
}

// Discord OAuth configuration
const DISCORD_CLIENT_ID = process.env.DISCORD_CLIENT_ID || '';
const DISCORD_CLIENT_SECRET = process.env.DISCORD_CLIENT_SECRET || '';
const DISCORD_REDIRECT_URI = process.env.DISCORD_REDIRECT_URI || 'http://localhost:5000/api/auth/discord/callback';
const AUTH_MODE = process.env.AUTH_MODE || 'oauth';

// Mock user data for testing
const MOCK_USER = {
  id: '123456789012345678',
  username: 'TestUser',
  discriminator: '1234',
  avatar: 'a1b2c3d4e5f6',
  accessToken: 'mock_access_token'
};

class DiscordOAuth {
  authorize = (req: Request, res: Response) => {
    // Check for mock mode or missing credentials
    const shouldUseMock = AUTH_MODE === 'mock' || (!DISCORD_CLIENT_ID || !DISCORD_CLIENT_SECRET);
    
    if (shouldUseMock) {
      // Production guard
      if (process.env.NODE_ENV === 'production' && AUTH_MODE === 'mock') {
        return res.status(403).json({ error: 'Mock authentication disabled in production' });
      }
      
      // Log warning when using mock mode
      console.warn('[XLZR Bot] Using mock authentication mode - Discord OAuth bypassed');
      
      // Set mock user in session and redirect to dashboard
      req.session.user = MOCK_USER;
      return res.redirect('/dashboard');
    }
    
    // Standard Discord OAuth flow
    const discordAuthURL = `https://discord.com/api/oauth2/authorize?client_id=${DISCORD_CLIENT_ID}&redirect_uri=${encodeURIComponent(DISCORD_REDIRECT_URI)}&response_type=code&scope=identify%20guilds`;
    res.redirect(discordAuthURL);
  };

  callback = async (req: Request, res: Response) => {
    // Check for mock mode
    const shouldUseMock = AUTH_MODE === 'mock' || (!DISCORD_CLIENT_ID || !DISCORD_CLIENT_SECRET);
    
    if (shouldUseMock) {
      // Production guard
      if (process.env.NODE_ENV === 'production' && AUTH_MODE === 'mock') {
        return res.status(403).json({ error: 'Mock authentication disabled in production' });
      }
      
      // Set mock user in session and redirect to dashboard
      req.session.user = MOCK_USER;
      return res.redirect('/dashboard');
    }
    
    const { code } = req.query;

    if (!code) {
      return res.status(400).json({ error: 'No code provided' });
    }

    try {
      // Exchange code for access token
      const tokenResponse = await fetch('https://discord.com/api/oauth2/token', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams({
          client_id: DISCORD_CLIENT_ID,
          client_secret: DISCORD_CLIENT_SECRET,
          grant_type: 'authorization_code',
          code: code as string,
          redirect_uri: DISCORD_REDIRECT_URI,
        }),
      });

      const tokenData = await tokenResponse.json();

      if (!tokenData.access_token) {
        throw new Error('No access token received');
      }

      // Get user information
      const userResponse = await fetch('https://discord.com/api/users/@me', {
        headers: {
          Authorization: `Bearer ${tokenData.access_token}`,
        },
      });

      const userData = await userResponse.json();

      // Store user data in session
      req.session.user = {
        id: userData.id,
        username: userData.username,
        discriminator: userData.discriminator,
        avatar: userData.avatar,
        accessToken: tokenData.access_token,
      };

      // Redirect to dashboard
      res.redirect('/dashboard');
    } catch (error) {
      console.error('Discord OAuth error:', error);
      res.status(500).json({ error: 'Authentication failed' });
    }
  };

  getUser = (req: Request, res: Response) => {
    if (req.session.user) {
      const { accessToken, ...user } = req.session.user;
      res.json(user);
    } else {
      res.status(401).json({ error: 'Not authenticated' });
    }
  };

  logout = (req: Request, res: Response) => {
    req.session.destroy((err) => {
      if (err) {
        return res.status(500).json({ error: 'Failed to logout' });
      }
      res.json({ success: true });
    });
  };
}

export const discordOAuth = new DiscordOAuth();
