interface HeaderProps {
  panelOpen: boolean;
  onToggle: () => void;
  apiDocsOpen: boolean;
  onToggleApiDocs: () => void;
}

export function Header({ panelOpen, onToggle, apiDocsOpen, onToggleApiDocs }: HeaderProps) {
  return (
    <header className="app-header">
      <div className="app-header__left">
        <div className="app-header__brand">
          <span className="app-header__dot" />
          <span className="app-header__title">System Monitor</span>
        </div>
        <button
          type="button"
          className="app-header__toggle"
          onClick={onToggle}
          aria-pressed={panelOpen}
        >
          {panelOpen ? 'Сховати панель' : 'Показати панель'}
        </button>
      </div>
      <button
        type="button"
        className="app-header__toggle"
        onClick={onToggleApiDocs}
        aria-pressed={apiDocsOpen}
      >
        API
      </button>
    </header>
  );
}
