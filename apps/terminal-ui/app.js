import { simulateTerminalTurn } from "../../services/agent-daemon/mock-daemon.js";

const output = document.getElementById("output");
const form = document.getElementById("terminalForm");
const input = document.getElementById("commandInput");
const classificationText = document.getElementById("classificationText");
const repairBox = document.getElementById("repairBox");
const insertFixButton = document.getElementById("insertFixButton");

let lastSuggestedCommand = "";

function addLine(text, kind = "") {
  const line = document.createElement("div");
  line.className = `line ${kind}`.trim();
  line.textContent = text;
  output.appendChild(line);
  output.scrollTop = output.scrollHeight;
}

function updateRepairBox(repair) {
  if (!repair) {
    repairBox.textContent = "No repair suggestion yet.";
    lastSuggestedCommand = "";
    return;
  }

  lastSuggestedCommand = repair.suggested_command;
  repairBox.textContent =
    `Summary: ${repair.summary}\nCause: ${repair.cause}\nSuggested: ${repair.suggested_command || "None"}\nRisk: ${repair.risk}`;
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const value = input.value.trim();
  if (!value) {
    return;
  }

  addLine(`horus@aegis:~$ ${value}`, "command");
  const result = simulateTerminalTurn(value);
  classificationText.textContent = `${result.classification.kind}: ${result.classification.reason}`;

  if (result.approval_required) {
    addLine(result.message, "warn");
    updateRepairBox(null);
  } else if (result.execution?.success) {
    addLine(result.execution.stdout);
    updateRepairBox(null);
  } else if (result.execution && !result.execution.success) {
    addLine(result.execution.stderr, "error");
    addLine(`AI repair: ${result.repair.summary}`, "warn");
    updateRepairBox(result.repair);
  } else if (result.ai_response) {
    addLine(result.ai_response);
    updateRepairBox(null);
  }

  input.value = "";
});

insertFixButton.addEventListener("click", () => {
  if (!lastSuggestedCommand) {
    classificationText.textContent = "No suggested command is currently available.";
    return;
  }

  input.value = lastSuggestedCommand;
  classificationText.textContent = "Suggested command inserted into the terminal input.";
  input.focus();
});

addLine("Terminal Agent ready. Valid commands run normally, invalid input falls back to AI.");
