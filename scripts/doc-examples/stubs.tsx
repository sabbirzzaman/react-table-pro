/**
 * Stand-ins for app-specific modules imported by the docs' migration example, so
 * `pnpm check:export` can type-check that example against a real exported DataTable.
 */
import type { ReactNode } from "react";

export function Tabbar({ children }: { children: ReactNode }) {
  return <div>{children}</div>;
}

export function Avatar({ className, children }: { className?: string; children: ReactNode }) {
  return <span className={className}>{children}</span>;
}
export function AvatarImage({ src }: { src: string }) {
  return <span data-src={src} />;
}
export function AvatarFallback({ children }: { children: ReactNode }) {
  return <span>{children}</span>;
}

export function Badge({
  variant,
  children,
}: {
  variant: "success" | "warning" | "destructive";
  children: ReactNode;
}) {
  return <span data-variant={variant}>{children}</span>;
}

export function usePatientList(): {
  data?: never[];
  meta?: { currentPage: number; perPage: number; total: number };
  isLoading: boolean;
} {
  return { isLoading: false };
}

export const imageURL = (path: string) => path;
export const getAvatarFallback = (name: string) => name.slice(0, 2);

export function AddNewPatient() {
  return <button type="button">Add</button>;
}
export function PatientTableMenu({ patient }: { patient: unknown }) {
  return <button type="button" data-patient={String(patient)} />;
}
