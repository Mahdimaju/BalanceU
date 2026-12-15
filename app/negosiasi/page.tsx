import { Suspense } from "react";
import { NegotiationStudio } from "@/components/negotiation-studio";
import { LoadingPanel } from "@/components/state-panels";

export default function NegosiasiPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-5xl mx-auto p-6">
          <LoadingPanel label="Menyiapkan templat pesan negosiasi..." />
        </div>
      }
    >
      <NegotiationStudio />
    </Suspense>
  );
}
