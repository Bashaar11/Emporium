"use client";

import { useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { AppContextProvider } from "@/store/AppContext";
import { Toaster } from "sonner";

export default function Providers({ children }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 60 * 1000,
          },
        },
      }),
  );

  return (
    <QueryClientProvider client={queryClient}>
      <AppContextProvider>
        <Toaster position="bottom-right" richColors closeButton />
        {children}
      </AppContextProvider>
    </QueryClientProvider>
  );
}
