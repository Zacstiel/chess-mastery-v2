import {
  ChartNoAxesColumnIncreasing,
  Dumbbell,
  House,
  Swords,
} from "lucide-react";
import "./navigation.css";

const destinations = [
  { label: "Home", href: "#training", icon: House },
  { label: "Play", href: "#play", icon: Swords },
  { label: "Train", href: "#train", icon: Dumbbell },
  { label: "Analyze", href: "#analysis", icon: ChartNoAxesColumnIncreasing },
];

export default function Navigation({ route }: { route: string }) {
  const current = route.split("?")[0];
  const activePage =
    !current || current === "#home" || current === "#continue-training"
      ? "#training"
      : destinations.some((d) => d.href === current)
        ? current
        : "#train";
  return (
    <nav className="primaryNav" aria-label="Primary navigation">
      {destinations.map(({ label, href, icon: Icon }) => {
        const active = activePage === href;
        return (
          <a
            className={`primaryNav__link${active ? " is-active" : ""}`}
            href={href === "#training" ? "#home" : href}
            aria-current={active ? "page" : undefined}
            key={href}
          >
            <Icon aria-hidden="true" size={18} strokeWidth={1.9} />
            <span>{label}</span>
          </a>
        );
      })}
    </nav>
  );
}
