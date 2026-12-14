"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { SizeGuideTable, sizeCharts, type SizeChartKey } from "@/components/products/SizeGuideTable";
import { cn } from "@/lib/utils";

const keys = Object.keys(sizeCharts) as SizeChartKey[];

export function SizeGuideTabs() {
  const [tab, setTab] = useState<SizeChartKey>("men");
  return (
    <div>
      <div role="tablist" aria-label="Size charts" className="mb-6 inline-flex rounded-full border border-line bg-surface p-1">
        {keys.map((k) => (
          <button
            key={k}
            role="tab"
            type="button"
            id={`tab-${k}`}
            aria-selected={tab === k}
            aria-controls={`panel-${k}`}
            onClick={() => setTab(k)}
            className={cn("relative rounded-full px-6 py-2.5 text-sm font-semibold transition", tab === k ? "text-onlime" : "text-muted hover:text-white")}
          >
            {tab === k && <motion.span layoutId="size-tab" className="absolute inset-0 rounded-full bg-lime" transition={{ type: "spring", damping: 30, stiffness: 400 }} />}
            <span className="relative">{sizeCharts[k].label}</span>
          </button>
        ))}
      </div>
      <motion.div key={tab} role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
        <SizeGuideTable chart={tab} />
      </motion.div>
    </div>
  );
}
