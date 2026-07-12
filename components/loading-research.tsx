"use client";

import { motion } from "framer-motion";
import { Activity, Newspaper, Sparkles, WalletCards } from "lucide-react";
import { Card } from "@/components/ui/card";

const steps = [
  { label: "Identity", icon: Sparkles },
  { label: "Financials", icon: WalletCards },
  { label: "News", icon: Newspaper },
  { label: "Decision", icon: Activity }
];

export function LoadingResearch() {
  return (
    <Card className="glass-panel overflow-hidden p-5">
      <div className="grid gap-4 md:grid-cols-4">
        {steps.map((step, index) => {
          const Icon = step.icon;
          return (
            <motion.div
              key={step.label}
              initial={{ opacity: 0.35, y: 8 }}
              animate={{ opacity: [0.35, 1, 0.55], y: [8, 0, 8] }}
              transition={{ duration: 1.8, delay: index * 0.14, repeat: Infinity }}
              className="rounded-lg border bg-background/65 p-4"
            >
              <Icon className="mb-5 h-5 w-5 text-primary" />
              <div className="h-3 w-24 rounded-full bg-muted" />
              <div className="mt-3 h-2 w-full rounded-full bg-muted" />
              <div className="mt-2 h-2 w-2/3 rounded-full bg-muted" />
            </motion.div>
          );
        })}
      </div>
    </Card>
  );
}
