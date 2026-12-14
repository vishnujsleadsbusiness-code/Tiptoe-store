export type Theme = "dark" | "light";
export const THEME_STORAGE_KEY = "tiptoe-theme";
export const THEME_COLORS: Record<Theme, string> = { dark: "#08090D", light: "#F7F7F5" };

/** Runs in <head> before first paint so the saved theme never flashes. */
export const themeInitScript = `(function(){try{var t=localStorage.getItem("${THEME_STORAGE_KEY}");if(t==="light"||t==="dark"){document.documentElement.setAttribute("data-theme",t);var m=document.querySelector('meta[name="theme-color"]');if(m&&t==="light")m.setAttribute("content","${THEME_COLORS.light}")}}catch(e){}})()`;
