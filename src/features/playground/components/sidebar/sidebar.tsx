"use client";

import { ColumnsIcon, DatabaseIcon, PaintBrushIcon, RowsIcon } from "@phosphor-icons/react";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

import { ColumnsPanel } from "./columns-panel";
import { DataPanel } from "./data-panel";
import { FooterPanel } from "./footer-panel";
import { StylePanel } from "./style-panel";

const TABS = [
  { value: "style", label: "Style", icon: PaintBrushIcon, panel: StylePanel },
  { value: "data", label: "Data", icon: DatabaseIcon, panel: DataPanel },
  { value: "columns", label: "Columns", icon: ColumnsIcon, panel: ColumnsPanel },
  { value: "footer", label: "Footer", icon: RowsIcon, panel: FooterPanel },
] as const;

export function Sidebar() {
  return (
    <Tabs defaultValue="style" className="gap-0">
      <div className="sticky top-0 z-10 border-b bg-background px-4 py-3">
        <TabsList className="w-full">
          {TABS.map(({ value, label, icon: Icon }) => (
            <TabsTrigger key={value} value={value} className="px-1.5 text-xs">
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
