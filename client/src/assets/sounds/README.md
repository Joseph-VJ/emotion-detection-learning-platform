# Sound Effects for EduQuest

This directory should contain the following MP3 sound files for Duolingo-style audio feedback:

## Required Sound Files

| Filename | Purpose | Description |
|----------|---------|-------------|
| `click.mp3` | UI button clicks | Subtle pop sound - short, light feedback |
| `success.mp3` | Positive feedback | Ascending chime - happy confirmation sound |
| `levelup.mp3` | Level up fanfare | Triumphant, musical - more dramatic fanfare |
| `achievement.mp3` | Badge unlock | Magical sparkle - ethereal, celebratory |
| `streak.mp3` | Streak extended | Fire crackle + positive tone |
| `wrong.mp3` | Error/negative | Gentle boop - not harsh or punishing |

## Sound Specifications

- **Format**: MP3
- **Sample Rate**: 44.1kHz
- **Bitrate**: 128-192 kbps
- **Duration**: 0.5-2 seconds per sound (keep them short!)
- **Volume**: Normalized to -3dB to prevent clipping

## How to Add Sounds

### Option 1: Use Free Sound Libraries

1. **Freesound.org** - Search for:
   - Button click, UI pop
   - Success chime, achievement unlock
   - Level up, fanfare
   - Magical sparkle
   - Fire crackle

2. **Zapsplat.com** - Free game sounds
   - UI/SFX > Buttons
   - Music/FX > Positive
   - Game FX > Level up

3. **Mixkit.co** - Free sound effects
   - UI sounds
   - Game sounds
   - Success sounds

### Option 2: Generate with AI Tools

- **ElevenLabs** - Text to sound effects
- **Soundraw.io** - AI music generator
- **AIVA** - AI composition

### Option 3: Record/Edit Yourself

- Use **Audacity** (free) to edit sounds
- Apply fade-in/fade-out (10-20ms)
- Normalize to consistent volume
- Export as MP3

## Temporary No-Op Mode

The `useSoundEffects` hook is configured with `fallback: () => {}` so the app will work silently until sounds are added.

## Sound Toggle

Users can toggle sounds on/off via Settings > Sound. Preference is stored in `localStorage`.
