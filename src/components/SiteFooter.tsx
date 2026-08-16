export function SiteFooter() {
  return (
    <footer data-testid="site-footer" className="border-t border-white/5 bg-background-deep px-4 py-6">
      <p className="text-xs text-text-muted">
        Developed by{" "}
        <a
          href="https://alexjungean.com"
          target="_blank"
          rel="noopener noreferrer"
          className="transition-colors hover:text-text"
        >
          Alexandru Jungean
        </a>
      </p>
    </footer>
  );
}
