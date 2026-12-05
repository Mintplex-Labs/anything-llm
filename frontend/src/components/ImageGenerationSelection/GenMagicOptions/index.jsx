import { useState } from "react";
import ImageModelSelection from "../ImageModelSelection";
import ImageDimensionSelection from "../ImageDimensionSelection";

export default function GenMagicImageOptions({ settings }) {
  const [inputValue, setInputValue] = useState(
    settings?.ImageGenerationGenMagicApiKey
  );
  const [apiKey, setApiKey] = useState(settings?.ImageGenerationGenMagicApiKey);

  return (
    <div className="w-full flex flex-col gap-y-4">
      <div className="w-full flex items-start gap-[36px] mt-1.5">
        <div className="flex flex-col w-60">
          <label className="text-white text-sm font-semibold block mb-3">
            API Key
          </label>
          <input
            type="password"
            name="ImageGenerationGenMagicApiKey"
            className="border-none bg-theme-settings-input-bg text-white placeholder:text-theme-settings-input-placeholder text-sm rounded-lg focus:outline-primary-button active:outline-primary-button outline-none block w-full p-2.5"
            placeholder="GenMagic API Key"
            defaultValue={
              settings?.ImageGenerationGenMagicApiKey ? "*".repeat(20) : ""
            }
            required={true}
            autoComplete="off"
            spellCheck={false}
            onChange={(e) => setInputValue(e.target.value)}
            onBlur={() => setApiKey(inputValue)}
          />
        </div>
        <ImageModelSelection
          provider="genmagic-imggen"
          apiKey={apiKey}
          settings={settings}
        />
        <ImageDimensionSelection
          provider="genmagic-imggen"
          settings={settings}
        />
      </div>
    </div>
  );
}
