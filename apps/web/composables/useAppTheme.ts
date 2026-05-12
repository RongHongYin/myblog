const STORAGE_KEY = "blog-theme";

export function useAppTheme() {
  const isDark = useState("theme-dark", () => false);

  const syncFromDom = () => {
    if (import.meta.server) {
      return;
    }
    isDark.value = document.documentElement.classList.contains("dark");
  };

  const apply = (dark: boolean) => {
    if (import.meta.server) {
      return;
    }
    document.documentElement.classList.toggle("dark", dark);
    isDark.value = dark;
    localStorage.setItem(STORAGE_KEY, dark ? "dark" : "light");
  };

  const toggle = () => apply(!document.documentElement.classList.contains("dark"));

  onMounted(() => {
    syncFromDom();
  });

  return { isDark, toggle, apply };
}
