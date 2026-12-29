import { LogoMark } from "@/components/logo";

// Runs before the splash is painted, so a reload inside the open app doesn't play it again.
const ONCE = `try{sessionStorage.launched?document.documentElement.dataset.launched="":sessionStorage.launched=1}catch{}`;

/** Plays once when the installed app opens. Pure CSS (see globals.css), so it never waits for JavaScript. */
export function Splash() {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: ONCE }} />
      <div className="splash" aria-hidden="true">
        <LogoMark width={112} height={97} />
        <p className="font-heading text-5xl leading-none">Task Master</p>
      </div>
    </>
  );
}
