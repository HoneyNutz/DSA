"use client";

export default function AppendixContentView({ content }: { content: unknown }) {
  // For now, we render the appendix content JSON in a readable form.
  // Can be extended later with a structured schema similar to DSAContent.
  try {
    const pretty = JSON.stringify(content, null, 2);
    return (
      <pre className="mt-1 text-xs overflow-auto rounded bg-gray-50 p-2 border border-gray-200">{pretty}</pre>
    );
  } catch {
    return (
      <pre className="mt-1 text-xs overflow-auto rounded bg-gray-50 p-2 border border-gray-200">{String(content)}</pre>
    );
  }
}
