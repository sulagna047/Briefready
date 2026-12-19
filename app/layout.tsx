import "./globals.css";
import Nav from "./Nav";
import Splash from "./Splash";
export const metadata = { title: "BriefReady", description: "Vague request in, clear brief out." };
export default function Root({ children }: { children: React.ReactNode }) {
  return (<html lang="en"><body><Splash /><Nav />{children}</body></html>);
}
