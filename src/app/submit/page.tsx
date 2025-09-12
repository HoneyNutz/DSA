import Link from "next/link";
import SubmitWizard from "@/components/SubmitWizard";

export const dynamic = "force-dynamic";

export default function SubmitPage() {
  return (
    <main className="py-8 bg-primary">
      <div className="mx-auto max-w-4xl">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-semibold">Submit a New DSA</h1>
          <p className="mt-3 text-lg text-secondary max-w-2xl mx-auto">
            Create a new Data Sharing Agreement with structured information and document attachments
          </p>
        </div>

        <SubmitWizard />
      </div>
    </main>
  );
}
