"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { useEffect } from "react";

export default function SearchPage() {
  const searchParams = useSearchParams();
  const router = useRouter();

  useEffect(() => {
    // Redirect to home page with search parameters
    const params = new URLSearchParams(searchParams.toString());
    router.replace(`/${params.toString() ? `?${params.toString()}` : ""}`);
  }, [searchParams, router]);

  return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="text-secondary md-body-large">Redirecting...</div>
    </div>
  );
}
