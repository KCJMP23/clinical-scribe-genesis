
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
