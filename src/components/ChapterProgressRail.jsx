const CHAPTERS = {
  home: {
    'zh-TW': [
      { id: 'spread-top', code: '01', label: '首屏與影帶' },
      { id: 'panoramic-strips', code: '02', label: '產品實證' },
      { id: 'lab-switcher', code: '03', label: '實驗台' },
      { id: 'explore', code: '04', label: '專屬分頁' },
    ],
    en: [
      { id: 'spread-top', code: '01', label: 'Thesis' },
      { id: 'panoramic-strips', code: '02', label: 'Media' },
      { id: 'lab-switcher', code: '03', label: 'Lab' },
      { id: 'explore', code: '04', label: 'Index' },
    ],
  },
  research: {
    'zh-TW': [
      { id: 'research-top', code: '01', label: '總覽' },
      { id: 'architecture-map', code: '02', label: '架構圖譜' },
      { id: 'principles', code: '03', label: '工程原則' },
    ],
    en: [
      { id: 'research-top', code: '01', label: 'Overview' },
      { id: 'architecture-map', code: '02', label: 'Map' },
      { id: 'principles', code: '03', label: 'Principles' },
    ],
  },
  enterprise: {
    'zh-TW': [
      { id: 'enterprise-top', code: '01', label: '總覽' },
      { id: 'enterprise-scope', code: '02', label: '合作範疇' },
      { id: 'enterprise-contact', code: '03', label: '聯絡分流' },
    ],
    en: [
      { id: 'enterprise-top', code: '01', label: 'Overview' },
      { id: 'enterprise-scope', code: '02', label: 'Scope' },
      { id: 'enterprise-contact', code: '03', label: 'Contact' },
    ],
  },
};

export default function ChapterProgressRail({ lang = 'zh-TW', page = 'home', activeChapter = '' }) {
  const en = lang === 'en';
  const items = (CHAPTERS[page] || CHAPTERS.home)[en ? 'en' : 'zh-TW'];
  const current = items.find((item) => item.id === activeChapter) || items[0];
  return (
    <div className="hud-foot mono">
      <span>KAOHSIUNG 22.6°N</span>
      <span aria-label={`${en ? 'Chapter' : '章節'} ${current.label}`}>
        {current.code} / 0{items.length}
      </span>
    </div>
  );
}
