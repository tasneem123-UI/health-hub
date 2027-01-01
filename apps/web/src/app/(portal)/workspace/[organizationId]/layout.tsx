import type { ReactNode } from 'react';
import { Workspace } from '../../../../features/organizations/Workspace';
export default function WorkspaceLayout({ children }: { children: ReactNode }) {
  return <Workspace>{children}</Workspace>;
}
