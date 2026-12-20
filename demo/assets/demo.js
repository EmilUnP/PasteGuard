const fakeSamples = {
  githubToken: `token ghp_${"a".repeat(36)}`,
  openaiProjectKey: `openai sk-${"proj"}-${"abcdefghijklmnopqrstuvwxyz1234"}`,
  slackWebhook: `https://${"hooks.slack.com"}/${"services"}/T00000000/B00000000/${"X".repeat(24)}`,
  stripeWebhook: `whsec_${"abcdefghijklmnopqrstuvwxyz123456"}`,
  awsKeys: `${"AKIA"}${"IOSFODNN7EXAMPLE"}\nAWS_SECRET_ACCESS_KEY=${"wJalrXUtnFEMI"}/${"K7MDENG"}/${"bPxRfiCYEXAMPLEKEY"}`,
  envDump: `OPENAI_API_KEY=sk-${"abcdefghijklmnopqrstuvwxyz123456"}\nDATABASE_URL=Server=db.internal;Password=Sup3rSecret!;Uid=app;\nAWS_ACCESS_KEY_ID=${"AKIA"}${"IOSFODNN7EXAMPLE"}`,
  chatMessage: `Can you paste this into the ticket? Contact <jane.doe@example.com> or call +44 20 7946 0958. Token: ghp_${"a".repeat(36)}`,
  opensshKey: `-----BEGIN OPENSSH PRIVATE KEY-----\nb3BlbnNzaC1rZXktdjEAAAAABG5vbmUAAAAEbm9uZQAAAAAAAAABAAAAMwAAAAtzc2gtZW\n-----END OPENSSH PRIVATE KEY-----`,
};

function copyText(text) {
  if (navigator.clipboard?.writeText) {
    return navigator.clipboard.writeText(text);
  }

  const area = document.createElement("textarea");
  area.value = text;
  document.body.append(area);
  area.select();
  document.execCommand("copy");
  area.remove();
  return Promise.resolve();
}

for (const sample of document.querySelectorAll("[data-sample]")) {
  const source = sample.querySelector("pre");
  const button = sample.querySelector("[data-copy]");
  if (!source || !button) continue;

  const secretName = source.getAttribute("data-secret");
  if (secretName && fakeSamples[secretName]) {
    source.textContent = fakeSamples[secretName];
  }

  button.addEventListener("click", async () => {
    await copyText(source.textContent ?? "");
    const original = button.textContent;
    button.textContent = "Copied";
    window.setTimeout(() => {
      button.textContent = original;
    }, 1200);
  });
}
