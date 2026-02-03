import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

const ThemeContext = createContext(null);

const API_URL = process.env.REACT_APP_BACKEND_URL + '/api';

const defaultSettings = {
  theme: 'dark',
  background_image: 'https://images.unsplash.com/photo-1665873311250-428b5c4d0170?crop=entropy&cs=srgb&fm=jpg&q=85',
  background_blur: 20,
  accent_color: '#8b5cf6',
  font_size: 'medium',
  ui_density: 'comfortable'
};

export const ThemeProvider = ({ children }) => {
  const [settings, setSettings] = useState(defaultSettings);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSettings();
  }, []);

  useEffect(() => {
    document.documentElement.classList.remove('dark', 'light');
    document.documentElement.classList.add(settings.theme === 'neon_dark' ? 'dark' : 'light');
  }, [settings.theme]);

  const fetchSettings = async () => {
    try {
      const token = localStorage.getItem('token');
      if (token) {
        const response = await axios.get(`${API_URL}/settings`);
        setSettings(response.data);
      }
    } catch (error) {
      console.error('Failed to fetch settings:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateSettings = async (newSettings) => {
    try {
      const response = await axios.put(`${API_URL}/settings`, newSettings);
      setSettings(response.data);
      return response.data;
    } catch (error) {
      console.error('Failed to update settings:', error);
      throw error;
    }
  };

  const value = {
    settings,
    updateSettings,
    loading
  };

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};
