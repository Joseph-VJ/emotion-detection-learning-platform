import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Palette, RotateCcw, Save, Sparkles } from 'lucide-react';
import { cn } from '../../lib/utils';

/**
 * AvatarBuilder - Component for building custom avatars
 */
export function AvatarBuilder({ onSave, initialAvatar = {}, savedStyles = [] }) {
  const [activeTab, setActiveTab] = useState('base');
  const [avatar, setAvatar] = useState({
    base: initialAvatar.base || 'light',
    hair: initialAvatar.hair || 'short',
    hairColor: initialAvatar.hairColor || '#4a3728',
    eyes: initialAvatar.eyes || 'round',
    mouth: initialAvatar.mouth || 'smile',
    accessory: initialAvatar.accessory || 'none',
    background: initialAvatar.background || '#8b5cf6',
    ...initialAvatar
  });

  const tabs = [
    { id: 'base', name: 'Skin', icon: '🎨' },
    { id: 'hair', name: 'Hair', icon: '💇' },
    { id: 'eyes', name: 'Eyes', icon: '👁️' },
    { id: 'mouth', name: 'Mouth', icon: '👄' },
    { id: 'accessory', name: 'Extra', icon: '✨' },
  ];

  const options = {
    base: [
      { value: 'light', color: '#f5d0c5' },
      { value: 'medium', color: '#dbb08c' },
      { value: 'dark', color: '#8d5524' },
      { value: 'darker', color: '#5c3317' },
    ],
    hair: ['none', 'short', 'long', 'curly', 'spiky', 'bald'],
    hairColor: ['#4a3728', '#1a1a1a', '#e6c87a', '#a0522d', '#ff6b6b', '#8b5cf6'],
    eyes: ['round', 'almond', 'sleepy', 'wink', 'happy'],
    mouth: ['smile', 'neutral', 'frown', 'surprised', 'tongue'],
    accessory: ['none', 'glasses', 'sunglasses', 'earrings', 'hat', 'crown'],
  };

  const handleSave = () => {
    onSave(avatar);
  };

  const resetAvatar = () => {
    setAvatar({
      base: 'light',
      hair: 'short',
      hairColor: '#4a3728',
      eyes: 'round',
      mouth: 'smile',
      accessory: 'none',
      background: '#8b5cf6'
    });
  };

  return (
    <div className="flex gap-6">
      {/* Preview */}
      <div className="w-72 flex-shrink-0">
        <div className="glass-panel rounded-xl p-6 border border-white/10">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-white font-semibold">Preview</h3>
            <button
              onClick={resetAvatar}
              className="p-2 hover:bg-white/10 rounded-lg transition-all interactive"
              title="Reset"
            >
              <RotateCcw className="w-4 h-4 text-text-muted" />
            </button>
          </div>

          {/* Avatar display */}
          <div
            className="aspect-square rounded-full flex items-center justify-center mb-4 relative overflow-hidden"
            style={{ backgroundColor: avatar.background }}
          >
            <svg viewBox="0 0 100 100" className="w-full h-full">
              {/* Head */}
              <circle
                cx="50"
                cy="50"
                r="40"
                fill={options.base.find(b => b.value === avatar.base)?.color || '#f5d0c5'}
              />

              {/* Hair */}
              {avatar.hair !== 'none' && avatar.hair !== 'bald' && (
                <path
                  d={
                    avatar.hair === 'short'
                      ? 'M20 40 Q50 10 80 40 L80 35 Q50 0 20 35 Z'
                      : avatar.hair === 'long'
                      ? 'M15 40 Q50 -10 85 40 L90 90 Q50 100 10 90 Z'
                      : avatar.hair === 'curly'
                      ? 'M20 35 Q35 15 50 20 Q65 15 80 35 Q85 25 75 30 Q65 10 50 15 Q35 10 25 30 Q15 25 20 35'
                      : 'M20 40 L25 10 L50 25 L75 10 L80 40 L85 30 L80 45 L50 35 L20 45 L15 30 Z'
                  }
                  fill={avatar.hairColor}
                />
              )}

              {/* Eyes */}
              {avatar.eyes === 'round' && (
                <>
                  <circle cx="35" cy="45" r="5" fill="white" />
                  <circle cx="65" cy="45" r="5" fill="white" />
                  <circle cx="35" cy="45" r="2.5" fill="#1a1a1a" />
                  <circle cx="65" cy="45" r="2.5" fill="#1a1a1a" />
                </>
              )}
              {avatar.eyes === 'almond' && (
                <>
                  <ellipse cx="35" cy="45" rx="6" ry="4" fill="white" />
                  <ellipse cx="65" cy="45" rx="6" ry="4" fill="white" />
                  <circle cx="35" cy="45" r="2.5" fill="#1a1a1a" />
                  <circle cx="65" cy="45" r="2.5" fill="#1a1a1a" />
                </>
              )}
              {avatar.eyes === 'happy' && (
                <>
                  <path d="M28 45 Q35 40 42 45" stroke="#1a1a1a" strokeWidth="2" fill="none" />
                  <path d="M58 45 Q65 40 72 45" stroke="#1a1a1a" strokeWidth="2" fill="none" />
                </>
              )}

              {/* Mouth */}
              {avatar.mouth === 'smile' && (
                <path d="M35 65 Q50 75 65 65" stroke="#1a1a1a" strokeWidth="2" fill="none" />
              )}
              {avatar.mouth === 'neutral' && (
                <line x1="40" y1="70" x2="60" y2="70" stroke="#1a1a1a" strokeWidth="2" />
              )}
              {avatar.mouth === 'frown' && (
                <path d="M35 72 Q50 62 65 72" stroke="#1a1a1a" strokeWidth="2" fill="none" />
              )}
              {avatar.mouth === 'surprised' && (
                <circle cx="50" cy="70" r="5" fill="#1a1a1a" />
              )}
              {avatar.mouth === 'tongue' && (
                <>
                  <path d="M35 65 Q50 72 65 65" stroke="#1a1a1a" strokeWidth="2" fill="none" />
                  <ellipse cx="50" cy="75" rx="8" ry="5" fill="#ff6b6b" />
                </>
              )}

              {/* Accessories */}
              {avatar.accessory === 'glasses' && (
                <>
                  <circle cx="35" cy="45" r="10" stroke="#1a1a1a" strokeWidth="2" fill="none" />
                  <circle cx="65" cy="45" r="10" stroke="#1a1a1a" strokeWidth="2" fill="none" />
                  <line x1="45" y1="45" x2="55" y2="45" stroke="#1a1a1a" strokeWidth="2" />
                </>
              )}
              {avatar.accessory === 'crown' && (
                <path
                  d="M25 30 L30 20 L40 28 L50 15 L60 28 L70 20 L75 30 Z"
                  fill="#ffd700"
                  stroke="#daa520"
                  strokeWidth="1"
                />
              )}
            </svg>
          </div>

          {/* Background color picker */}
          <div className="flex items-center gap-2 mb-4">
            <Palette className="w-4 h-4 text-text-muted" />
            <span className="text-text-muted text-sm">Background</span>
          </div>
          <div className="flex gap-2 flex-wrap">
            {['#8b5cf6', '#3b82f6', '#22c55e', '#f97316', '#ef4444', '#ec4899'].map((color) => (
              <button
                key={color}
                onClick={() => setAvatar({ ...avatar, background: color })}
                className={cn(
                  "w-8 h-8 rounded-lg border-2 transition-all",
                  avatar.background === color ? "border-white scale-110" : "border-transparent hover:scale-105 interactive"
                )}
                style={{ backgroundColor: color }}
              />
            ))}
          </div>
        </div>

        {/* Save button */}
        <button
          onClick={handleSave}
          className="w-full mt-4 px-4 py-3 bg-gradient-to-r from-primary to-cobalt-light hover:scale-105 text-white rounded-xl font-medium transition-all flex items-center justify-center gap-2 interactive"
        >
          <Save className="w-5 h-5" />
          Save Avatar
        </button>
      </div>

      {/* Customization options */}
      <div className="flex-1 glass-panel rounded-xl p-6 border border-white/10">
        {/* Tabs */}
        <div className="flex gap-2 mb-6 overflow-x-auto">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "flex items-center gap-2 px-4 py-2 rounded-lg whitespace-nowrap transition-all",
                activeTab === tab.id
                  ? "bg-primary text-white"
                  : "bg-surface-1 text-text-muted hover:text-white hover:bg-white/10 interactive"
              )}
            >
              <span>{tab.icon}</span>
              {tab.name}
            </button>
          ))}
        </div>

        {/* Options */}
        <div className="space-y-4">
          {/* Base color */}
          {activeTab === 'base' && (
            <div>
              <h4 className="text-white font-medium mb-3">Skin Tone</h4>
              <div className="grid grid-cols-4 gap-3">
                {options.base.map((option) => (
                  <button
                    key={option.value}
                    onClick={() => setAvatar({ ...avatar, base: option.value })}
                    className={cn(
                      "aspect-square rounded-xl border-2 transition-all",
                      avatar.base === option.value ? "border-primary scale-105" : "border-transparent hover:scale-105 interactive"
                    )}
                    style={{ backgroundColor: option.color }}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Hair style */}
          {activeTab === 'hair' && (
            <div className="space-y-4">
              <div>
                <h4 className="text-white font-medium mb-3">Hair Style</h4>
                <div className="grid grid-cols-3 gap-3">
                  {options.hair.map((style) => (
                    <button
                      key={style}
                      onClick={() => setAvatar({ ...avatar, hair: style })}
                      className={cn(
                        "px-4 py-3 rounded-lg capitalize transition-all",
                        avatar.hair === style
                          ? "bg-primary text-white"
                          : "bg-surface-1 text-text-muted hover:text-white hover:bg-white/10 interactive"
                      )}
                    >
                      {style}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="text-white font-medium mb-3">Hair Color</h4>
                <div className="flex gap-3 flex-wrap">
                  {options.hairColor.map((color) => (
                    <button
                      key={color}
                      onClick={() => setAvatar({ ...avatar, hairColor: color })}
                      className={cn(
                        "w-12 h-12 rounded-lg border-2 transition-all",
                        avatar.hairColor === color ? "border-white scale-110" : "border-transparent hover:scale-105 interactive"
                      )}
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Eyes */}
          {activeTab === 'eyes' && (
            <div>
              <h4 className="text-white font-medium mb-3">Eye Style</h4>
              <div className="grid grid-cols-2 gap-3">
                {options.eyes.map((style) => (
                  <button
                    key={style}
                    onClick={() => setAvatar({ ...avatar, eyes: style })}
                    className={cn(
                      "px-4 py-3 rounded-lg capitalize transition-all",
                      avatar.eyes === style
                        ? "bg-primary text-white"
                        : "bg-surface-1 text-text-muted hover:text-white hover:bg-white/10 interactive"
                    )}
                  >
                    {style}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Mouth */}
          {activeTab === 'mouth' && (
            <div>
              <h4 className="text-white font-medium mb-3">Mouth Style</h4>
              <div className="grid grid-cols-2 gap-3">
                {options.mouth.map((style) => (
                  <button
                    key={style}
                    onClick={() => setAvatar({ ...avatar, mouth: style })}
                    className={cn(
                      "px-4 py-3 rounded-lg capitalize transition-all",
                      avatar.mouth === style
                        ? "bg-primary text-white"
                        : "bg-surface-1 text-text-muted hover:text-white hover:bg-white/10 interactive"
                    )}
                  >
                    {style}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Accessories */}
          {activeTab === 'accessory' && (
            <div>
              <h4 className="text-white font-medium mb-3">Accessories</h4>
              <div className="grid grid-cols-3 gap-3">
                {options.accessory.map((item) => (
                  <button
                    key={item}
                    onClick={() => setAvatar({ ...avatar, accessory: item })}
                    className={cn(
                      "px-4 py-3 rounded-lg capitalize transition-all",
                      avatar.accessory === item
                        ? "bg-primary text-white"
                        : "bg-surface-1 text-text-muted hover:text-white hover:bg-white/10 interactive"
                    )}
                  >
                    {item === 'none' ? 'None' : item}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default AvatarBuilder;
