import { resolveProviders } from "../../services/agent-daemon/mock-daemon.js";

const sharedModeButton = document.getElementById("sharedModeButton");
const separateModeButton = document.getElementById("separateModeButton");
const separateFields = document.getElementById("separateFields");
const providerForm = document.getElementById("providerForm");
const validateButton = document.getElementById("validateButton");
const skipButton = document.getElementById("skipButton");
const routingPreview = document.getElementById("routingPreview");
const validationStatus = document.getElementById("validationStatus");

const primaryProvider = document.getElementById("primaryProvider");
const primaryApiKey = document.getElementById("primaryApiKey");
const primaryBaseUrl = document.getElementById("primaryBaseUrl");
const shellModel = document.getElementById("shellModel");
const terminalModel = document.getElementById("terminalModel");
const terminalProvider = document.getElementById("terminalProvider");
const terminalApiKey = document.getElementById("terminalApiKey");
const terminalBaseUrl = document.getElementById("terminalBaseUrl");
const terminalSeparateModel = document.getElementById("terminalSeparateModel");

let mode = "shared";

function setMode(nextMode) {
  mode = nextMode;
  const shared = nextMode === "shared";
  sharedModeButton.classList.toggle("active", shared);
  separateModeButton.classList.toggle("active", !shared);
  separateFields.classList.toggle("hidden", shared);
  renderPreview();
}

function renderPreview() {
  const routing = resolveProviders(mode);
  const preview = {
    routing,
    profiles: mode === "shared"
      ? [
          {
            id: routing.shared_profile_id,
            provider: primaryProvider.value,
            base_url: primaryBaseUrl.value || null,
            model: shellModel.value,
            secret_ref: `secret://aegis/${routing.shared_profile_id || "profile_default"}/api_key`,
            last_validation_status: "unverified"
          }
        ]
      : [
          {
            id: routing.shell_profile_id,
            provider: primaryProvider.value,
            base_url: primaryBaseUrl.value || null,
            model: shellModel.value,
            secret_ref: `secret://aegis/${routing.shell_profile_id || "profile_default"}/api_key`,
            last_validation_status: "unverified"
          },
          {
            id: routing.terminal_profile_id,
            provider: terminalProvider.value,
            base_url: terminalBaseUrl.value || null,
            model: terminalSeparateModel.value,
            secret_ref: `secret://aegis/${routing.terminal_profile_id || "profile_terminal_local"}/api_key`,
            last_validation_status: "unverified"
          }
        ],
    models: {
      shell: shellModel.value,
      terminal: mode === "shared" ? terminalModel.value : terminalSeparateModel.value
    }
  };

  routingPreview.textContent = JSON.stringify(preview, null, 2);
}

function validateForm() {
  const hasPrimaryKey = primaryApiKey.value.trim().length >= 6;
  const customUrlInvalid =
    primaryBaseUrl.value.trim() !== "" &&
    !/^https?:\/\//i.test(primaryBaseUrl.value.trim());

  if (!hasPrimaryKey) {
    validationStatus.textContent = "Validation failed: primary API key is too short for the prototype validator.";
    return false;
  }

  if (customUrlInvalid) {
    validationStatus.textContent = "Validation failed: custom base URL must start with http:// or https://.";
    return false;
  }

  if (mode === "separate" && terminalApiKey.value.trim().length < 6) {
    validationStatus.textContent = "Validation failed: terminal API key is too short for separate mode.";
    return false;
  }

  validationStatus.textContent = "Validation succeeded. Profiles are reachable in the MVP simulator and can be saved by reference.";
  return true;
}

sharedModeButton.addEventListener("click", () => setMode("shared"));
separateModeButton.addEventListener("click", () => setMode("separate"));

[primaryProvider, primaryApiKey, primaryBaseUrl, shellModel, terminalModel, terminalProvider, terminalApiKey, terminalBaseUrl, terminalSeparateModel]
  .forEach((element) => element.addEventListener("input", renderPreview));

validateButton.addEventListener("click", validateForm);

providerForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const valid = validateForm();
  if (valid) {
    validationStatus.textContent = "Configuration saved in prototype mode. API keys remain conceptual secure references, not plaintext settings.";
  } else {
    validationStatus.textContent += " You may still choose to continue later as unverified.";
  }
});

skipButton.addEventListener("click", () => {
  validationStatus.textContent = "AI features marked disabled until provider configuration is completed later in Settings > AI Providers.";
});

setMode("shared");
