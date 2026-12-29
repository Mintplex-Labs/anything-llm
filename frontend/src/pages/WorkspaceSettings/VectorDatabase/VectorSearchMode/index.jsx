import { useState } from "react";
import { SavedIndicator } from "@/components/AutosaveForm";

// All built-in vector DB providers normalize similarity results through
// VectorDatabase.rerankedSimilarityResponse() so reranking works uniformly.
const supportedVectorDBs = [
  "lancedb",
  "pgvector",
  "chroma",
  "pinecone",
  "zilliz",
  "qdrant",
  "weaviate",
  "milvus",
  "astra",
];
const hint = {
  default: {
    title: "Default",
    description:
      "This is the fastest performance, but may not return the most relevant results leading to model hallucinations.",
  },
  rerank: {
    title: "Accuracy Optimized",
    description:
      "LLM responses may take longer to generate, but your responses will be more accurate and relevant.",
  },
};

export default function VectorSearchMode({ workspace }) {
  const [selection, setSelection] = useState(
    workspace?.vectorSearchMode ?? "default"
  );
  if (!workspace?.vectorDB || !supportedVectorDBs.includes(workspace?.vectorDB))
    return null;

  return (
    <div className="flex flex-col">
      <div className="flex flex-col gap-y-[8px]">
        <label htmlFor="name" className="block input-label">
          Search Preference
          <SavedIndicator name="vectorSearchMode" />
        </label>
        <p className="text-white text-opacity-60 text-xs font-medium">
          {hint[selection]?.description}
        </p>
      </div>
      <select
        name="vectorSearchMode"
        value={selection}
        className="border-none bg-theme-settings-input-bg text-white text-sm mt-2 rounded-lg focus:outline-primary-button active:outline-primary-button outline-none block w-full p-2.5"
        onChange={(e) => setSelection(e.target.value)}
        required={true}
      >
        <option value="default">Default</option>
        <option value="rerank">Accuracy Optimized</option>
      </select>
    </div>
  );
}
