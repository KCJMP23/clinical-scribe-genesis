
import { useState, useEffect } from "react";
import { HomePage } from "@/components/video-platform/HomePage";
import { Layout } from "@/components/layout/Layout";

export default function VideosPage() {
  return (
    <Layout>
      <HomePage />
    </Layout>
  );
}
