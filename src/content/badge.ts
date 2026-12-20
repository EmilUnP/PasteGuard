export function createBadge(): HTMLElement {
  const badge = document.createElement("div");
  badge.className = "badge";
  badge.setAttribute("aria-hidden", "true");

  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("width", "22");
  svg.setAttribute("height", "22");
  svg.setAttribute("viewBox", "0 0 64 64");
  svg.innerHTML = `
    <rect width="64" height="64" rx="16" fill="#102033"></rect>
    <path d="M16 12h22.5L50 23.5V52H16V12Z" fill="#F6F4EF"></path>
    <path d="M38.5 12v11.5H50" fill="#D7EFE8"></path>
    <rect x="22" y="28" width="18" height="3" rx="1.5" fill="#1B7F6A"></rect>
    <rect x="22" y="34.5" width="13" height="3" rx="1.5" fill="#9BB8B0"></rect>
    <path d="M43.2 34.4c3.1 1.4 5.8 1.6 7 1.7v5.6c0 4.1-2.6 7-7 8.6-4.4-1.6-7-4.5-7-8.6v-5.6c1.2-.1 3.9-.3 7-1.7Z" fill="#1B7F6A"></path>
    <path d="M40.2 41.4 42.4 43.6 46.8 39.1" fill="none" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"></path>
  `;
  badge.append(svg);
  return badge;
}
