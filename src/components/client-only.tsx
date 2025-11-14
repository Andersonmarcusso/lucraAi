
'use client';

import { useState, useEffect, type ReactNode } from 'react';

/**
 * A component that only renders its children on the client side.
 * This is useful for preventing hydration mismatches when a component
 * renders differently on the server vs. the client (e.g., due to timestamps,
 * random values, or browser-specific APIs).
 */
export default function ClientOnly({ children }: { children: ReactNode }) {
  const [hasMounted, setHasMounted] = useState(false);

  useEffect(() => {
    setHasMounted(true);
  }, []);

  if (!hasMounted) {
    return null; // Or a loading spinner, etc.
  }

  return <>{children}</>;
}
