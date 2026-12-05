# Gigra product page copy (English)

Status: draft. Product name decided 2026-12-04: Gigra. Company English name: Dudu Technology Ltd. Items marked "TBC" need measurements before launch. Mirrors docs/content/ironvox.zh-TW.md section by section.

---

## Hero

**Headline**: Write, record and arrange on your Mac, with AI that helps you fix what sounds wrong

**Subhead**: Gigra is a music production app for macOS. You listen and say what's off. The AI suggests a change. You pick one and compare it right away.

**Price line**: US$99.99 once. No subscription.

**Primary button**: Join the waitlist (coming soon)
**Secondary button**: See pricing

---

## What is Gigra?

Gigra is a digital audio workstation for macOS, made in Taiwan by Dudu Technology Ltd. It covers recording, MIDI, mixing and plug-ins, and puts AI lyric writing, AI vocals and AI arrangement on the same timeline.

Every change, whether you made it or the AI did, is saved as a version. You can go back at any time or play two versions side by side.

---

## Working on a song with AI

The slow part of writing is usually the moment when something sounds off and you can't say how to fix it. Gigra splits that moment into five steps:

1. **Listen**: press M during playback to drop a note where something feels wrong.
2. **Say it**: describe the problem in your own words, e.g. "the second chorus line is too crowded".
3. **Get a suggestion**: the AI proposes a specific change for those bars and leaves the rest alone.
4. **Choose**: accept it, ask for another, or edit it yourself.
5. **Compare**: switch between the old and new version with one click and keep the one you like.

The AI never changes your project without your approval. This collaboration flow is free and uses no Gigra credits; your AI provider may charge separately.

---

## DAW features

- **Recording**: multitrack, autopunch, cycle recording.
- **MIDI**: piano roll, controller lanes, step editor, MIDI keyboard input.
- **Arranging**: track stacks, section markers, key track, loop/join/reverse/normalize regions.
- **Mixing**: buses, sends, built-in effects (delay, chorus, noise gate, de-esser and more), mix groups and VCAs.
- **Automation**: Off, Read, Touch, Latch and Write modes for volume and pan.
- **Instruments**: built-in synth and drum machine with original sounds; Audio Unit plug-ins and external MIDI instruments.
- **Correction**: time and pitch correction.
- **Scoring to picture**: import video, play in sync, detect scene cuts, export with audio.
- **Export**: WAV/AIFF (16-bit, 24-bit, 32-bit float), AAC, Apple Lossless, with dither and sample-rate conversion.
- **Lyric and mix suggestions**: suggestions, reviews and rewrites of selected lines, or mix changes based on your listening notes, using your own AI provider API key.
- **Work from your AI client** (coming soon): connect an MCP client such as Claude Desktop, Claude Code or Codex to Gigra to read the whole song and propose changes; nothing changes until you accept it in the app.

---

## Lightweight

A 64-track project with 200 regions per track peaked at about 315 MB of memory (measured 2026-12-05 in a 1440×900 window).

Tracks play back pre-rendered audio, and only the track you are editing loads its plug-ins. A Mac with 16 GB of memory can play a full song comfortably.

---

## Cloud AI

When you don't want to sing it yourself, haven't found players yet, or want to hear what a different chorus would sound like:

- **AI vocals**: sings your melody and lyrics.
- **Song sketch**: makes a full demo from lyrics and a style description.
- **Partial redo**: re-sings or regenerates only the selected section.
- **Loops and backing** (coming soon): rhythm and accompaniment material.

Cloud AI needs Sign in with Apple and credits. Before each job you see the most it can cost, and nothing runs until you confirm. AI audio lands on the timeline as a new version and is labelled as AI-generated.

Every DAW feature works without cloud AI.

---

## Pricing

### DAW license

**US$99.99** (NT$3,490 in Taiwan), one-time purchase.

- All DAW features. Working on a song with AI uses no Gigra credits.
- Free 1.x updates. Version 2.0 will have upgrade pricing.
- No subscription required.

### Cloud AI credits

| Plan | Price | Credits | Valid for |
|---|---|---|---|
| Starter pack | NT$150 | 4,000 | 12 months from purchase |
| Standard pack | NT$450 | 12,000 | 12 months from purchase |
| Large pack | NT$1,200 | 32,000 | 12 months from purchase |
| Monthly | NT$390/month | 11,000 per month | Current period; unused credits carry over one period |

A 3-minute song with AI vocals or a song sketch uses roughly 200–400 credits, depending on length and number of takes (final figures after GPU testing).

Credit rules:
- Credits closest to expiry are used first.
- Failed AI jobs cost nothing.
- Prices include Taiwan business tax. Credits are charged in NT$.

---

## System requirements

- macOS 15 or later
- Processor: TBC
- Memory: 16 GB recommended (TBC)
- Internet connection for cloud AI

---

## FAQ

**What is Gigra?**
Gigra is a macOS music production app by Dudu Technology Ltd. (Taiwan), with a built-in workflow for fixing songs together with AI. It costs US$99.99 once.

**What does the license include? Are updates paid?**
All DAW features and every 1.x update. Version 2.0 will have upgrade pricing.

**Can I use it without cloud AI?**
Yes. Recording, arranging, mixing, plug-ins and export need no internet connection and no credits. Working on a song with AI also uses no Gigra credits; online AI providers need internet access and may charge separately.

**How is cloud AI priced? How many credits does a song take?**
Credits are charged by the compute time actually used; a 3-minute song takes about 200–400. Before each job you see the maximum cost and confirm it.

**When do credits expire?**
Credit packs last 12 months from purchase. Monthly credits are valid for the current period, and unused credits carry over one more period.

**Can I get a refund?**
Refund rules are in the terms of sale. Credits for a failed AI job are returned automatically.

**Can I use AI-made songs commercially?**
You can use them in your own work. AI audio is labelled as AI-generated; follow the terms of sale and the usage policies of the models involved.

**Are my recordings and lyrics used to train AI?**
No. Cloud AI uses what you send only to complete that job. See the privacy policy.

**Which Macs are supported? How much memory do I need?**
macOS 15 or later. Processor and memory recommendations will be published after testing.

**Is there a Windows version?**
Not yet. Windows and Linux versions are planned, with no date set.

**Can I move my project to other music software?**
Yes. Export each track as an audio file, or export MIDI, and keep working elsewhere.

---

## Footer

Gigra is developed by Dudu Technology Ltd. (Taiwan).
Terms of sale | Privacy policy | Contact: info@dudustudio.monster
Some cloud AI features are Powered by Stability AI. Some components are provided under the Gemma Terms of Use.

Last updated: 2026-12-05
