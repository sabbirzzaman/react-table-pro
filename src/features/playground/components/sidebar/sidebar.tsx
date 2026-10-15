"use client";

import { ColumnsIcon, DatabaseIcon, PaintBrushIcon } from "@phosphor-icons/react";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

import { ColumnsPanel } from "./columns-panel";
import { DataPanel } from "./data-panel";
import { StylePanel } from "./style-panel";

const TABS = [
  { value: "style", label: "Style", icon: PaintBrushIcon, panel: StylePanel },
  { value: "data", label: "Data", icon: DatabaseIcon, panel: DataPanel },
  { value: "columns", label: "Columns", icon: ColumnsIcon, panel: ColumnsPanel },
] as const;

export function Sidebar() {
  return (
    <Tabs defaultValue="style" className="gap-0">
      <div className="sticky top-0 z-10 border-b bg-background px-4 py-3">
        <TabsList className="w-full">
          {TABS.map(({ value, label, icon: Icon }) => (
            <TabsTrigger key={value} value={value}>
              <Icon />
              {label}
            </TabsTrigger>
          ))}
        </TabsList>
      </div>

      {TABS.map(({ value, panel: Panel }) => (
        <TabsContent key={value} value={value}>
          <Panel />
        </TabsContent>
      ))}
    </Tabs>
  );
}
