import { useLocation } from "react-router-dom";

const SkipNav = () => {
  const { pathname } = useLocation();
  const spanish = pathname === "/es" || pathname.startsWith("/es/");
  return (
  <a
    href="#main-content"
    className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[100] focus:px-4 focus:py-2 focus:bg-primary focus:text-primary-foreground focus:rounded-lg focus:text-sm focus:font-semibold focus:outline-none focus:ring-2 focus:ring-ring"
  >
    {spanish ? "Saltar al contenido" : "Skip to main content"}
  </a>
  );
};

export default SkipNav;
