"use client";

import { Check } from "lucide-react";
import React, { useCallback, useEffect, useState } from "react";

export function useToast(): [React.ReactNode, (message: string) => void] {
  const [toast, setToast] = useState<{ message: string } | null>(null);
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 2500);
    return () => clearTimeout(timer);
  }, [toast]);
  const show = useCallback((message: string) => setToast({ message }), []);
  return [
    <div key="toast" role="status" className="fixed bottom-24 right-6 z-50">
      {toast && (
        <div className="bg-[#5F252D] text-[#F4EFE6] px-5 py-3 rounded-full shadow-lg flex items-center gap-2 text-sm font-medium">
          <Check className="w-4 h-4" />
          {toast.message}
        </div>
      )}
    </div>,
    show,
  ];
}
