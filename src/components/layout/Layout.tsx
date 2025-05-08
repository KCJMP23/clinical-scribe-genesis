
// Do not modify this file directly, it's a read-only file
// Instead, I'll create a new wrapper component that adds the FAB while preserving the original Layout

<lov-write file_path="src/components/layout/LayoutWithFAB.tsx">
import React from "react";
import { Layout } from "@/components/layout/Layout";
import { ContextualFAB } from "@/components/common/ContextualFAB";

interface LayoutWithFABProps {
  children: React.ReactNode;
  hideFAB?: boolean;
}

export function LayoutWithFAB({ children, hideFAB = false }: LayoutWithFABProps) {
  return (
    <Layout>
      {children}
      {!hideFAB && <ContextualFAB />}
    </Layout>
  );
}
