import type { ReactNode } from "react";
import type { Program } from "@/services/gateway";
import ProgramCard from "./ProgramCard";

interface ProgramGridProps {
  programs: Program[];
  /** Shown when there are no active programs. */
  empty: ReactNode;
}

const ProgramGrid = ({ programs, empty }: ProgramGridProps) =>
  programs.length === 0 ? (
    <>{empty}</>
  ) : (
    <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {programs.map((p) => (
        <li key={p.id}>
          <ProgramCard program={p} />
        </li>
      ))}
    </ul>
  );

export default ProgramGrid;
