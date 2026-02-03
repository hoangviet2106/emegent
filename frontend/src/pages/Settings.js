import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useTheme } from '../contexts/ThemeContext';
import { Button } from '../components/ui/button';
import { Label } from '../components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Slider } from '../components/ui/slider';
import { toast } from 'sonner';

const backgroundOptions = [
  {
    name: 'Neon Nebula',
    url: 'https://images.unsplash.com/photo-1665873311250-428b5c4d0170?crop=entropy&cs=srgb&fm=jpg&q=85'
  },
  {
    name: 'Warm Swirl',
    url: 'https://images.unsplash.com/photo-1761063198867-597f6c6cd1b5?crop=entropy&cs=srgb&fm=jpg&q=85'
  },
  {
    name: 'Calm Nature',
    url: 'https://images.unsplash.com/photo-1766832858199-5a7e255c1195?crop=entropy&cs=srgb&fm=jpg&q=85'
  },
  {
    name: 'Dew Drops',
    url: 'https://images.unsplash.com/photo-1754054663427-f99a4245b30f?crop=entropy&cs=srgb&fm=jpg&q=85'
  }
];

export const Settings = () => {
  const { settings, updateSettings } = useTheme();
  const [localSettings, setLocalSettings] = useState(settings);
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      await updateSettings(localSettings);
      toast.success('Settings saved successfully!');
    } catch (error) {
      toast.error('Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8" data-testid="settings-page">
      <div>
        <h1 className="text-5xl font-heading font-bold mb-2">Settings</h1>
        <p className="text-muted-foreground text-lg">Customize your experience</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="glass-card p-6 space-y-6"
          data-testid="theme-settings"
        >
          <h2 className="text-2xl font-heading font-semibold">Theme</h2>
          
          <div className="space-y-2">
            <Label htmlFor="theme">Theme Mode</Label>
            <Select
              value={localSettings.theme}
              onValueChange={(value) => setLocalSettings({ ...localSettings, theme: value })}
            >
              <SelectTrigger className="glass-input" id="theme" data-testid="theme-select">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="glass-surface">
                <SelectItem value="neon_dark">Neon Dark</SelectItem>
                <SelectItem value="pastel_light">Pastel Light</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="font-size">Font Size</Label>
            <Select
              value={localSettings.font_size}
              onValueChange={(value) => setLocalSettings({ ...localSettings, font_size: value })}
            >
              <SelectTrigger className="glass-input" id="font-size" data-testid="font-size-select">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="glass-surface">
                <SelectItem value="small">Small</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="large">Large</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="ui-density">UI Density</Label>
            <Select
              value={localSettings.ui_density}
              onValueChange={(value) => setLocalSettings({ ...localSettings, ui_density: value })}
            >
              <SelectTrigger className="glass-input" id="ui-density" data-testid="ui-density-select">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="glass-surface">
                <SelectItem value="compact">Compact</SelectItem>
                <SelectItem value="comfortable">Comfortable</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="glass-card p-6 space-y-6"
          data-testid="background-settings"
        >
          <h2 className="text-2xl font-heading font-semibold">Background</h2>
          
          <div className="space-y-4">
            <Label>Background Image</Label>
            <div className="grid grid-cols-2 gap-3">
              {backgroundOptions.map((bg) => (
                <motion.div
                  key={bg.url}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setLocalSettings({ ...localSettings, background_image: bg.url })}
                  className={`relative h-24 rounded-xl overflow-hidden cursor-pointer border-2 ${
                    localSettings.background_image === bg.url
                      ? 'border-primary shadow-lg'
                      : 'border-transparent'
                  }`}
                  data-testid={`bg-option-${bg.name.toLowerCase().replace(' ', '-')}`}
                >
                  <img src={bg.url} alt={bg.name} className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                    <span className="text-white text-xs font-medium">{bg.name}</span>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <Label htmlFor="blur">Background Blur: {localSettings.background_blur}px</Label>
            <Slider
              id="blur"
              min={0}
              max={40}
              step={1}
              value={[localSettings.background_blur]}
              onValueChange={(value) => setLocalSettings({ ...localSettings, background_blur: value[0] })}
              className="w-full"
              data-testid="blur-slider"
            />
          </div>
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="glass-card p-6"
        data-testid="preview-section"
      >
        <h2 className="text-2xl font-heading font-semibold mb-6">Preview</h2>
        <div
          className="relative h-48 rounded-2xl overflow-hidden"
          style={{
            backgroundImage: `url(${localSettings.background_image})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center'
          }}
        >
          <div
            className="absolute inset-0 flex items-center justify-center"
            style={{
              backdropFilter: `blur(${localSettings.background_blur}px)`,
              backgroundColor: 'rgba(0, 0, 0, 0.5)'
            }}
          >
            <div className="glass-card p-6">
              <p className="text-foreground font-semibold">This is how your background will look</p>
            </div>
          </div>
        </div>
      </motion.div>

      <Button
        onClick={handleSave}
        disabled={saving}
        className="rounded-full bg-primary hover:scale-105 transition-transform font-bold px-8 h-12"
        data-testid="save-settings-button"
      >
        {saving ? 'Saving...' : 'Save Settings'}
      </Button>
    </div>
  );
};
