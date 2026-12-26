"use client";

import { useId } from "react";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type TextControlProps = {
  label: string;
  description?: string;
  value: string;
  onChange: (value: string) => void;
};

export function TextControl({ label, description, value, onChange }: TextControlProps) {
  const id = useId();

  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>
      <Input id={id} value={value} onChange={(event) => onChange(event.target.value)} />
      {description && <p className="text-xs text-muted-foreground">{description}</p>}
    </div>
  );
}
