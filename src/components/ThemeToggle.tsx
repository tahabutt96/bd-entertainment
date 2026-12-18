import { useTheme } from "../theme/ThemeProvider";
import { Icon } from "./Icon";

export function ThemeToggle() {
  const { resolved, setMode } = useTheme();
  const next = resolved === "dark" ? "light" : "dark";
  return (
    <button
      type="button"
      onClick={() => setMode(next)}
      className="icon-btn"
      aria-label={`Switch to ${next} mode`}
      title={`Switch to ${next} mode`}
    >
      <span key={resolved} className="animate-spin-in inline-flex">
        <Icon name={resolved === "dark" ? "sun" : "moon"} />
      </span>
    </button>
  );
}
