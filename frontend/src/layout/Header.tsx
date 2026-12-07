import { useState, useEffect, useRef } from "react";
import { Search, Bell, Sun, Moon, User, Menu } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";

interface HeaderProps {
  onMenuToggle: () => void;
}

export function Header({ onMenuToggle }: HeaderProps) {
  const [time, setTime] = useState(new Date());
  const [searchTerm, setSearchTerm] = useState("");
  const [showProfile, setShowProfile] = useState(false);
  const [isHighContrast, setIsHighContrast] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Close profile dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setShowProfile(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const getPageTitle = (pathname: string) => {
    switch (pathname) {
      case "/": return "Dashboard";
      case "/incidents": return "Incidents Explorer";
      case "/threat-intel": return "Threat Intelligence";
      case "/mitre": return "MITRE ATT&CK Matrix";
      case "/live": return "Live Events & Monitoring";
      case "/investigation": return "Incident Investigation";
      case "/notifications": return "Notifications Center";
      case "/ai": return "Security Copilot";
      case "/settings": return "Settings & Configuration";
      default: return "Dashboard";
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      navigate(`/incidents?search=${encodeURIComponent(searchTerm.trim())}`);
    }
  };

  const toggleTheme = () => {
    setIsHighContrast(!isHighContrast);
    if (!isHighContrast) {
      document.documentElement.classList.add("contrast-more");
    } else {
      document.documentElement.classList.remove("contrast-more");
    }
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border bg-background/90 px-4 backdrop-blur-md sm:px-6 lg:px-8">
      <div className="flex items-center flex-1">
        <button
          onClick={onMenuToggle}
          className="mr-4 lg:hidden text-secondary-text hover:text-text focus:outline-none"
          aria-label="Toggle Menu"
        >
          <Menu className="h-6 w-6" />
        </button>
        <div className="hidden sm:flex items-center text-sm font-medium text-secondary-text">
          <span className="hover:text-text cursor-pointer transition-colors" onClick={() => navigate("/")}>LogHawk AI</span>
          <span className="mx-2">/</span>
          <span className="text-text font-semibold">{getPageTitle(location.pathname)}</span>
        </div>
      </div>

      <div className="flex items-center space-x-4">
        {/* Interactive Search */}
        <form onSubmit={handleSearchSubmit} className="relative hidden md:block">
          <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
            <Search className="h-4 w-4 text-secondary-text" />
          </div>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="block w-64 rounded-md border border-border bg-sidebar py-1.5 pl-10 pr-3 text-sm text-text placeholder:text-secondary-text focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary transition-all focus:w-80"
            placeholder="Search incidents (Press Enter)..."
          />
        </form>

        {/* Live Clock */}
        <div className="hidden sm:flex items-center gap-1.5 text-xs font-mono text-secondary-text border border-border px-3 py-1.5 rounded-md bg-sidebar">
          <span className="w-2 h-2 rounded-full bg-success animate-pulse"></span>
          {time.toLocaleTimeString()} UTC
        </div>

        {/* Notification Bell */}
        <button 
          onClick={() => navigate("/notifications")}
          title="Notifications"
          className="text-secondary-text hover:text-text focus:outline-none relative p-1.5 rounded-lg hover:bg-sidebar transition-colors"
        >
          <Bell className="h-5 w-5" />
          <span className="absolute top-1 right-1 block h-2.5 w-2.5 rounded-full bg-danger ring-2 ring-background"></span>
        </button>

        {/* Theme Contrast Toggle */}
        <button 
          onClick={toggleTheme}
          title={isHighContrast ? "Standard Dark Mode" : "High Contrast Cyber Mode"}
          className="text-secondary-text hover:text-text focus:outline-none p-1.5 rounded-lg hover:bg-sidebar transition-colors"
        >
          {isHighContrast ? <Moon className="h-5 w-5 text-primary" /> : <Sun className="h-5 w-5" />}
        </button>

        {/* User Profile Popover */}
        <div className="relative" ref={profileRef}>
          <button 
            onClick={() => setShowProfile(!showProfile)}
            title="Analyst Profile"
            className="flex items-center justify-center h-8 w-8 rounded-full bg-primary/20 text-primary border border-primary/30 hover:border-primary focus:outline-none transition-colors"
          >
            <User className="h-4 w-4" />
          </button>

          {showProfile && (
            <div className="absolute right-0 mt-2 w-72 rounded-xl bg-sidebar border border-border shadow-2xl p-4 z-50 animate-in fade-in slide-in-from-top-2 duration-200">
              <div className="flex items-center gap-3 border-b border-border/50 pb-3 mb-3">
                <div className="h-10 w-10 rounded-full bg-primary/20 border border-primary/40 flex items-center justify-center text-primary font-bold">
                  SA
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-text">Lead SOC Analyst</h4>
                  <p className="text-xs text-secondary-text">analyst@loghawk.sec</p>
                </div>
              </div>
              
              <div className="space-y-2 text-xs text-secondary-text mb-4">
                <div className="flex justify-between items-center py-1 border-b border-border/30">
                  <span>Duty Station:</span>
                  <span className="font-mono text-text">SOC-STATION-01</span>
                </div>
                <div className="flex justify-between items-center py-1 border-b border-border/30">
                  <span>Shift:</span>
                  <span className="text-text">Alpha (Active)</span>
                </div>
                <div className="flex justify-between items-center py-1">
                  <span>SOC Clearance:</span>
                  <span className="text-primary font-semibold">Tier 3 / IR Lead</span>
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <button 
                  onClick={() => { setShowProfile(false); navigate("/settings"); }}
                  className="w-full text-center py-1.5 px-3 rounded-md bg-card hover:bg-border text-xs text-text border border-border transition-colors font-medium"
                >
                  SOC Settings
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
