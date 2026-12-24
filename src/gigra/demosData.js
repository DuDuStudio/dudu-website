// Measured 48-bar PCM waveform amplitudes and verified audio sources for Gigra Wave 1 A/B demos.
export const DEMO_PAIRS = [
  {
    id: '01-vocal-sing',
    num: '01',
    status: 'ready_offline',
    engine: 'SoulX · vocal.sing',
    durationSeconds: 6,
    before: {
      durationSeconds: 6,
      sources: [
        { src: '/gigra/demos/01-vocal-sing-before.m4a', type: 'audio/mp4' },
        { src: '/gigra/demos/01-vocal-sing-before.mp3', type: 'audio/mpeg' },
      ],
      waveformBars: [
        1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0,
        1.0, 1.0, 1.0, 1.0, 0.999999, 0.999999, 0.999999, 0.999999,
        1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0,
        1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 0.999999, 1.0,
        0.999999, 0.999999, 0.999999, 0.999999, 1.0, 1.0, 1.0, 1.0,
        1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0,
      ],
    },
    after: {
      durationSeconds: 6,
      sources: [
        { src: '/gigra/demos/01-vocal-sing-after.m4a', type: 'audio/mp4' },
        { src: '/gigra/demos/01-vocal-sing-after.mp3', type: 'audio/mpeg' },
      ],
      waveformBars: [
        0.348892, 0.917937, 0.612176, 0.593785, 0.285687, 0.808698, 0.557014, 0.4067,
        0.392369, 0.845489, 0.756214, 0.323913, 0.293087, 0.64385, 0.654244, 0.582326,
        0.393897, 0.936824, 0.600279, 0.330004, 0.277552, 0.753269, 0.768674, 0.486216,
        0.878362, 1.0, 0.816549, 0.715568, 0.389455, 0.512422, 0.437321, 0.412741,
        0.425301, 0.715036, 0.593983, 0.225958, 0.456744, 0.819532, 0.832643, 0.640262,
        0.492129, 0.665323, 0.541612, 0.625667, 0.657709, 0.6022, 0.406414, 0.000615,
      ],
    },
    copy: {
      'zh-TW': {
        title: '導唱 → 候選軌入編曲',
        durationBadge: '6 秒實錄',
        beforeLabel: 'Before（MIDI 旋律導引）',
        afterLabel: 'After（SoulX 靜音候選軌）',
        beforeNote: 'MIDI 旋律導引',
        afterNote: 'SoulX 依旋律與逐音歌詞生成的乾聲，使用 Meijia 合成語音作音色參考。',
        metaLine: '48 kHz / 24-bit 引擎原始乾聲 · 零外部商業母帶後製',
      },
      en: {
        title: 'Vocal guide to muted candidate track',
        durationBadge: '6s capture',
        beforeLabel: 'Before (MIDI melody guide)',
        afterLabel: 'After (SoulX muted candidate track)',
        beforeNote: 'MIDI melody guide',
        afterNote: 'Dry SoulX vocal generated from the melody and note-aligned lyrics, using Meijia synthetic speech as the voice reference.',
        metaLine: '48 kHz / 24-bit raw engine output · zero external mastering',
      },
    },
  },
  {
    id: '03-song-generate',
    num: '03',
    status: 'ready_offline',
    engine: 'ACE · song.generate',
    durationSeconds: 15,
    before: {
      durationSeconds: 15,
      sources: [
        { src: '/gigra/demos/03-song-generate-before.m4a', type: 'audio/mp4' },
        { src: '/gigra/demos/03-song-generate-before.mp3', type: 'audio/mpeg' },
      ],
      waveformBars: [
        1.0, 0.980527, 0.140084, 0.980527, 0.0, 0.980527, 0.0, 1.0,
        0.0, 0.980527, 0.0, 0.980527, 0.0, 0.980527, 0.0, 1.0,
        0.0, 0.980527, 0.0, 0.980527, 0.0, 0.980527, 0.0, 1.0,
        0.0, 0.980527, 0.0, 0.980527, 0.0, 0.980527, 0.0, 1.0,
        0.0, 0.980527, 0.0, 0.980527, 0.0, 0.980527, 0.0, 1.0,
        0.0, 0.980527, 0.0, 0.980527, 0.0, 0.980527, 0.0, 1.0,
      ],
    },
    after: {
      durationSeconds: 15,
      sources: [
        { src: '/gigra/demos/03-song-generate-after.m4a', type: 'audio/mp4' },
        { src: '/gigra/demos/03-song-generate-after.mp3', type: 'audio/mpeg' },
      ],
      waveformBars: [
        0.651224, 0.651224, 0.663585, 0.598767, 0.540113, 0.577161, 0.604931, 0.645061,
        0.598767, 0.608012, 0.620373, 0.731484, 0.623455, 0.598767, 0.604931, 0.725287,
        0.567882, 0.577161, 0.626537, 0.82099, 0.654306, 0.641979, 0.654306, 0.777778,
        0.725287, 0.67283, 0.768499, 0.623455, 0.6327, 0.666667, 0.768499, 0.580243,
        0.583325, 0.601849, 0.743811, 0.570964, 0.601849, 0.589488, 0.802465, 0.638863,
        0.595686, 0.57408, 1.0, 0.641979, 0.530868, 0.484575, 0.950591, 0.456771,
      ],
    },
    copy: {
      'zh-TW': {
        title: '15 秒節錄（自 60 秒真實引擎草稿原樣擷取）',
        durationBadge: '15 秒節錄',
        beforeLabel: 'Before（98 BPM 空白時間軸節拍參考）',
        afterLabel: 'After（ACE 15 秒原速節錄）',
        beforeNote: '空白時間軸的節拍器參考',
        afterNote: 'ACE 真實引擎輸出的 60 秒編曲中，原速節錄 15 秒，零外部商業母帶後製。',
        loudnessNotice: '節拍器參考與完整編曲存在約 24.8 dB 自然響度差，切換前請留意監聽音量。',
        metaLine: '48 kHz / 24-bit 引擎原始立體聲 · 零外部商業母帶後製',
      },
      en: {
        title: '15s excerpt from a 60s engine draft',
        durationBadge: '15s excerpt',
        beforeLabel: 'Before (98 BPM blank timeline click reference)',
        afterLabel: 'After (ACE 15s verbatim excerpt)',
        beforeNote: 'Empty timeline with a metronome reference',
        afterNote: 'A 15-second excerpt at original speed from a real 60-second ACE engine output, with zero external mastering.',
        loudnessNotice: 'The click reference and full arrangement naturally differ by about 24.8 dB. Check your monitor level before toggling.',
        metaLine: '48 kHz / 24-bit raw stereo output · zero external mastering',
      },
    },
  },
];

export const HERO_CAPTURE = {
  webpSrc: '/gigra/hero-workspace-2x.webp',
  pngSrc: '/gigra/hero-workspace-2x.png',
  width: 1440,
  height: 900,
  alt: {
    'zh-TW': 'Gigra 0.4（build 690）Mac 原生多軌工作區實機截圖，顯示專案「晨光窗影」、主唱與旋律導引音軌、靜音 AI 候選軌、版本軌與鋼琴捲簾',
    en: 'Live capture of Gigra 0.4 (build 690) native macOS multi-track workspace for project "Morning Window Light", showing vocal and melody tracks, muted AI candidate track, take lane, and piano roll',
  },
  caption: {
    'zh-TW': 'Gigra 0.4.0（build 690）Mac 原生多軌工作區實機截圖：專案「晨光窗影」，含靜音 AI 候選軌、版本軌與鋼琴捲簾',
    en: 'Live capture of Gigra 0.4.0 (build 690) native macOS multi-track workspace: project "Morning Window Light" showing muted AI candidate track, take lane, and piano roll',
  },
};
