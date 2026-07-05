"use client";

import { useState } from "react";
import type { Tab } from "@/lib/types";
import { Sidebar } from "@/components/Sidebar";
import { TodayTab } from "@/components/tabs/TodayTab";
import { FocusTab } from "@/components/tabs/FocusTab";
import { NotesTab } from "@/components/tabs/NotesTab";

const TABS: Record<Tab, React.ComponentType> = {
  today: TodayTab,
  focus: FocusTab,
  notes: NotesTab,
};

export default function Home() {
  const [activeTab, setActiveTab] = useState<Tab>("today");
  const ActiveTab = TABS[activeTab];

  return (
    <div className="flex h-screen">
      <Sidebar activeTab={activeTab} onTabChange={setActiveTab} />
      <main className="flex-1 overflow-y-auto">
        <div className="mx-auto flex h-full max-w-4xl flex-col px-8 py-10">
          <ActiveTab />
        </div>
      </main>
    </div>
  );
}
