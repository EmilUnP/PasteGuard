const NOTICE_STYLES = `
  .notice {
    position: fixed;
    right: 16px;
    bottom: 16px;
    z-index: 2147483647;
    max-width: 320px;
    background: #ffffff;
    color: #0f1c2e;
    border: 1px solid #e4e8f0;
    border-radius: 12px;
    box-shadow: 0 10px 30px rgba(15, 28, 46, 0.12);
    padding: 12px 14px;
    font: 13px/1.45 "Segoe UI", Arial, sans-serif;
  }
`;

export function showAnalysisNotice(message: string): void {
  document.getElementById("pasteguard-notice-root")?.remove();

  const host = document.createElement("div");
  host.id = "pasteguard-notice-root";
  const shadow = host.attachShadow({ mode: "closed" });
  const style = document.createElement("style");
  style.textContent = NOTICE_STYLES;
  const notice = document.createElement("div");
  notice.className = "notice";
  notice.setAttribute("role", "status");
  notice.textContent = message;
  shadow.append(style, notice);
  document.documentElement.append(host);
  window.setTimeout(() => host.remove(), 4200);
}
