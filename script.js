// UI text per page language (<html lang>), so the Armenian page has no English leftovers.
const TEXT = {
  en: {
    loading: "Looking up…",
    error: "Couldn't get your IP address. Check your connection and reload the page.",
    copy: "Copy",
    copied: "Copied",
    details: "Details on ipinfo.io",
  },
  hy: {
    loading: "Որոնում է…",
    error: "Չհաջողվեց ստանալ IP հասցեն։ Ստուգեք կապը և թարմացրեք էջը։",
    copy: "Պատճենել",
    copied: "Պատճենված է",
    details: "Մանրամասներ ipinfo.io-ում",
  },
};

const MSG = TEXT[document.documentElement.lang] || TEXT.en;

const display = document.getElementById("ip-address");
const copyButton = document.getElementById("copy-ip");
let copyTimer;

function showLoading() {
  display.className = "ip-output loading";
  display.textContent = MSG.loading;
  copyButton.hidden = true;
}

function showIp(ip) {
  display.className = "ip-output";
  // The IP links to ipinfo.io for details (location, ISP), opened in a new tab.
  const link = document.createElement("a");
  link.href = `https://ipinfo.io/${encodeURIComponent(ip)}`;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
  link.className = "ip-link";
  link.title = MSG.details;
  link.textContent = ip;
  display.replaceChildren(link);
  copyButton.textContent = MSG.copy;
  copyButton.hidden = false;
}

function showError() {
  display.className = "ip-output error";
  display.textContent = MSG.error;
  copyButton.hidden = true;
}

async function getIpAddress() {
  showLoading();
  try {
    const response = await fetch("https://api64.ipify.org?format=json");
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();
    if (!data.ip) throw new Error("No IP in response");
    showIp(data.ip);
  } catch (error) {
    console.error("Error fetching IP address:", error);
    showError();
  }
}

copyButton.addEventListener("click", async () => {
  clearTimeout(copyTimer);
  try {
    await navigator.clipboard.writeText(display.textContent);
    copyButton.textContent = MSG.copied;
    copyTimer = setTimeout(() => (copyButton.textContent = MSG.copy), 1500);
  } catch {
    // Clipboard API unavailable (e.g. plain http): select the IP for manual copy.
    const range = document.createRange();
    range.selectNodeContents(display);
    const sel = window.getSelection();
    sel.removeAllRanges();
    sel.addRange(range);
  }
});

getIpAddress();
