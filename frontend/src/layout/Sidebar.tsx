import { NavLink } from "react-router-dom";
import { cn } from "../lib/utils";
import { Logo } from "../assets/Logo";
import { 
  LayoutDashboard, 
  AlertOctagon, 
  ShieldAlert, 
  Network, 
  Activity,
  Search,
  BellRing, 
  Bot, 
  Settings 
} from "lucide-react";

interface SidebarProps {
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
}

const navItems = [
  { name: "Dashboard", path: "/", icon: LayoutDashboard },
  { name: "Incidents", path: "/incidents", icon: AlertOctagon },
  { name: "Threat Intelligence", path: "/threat-intel", icon: ShieldAlert },
  { name: "MITRE ATT&CK", path: "/mitre", icon: Network },
  { name: "Live Events", path: "/live", icon: Activity },
  { name: "Investigation", path: "/investigation", icon: Search },

  { name: "Notifications", path: "/notifications", icon: BellRing },
  { name: "AI Assistant", path: "/ai", icon: Bot },
  { name: "Settings", path: "/settings", icon: Settings },
];

export function Sidebar({ isOpen, setIsOpen }: SidebarProps) {
  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-background/80 backdrop-blur-sm lg:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar Drawer */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 w-64 flex-col border-r border-border bg-sidebar transition-transform duration-300 ease-in-out lg:static lg:flex lg:translate-x-0",
          isOpen ? "translate-x-0 flex" : "-translate-x-full hidden"
        )}
      >
        <div className="flex h-16 shrink-0 items-center px-6 border-b border-border">
          <Logo className="h-8 w-8 mr-3" />
          <span className="text-lg font-bold tracking-tight text-text">LogHawk AI</span>
        </div>

        <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
          {navItems.map((item) => (
            <NavLink
              key={item.name}
              to={item.path}
              className={({ isActive }) =>
                cn(
                  "group flex items-center rounded-md px-3 py-2 text-sm font-medium transition-colors",
                  isActive
                    ? "bg-primary/10 text-primary"
                    : "text-secondary-text hover:bg-card hover:text-text"
                )
              }
              onClick={() => setIsOpen(false)}
            >
              {({ isActive }) => (
                <>
                  <item.icon
                    className={cn(
                      "mr-3 h-5 w-5 flex-shrink-0 transition-colors",
                      isActive ? "text-primary" : "text-secondary-text group-hover:text-text"
                    )}
                    aria-hidden="true"
                  />
                  {item.name}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="flex shrink-0 border-t border-border p-4">
          <div className="w-full text-center">
            <span className="text-xs text-secondary-text font-medium">LogHawk AI v2.0</span>
          </div>
        </div>
      </aside>
    </>
  );
}
