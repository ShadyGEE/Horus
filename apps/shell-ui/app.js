import { createWorkspaceSummary } from "../../packages/shell-core/context.js";
import { simulateShellAction } from "../../services/agent-daemon/mock-daemon.js";

const summaryBox = document.getElementById("shellSummary");
const assistantFeed = document.getElementById("assistantFeed");
const approvalList = document.getElementById("approvalList");
const timeline = document.getElementById("timeline");
const summarizeButton = document.getElementById("summarizeButton");
const approveFocusButton = document.getElementById("approveFocusButton");
const contextButtons = Array.from(document.querySelectorAll(".context-button"));

let activeLevel = "level0";
let pendingApproval = null;

function pushFeed(message) {
  const item = document.createElement("div");
  item.className = "feed-item";
  item.textContent = message;
  assistantFeed.prepend(item);
}

function pushTimeline(message) {
  const item = document.createElement("li");
  item.textContent = message;
  timeline.prepend(item);
}

function renderApproval() {
  approvalList.innerHTML = "";

  if (!pendingApproval) {
    const item = document.createElement("li");
    item.innerHTML = '<span class="approved">No pending shell approvals.</span>';
    approvalList.appendChild(item);
    return;
  }

  const item = document.createElement("li");
  item.textContent = `${pendingApproval.proposed_action} Approval required via ${pendingApproval.tool}.`;
  approvalList.appendChild(item);
}

contextButtons.forEach((button) => {
  button.addEventListener("click", () => {
    contextButtons.forEach((entry) => entry.classList.remove("active"));
    button.classList.add("active");
    activeLevel = button.dataset.level;
    summaryBox.textContent = createWorkspaceSummary(activeLevel);
    pushFeed(`Context switched to ${activeLevel}. Lowest sufficient context is preferred.`);
  });
});

summarizeButton.addEventListener("click", () => {
  const action = simulateShellAction(activeLevel);
  summaryBox.textContent = action.summary;
  pendingApproval = action;
  renderApproval();
  pushFeed(action.summary);
  pushFeed(`Proposed action: ${action.proposed_action}`);
  pushTimeline(`Shell Agent proposed focus action using ${action.tool}. Approval pending.`);
});

approveFocusButton.addEventListener("click", () => {
  if (!pendingApproval) {
    pushFeed("There is no pending approval to execute.");
    return;
  }

  pushFeed("Focus mode approved and notifications muted for 45 minutes.");
  pushTimeline("Approval granted. Focus mode action executed and recorded in audit log.");
  pendingApproval = null;
  renderApproval();
});

summaryBox.textContent = createWorkspaceSummary(activeLevel);
pushFeed("Shell Agent is ready. Start with metadata-only context.");
pushTimeline("Session started. Shell surface loaded.");
renderApproval();
