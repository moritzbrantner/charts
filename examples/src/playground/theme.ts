/** TypeDoc stores its colour scheme under this key, so the gallery and the API reference agree. */
const storageKey = "tsd-theme";

export type ThemeChoice = "dark" | "light" | "os";

export const themeChoices: Array<{ id: ThemeChoice; label: string }> = [
  { id: "os", label: "System" },
  { id: "light", label: "Light" },
  { id: "dark", label: "Dark" },
];

export function readThemeChoice(): ThemeChoice {
  try {
    const saved = window.localStorage.getItem(storageKey);

    return saved === "light" || saved === "dark" ? saved : "os";
  } catch {
    return "os";
  }
}

export function saveThemeChoice(choice: ThemeChoice) {
  try {
    window.localStorage.setItem(storageKey, choice);
  } catch {
    // Without storage the choice lasts until the page closes.
  }
}

/** Applies the choice and, for "os", follows the system until the returned cleanup runs. */
export function applyTheme(choice: ThemeChoice) {
  const system = window.matchMedia("(prefers-color-scheme: dark)");
  const apply = () => {
    const dark = choice === "dark" || (choice === "os" && system.matches);

    document.documentElement.classList.toggle("dark", dark);
  };

  apply();
  system.addEventListener("change", apply);

  return () => system.removeEventListener("change", apply);
}
