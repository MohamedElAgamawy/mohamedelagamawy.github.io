import { Suspense, lazy, useEffect, useState } from "react";
import { AllProjects } from "../../shared/ui";
import { TicTacToe } from "./TicTacToe";
// The 3D part is big, so it only loads when it is needed.
const Frogger = lazy(() => import("./Frogger"));
export function App() {
  const at = () => (location.hash === "#tictactoe" ? "tictactoe" : "frogger"), [game, setGame] = useState(at); useEffect(() => { const go = () => setGame(at()); addEventListener("hashchange", go); return () => removeEventListener("hashchange", go); }, []);
  return <><header><AllProjects /><nav aria-label="Games"><a href="#frogger" aria-current={game === "frogger" ? "page" : undefined}>Frogger</a><a href="#tictactoe" aria-current={game === "tictactoe" ? "page" : undefined}>Tic-tac-toe</a></nav></header><main>{game === "frogger" ? <Suspense fallback={<p className="wait">Loading the game…</p>}><Frogger /></Suspense> : <TicTacToe />}</main><footer>Both were team projects at university, in C++ and for Android. I rebuilt them for the browser, and Frogger is now in 3D with Three.js.</footer></>;
}
