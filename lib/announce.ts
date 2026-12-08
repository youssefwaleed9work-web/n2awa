/** sessionStorage key: the announcement bar was closed in this browsing session (components/AnnounceBar.tsx). */
export const ANNC_KEY = "naqawa-annc-closed";
/** Runs before the bar is painted (app/(site)/layout.tsx), so a bar closed earlier in the session never flashes. */
export const ANNC_BOOT = `try{if(sessionStorage.getItem(${JSON.stringify(ANNC_KEY)}))document.documentElement.classList.add("anncOff")}catch(e){}`;
