import type { ReactNode } from 'react';

/**
 * A link that accepts the click but goes nowhere — used for destinations
 * that are not part of this site (so no visitor ever leaves it).
 */
export function DeadLink({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <a className={className} href="#" onClick={(e) => e.preventDefault()}>
      {children}
    </a>
  );
}
