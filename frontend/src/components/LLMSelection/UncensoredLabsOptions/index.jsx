import { useState, useEffect } from "react";
import System from "@/models/system";

const DEFAULT_MODEL = "deepseek-v4.1-flash-1017-abliterated";

export default function UncensoredLabsOptions({ settings }) {
  const [inputValue, setInputValue] = useState(settings?.UncensoredLabsApiKey);
  const [apiKey, setApiKey] = useState(settings?.UncensoredLabsApiKey);

  return (
    <div className="flex gap-[36px] mt-1.5">
      <div className="flex flex-col w-60">
        <label className="text-white text-sm font-semibold block mb-3">
          UncensoredLabs API Key
        </label>
        <input
          type="password"
          name="UncensoredLabsApiKey"
          className="border-none bg-theme-settings-input-bg text-white placeholder:text-theme-settings-input-placeholder text-sm rounded-lg focus:outline-primary-button active:outline-primary-button outline-none block w-full p-2.5"
          placeholder="UncensoredLabs API Key"
          defaultValue={settings?.UncensoredLabsApiKey ? "*".repeat(20) : ""}
          required={true}
          autoComplete="off"
          spellCheck={false}
          onChange={(e) => setInputValue(e.target.value)}
          onBlur={() => setApiKey(inputValue)}
        />
      </div>

      {!settings?.credentialsOnly && (
        <UncensoredLabsModelSelection settings={settings} apiKey={apiKey} />
      )}
    </div>
  );
}

function UncensoredLabsModelSelection({ settings, apiKey }) {
  const [groupedModels, setGroupedModels] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function findCustomModels() {
      try {
        setLoading(true);
        const { models } = await System.customModels(
          "uncensoredlabs",
          typeof apiKey === "boolean" ? null : apiKey
        );
        if (models?.length > 0) {
          const modelsByOrganization = models.reduce((acc, model) => {
            const org = model.organization || "UncensoredLabs";
            acc[org] = acc[org] || [];
            acc[org].push(model);
            return acc;
          }, {});
          setGroupedModels(modelsByOrganization);
        } else {
          setGroupedModels({});
        }
      } catch (error) {
        console.error("Failed to fetch custom models:", error);
        setGroupedModels({});
      } finally {
        setLoading(false);
      }
    }
    findCustomModels();
  }, [apiKey]);

  const selectedModel = settings?.UncensoredLabsModelPref || DEFAULT_MODEL;

  if (loading || Object.keys(groupedModels).length === 0) {
    return (
      <div className="flex flex-col w-60">
        <label className="text-white text-sm font-semibold block mb-3">
          Chat Model Selection
        </label>
        <select
          name="UncensoredLabsModelPref"
          disabled={true}
          className="border-none bg-theme-settings-input-bg border-gray-500 text-white text-sm rounded-lg block w-full p-2.5"
        >
          <option disabled={true} selected={true}>
            -- loading available models --
          </option>
        </select>
      </div>
    );
  }

  return (
    <div className="flex flex-col w-60">
      <label className="text-white text-sm font-semibold block mb-3">
        Chat Model Selection
      </label>
      <select
        name="UncensoredLabsModelPref"
        required={true}
        defaultValue={selectedModel}
        className="border-none bg-theme-settings-input-bg border-gray-500 text-white text-sm rounded-lg block w-full p-2.5"
      >
        {Object.keys(groupedModels)
          .sort()
          .map((organization) => (
            <optgroup key={organization} label={organization}>
              {groupedModels[organization].map((model) => (
                <option key={model.id} value={model.id}>
                  {model.name || model.id}
                </option>
              ))}
            </optgroup>
          ))}
      </select>
    </div>
  );
}
