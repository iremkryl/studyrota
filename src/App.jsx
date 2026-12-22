// Renk paleti önizleme listesi
const paletteItems = [
  { name: 'Ana Petrol', hex: '#1F5B68' },
  { name: 'Kenar Paneli', hex: '#162B32' },
  { name: 'Hedef Üstü', hex: '#2E6F56' },
  { name: 'Yaklaşan', hex: '#B06A14' },
  { name: 'Dikkat / Altı', hex: '#B34233' },
];

export default function App() {
  return (
    <main className="stage-preview">
      <section className="stage-card">
        <header className="stage-header">
          <span className="stage-badge">Aşama 1 · Kurulum Tamamlandı</span>
          <h1>StudyRota</h1>
          <p>Akademik Dönem ve Başarı Paneli</p>
        </header>

        <div className="stage-body">
          <p className="stage-note">
            React, Vite, klasör mimarisi ve özgün Pure CSS renk sistemi başarıyla bağlandı.
          </p>

          <div className="swatch-grid">
            {paletteItems.map((item) => (
              <div key={item.hex} className="swatch">
                <div
                  className="swatch-color"
                  style={{ backgroundColor: item.hex }}
                />
                <div className="swatch-name">{item.name}</div>
                <div className="swatch-hex tabular-nums">{item.hex}</div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}