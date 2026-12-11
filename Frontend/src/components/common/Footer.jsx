export function Footer() {
  return (
    <footer className="app-footer">
      <span>
        <strong>NUTRIFY</strong> — Your nutrition. Your progress. Your healthier lifestyle.
      </span>
      <span>© {new Date().getFullYear()} Nutrify Nutrition Intelligence</span>
    </footer>
  );
}

export default Footer;
