import System from "@/models/system";
import { CaretDown, CaretUp } from "@phosphor-icons/react";
import { useState, useEffect } from "react";

const MANUAL_MODEL_ENTRY = "-- Enter model ID manually --";

export default function NeuroRoutersLLMOptions({ settings }) {
  const [inputValue, setInputValue] = useState(settings?.NeuroRoutersApiKey);
  const [apiKey, setApiKey] = useState(settings?.NeuroRoutersApiKey);

  return (
    <div className="w-full flex flex-col gap-y-7">
      <div className="w-full flex items-start gap-[36px] mt-1.5">
        <div className="flex flex-col w-60">
          <label className="text-theme-text-primary text-sm font-semibold block mb-3">
            NeuroRouters API Key
          </label>
          <input
            type="password"
            name="NeuroRoutersApiKey"
            className="border-none bg-theme-settings-input-bg text-theme-text-primary placeholder:text-theme-settings-input-placeholder text-sm rounded-lg focus:outline-primary-button active:outline-primary-button outline-none block w-full p-2.5"
            placeholder="NeuroRouters API Key"
            defaultValue={settings?.NeuroRoutersApiKey ? "*".repeat(20) : ""}
            required={true}
            autoComplete="off"
            spellCheck={false}
            onChange={(e) => setInputValue(e.target.value)}
            onBlur={() => setApiKey(inputValue)}
          />
        </div>
        {!settings?.credentialsOnly && (
          <NeuroRoutersModelSelection settings={settings} apiKey={apiKey} />
        )}
      </div>
      {!settings?.credentialsOnly && <AdvancedControls settings={settings} />}
    </div>
  );
}

function AdvancedControls({ settings }) {
  const [showAdvancedControls, setShowAdvancedControls] = useState(false);

  return (
    <div className="flex flex-col gap-y-4">
      <div className="flex justify-start">
        <button
          type="button"
          onClick={() => setShowAdvancedControls(!showAdvancedControls)}
          className="border-none text-theme-text-primary hover:text-theme-text-secondary flex items-center text-sm"
        >
          {showAdvancedControls ? "Hide" : "Show"} advanced settings
          {showAdvancedControls ? (
            <CaretUp size={14} className="ml-1" />
          ) : (
            <CaretDown size={14} className="ml-1" />
          )}
        </button>
      </div>
      <div hidden={!showAdvancedControls}>
        <div className="flex flex-col w-60">
          <label className="text-theme-text-primary text-sm font-semibold block mb-3">
            Model context window
          </label>
          <input
            type="number"
            name="NeuroRoutersModelTokenLimit"
            className="border-none bg-theme-settings-input-bg text-theme-text-primary placeholder:text-theme-settings-input-placeholder text-sm rounded-lg focus:outline-primary-button active:outline-primary-button outline-none block w-full p-2.5"
            placeholder="Auto-detected (e.g. 128000)"
            defaultValue={settings?.NeuroRoutersModelTokenLimit || ""}
            autoComplete="off"
            onScroll={(e) => e.target.blur()}
            min={1}
            step={1}
          />
          <p className="text-xs leading-[18px] font-base text-theme-text-primary text-opacity-60 mt-2">
            Optional override for the model context window size in tokens.
          </p>
        </div>
      </div>
    </div>
  );
}

function NeuroRoutersModelSelection({ settings, apiKey }) {
  const [groupedModels, setGroupedModels] = useState({});
  const [loading, setLoading] = useState(true);
  const [manualEntry, setManualEntry] = useState(false);

  useEffect(() => {
    async function findCustomModels() {
      if (!apiKey) {
        setGroupedModels({});
        setManualEntry(true);
        setLoading(false);
        return;
      }

      setLoading(true);
      const { models = [] } = await System.customModels("neurorouters", apiKey);
      if (models?.length > 0) {
        const modelsByOrganization = models.reduce((acc, model) => {
          const org = model.organization || "NeuroRouters";
          acc[org] = acc[org] || [];
          acc[org].push(model);
          return acc;
        }, {});
        setGroupedModels(modelsByOrganization);

        const savedModel = settings?.NeuroRoutersModelPref;
        const savedModelInList = models.some(
          (model) => model.id === savedModel
        );
        setManualEntry(!!savedModel && !savedModelInList);
      } else {
        setGroupedModels({});
        setManualEntry(true);
      }
      setLoading(false);
    }
    findCustomModels();
  }, [apiKey]);

  if (loading) {
    return (
      <div className="flex flex-col w-60">
        <label className="text-theme-text-primary text-sm font-semibold block mb-3">
          Chat Model Selection
        </label>
        <select
          name="NeuroRoutersModelPref"
          disabled={true}
          className="border-none bg-theme-settings-input-bg text-theme-text-primary text-sm rounded-lg block w-full p-2.5"
        >
          <option disabled={true} selected={true}>
            -- loading available models --
          </option>
        </select>
      </div>
    );
  }

  if (manualEntry || Object.keys(groupedModels).length === 0) {
    return (
      <div className="flex flex-col w-60">
        <label className="text-theme-text-primary text-sm font-semibold block mb-3">
          Chat Model Selection
        </label>
        <input
          type="text"
          name="NeuroRoutersModelPref"
          className="border-none bg-theme-settings-input-bg text-theme-text-primary placeholder:text-theme-settings-input-placeholder text-sm rounded-lg focus:outline-primary-button active:outline-primary-button outline-none block w-full p-2.5"
          placeholder="Enter API key or type model ID"
          defaultValue={settings?.NeuroRoutersModelPref || ""}
          required={true}
          autoComplete="off"
          spellCheck={false}
        />
        {Object.keys(groupedModels).length > 0 && (
          <button
            type="button"
            onClick={() => setManualEntry(false)}
            className="text-theme-text-secondary hover:text-theme-text-primary text-xs text-left mt-1.5 underline w-fit"
          >
            Select from available models
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col w-60">
      <label className="text-theme-text-primary text-sm font-semibold block mb-3">
        Chat Model Selection
      </label>
      <select
        name="NeuroRoutersModelPref"
        required={true}
        defaultValue={settings?.NeuroRoutersModelPref || ""}
        onChange={(e) => {
          if (e.target.value === MANUAL_MODEL_ENTRY) setManualEntry(true);
        }}
        className="border-none bg-theme-settings-input-bg text-theme-text-primary text-sm rounded-lg block w-full p-2.5"
      >
        {Object.keys(groupedModels)
          .sort()
          .map((organization) => (
            <optgroup key={organization} label={organization}>
              {groupedModels[organization].map((model) => (
                <option key={model.id} value={model.id}>
                  {model.name}
                </option>
              ))}
            </optgroup>
          ))}
        <option disabled={true}>──────────</option>
        <option value={MANUAL_MODEL_ENTRY}>{MANUAL_MODEL_ENTRY}</option>
      </select>
    </div>
  );
}
