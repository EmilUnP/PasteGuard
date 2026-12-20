export const WARNING_STYLES = `
:host {
  all: initial;
  font-family: "Segoe UI", "Helvetica Neue", Arial, sans-serif;
}

dialog.card {
  display: flex;
  flex-direction: column;
  width: min(460px, calc(100vw - 32px));
  max-height: min(86vh, 740px);
  overflow: hidden;
  margin: auto;
  background: #ffffff;
  color: #102033;
  border: 1px solid #e4ddd2;
  border-radius: 18px;
  box-shadow: 0 18px 50px rgba(16, 32, 51, 0.16);
  padding: 20px;
}

.body {
  overflow: auto;
  min-height: 0;
  padding-right: 2px;
}

dialog.card::backdrop {
  background: rgba(16, 32, 51, 0.38);
}

.header {
  display: flex;
  gap: 12px;
  align-items: flex-start;
}

.badge {
  width: 36px;
  height: 36px;
  border-radius: 12px;
  background: #f6f4ef;
  display: flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 auto;
}

.brand-line {
  margin: 0 0 4px;
  color: #1b7f6a;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.02em;
}

h1 {
  margin: 0;
  font-size: 18px;
  line-height: 1.3;
  font-weight: 700;
}

.subtitle {
  margin: 6px 0 0;
  color: #5c675f;
  font-size: 13px;
  line-height: 1.5;
}

.meta {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin: 16px 0 12px;
}

.pill {
  border: 1px solid #e4e8f0;
  background: #f7f8fb;
  border-radius: 999px;
  padding: 4px 10px;
  font-size: 12px;
  color: #24344d;
}

.pill.risk-high {
  background: #fff6eb;
  border-color: #f0d7b8;
  color: #8a4b08;
}

.pill.risk-medium {
  background: #eef3ff;
  border-color: #d5e1ff;
  color: #1f4fbf;
}

.list {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin: 0 0 14px;
  max-height: 220px;
  overflow: auto;
}

.item {
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 10px;
  align-items: start;
  border: 1px solid #e4e8f0;
  border-radius: 12px;
  padding: 10px 12px;
}

.item strong {
  display: block;
  font-size: 13px;
}

.item span, .item small {
  display: block;
  color: #5b6b82;
  font-size: 12px;
  line-height: 1.4;
}

.preview-label {
  font-size: 12px;
  font-weight: 600;
  margin-bottom: 6px;
}

.preview {
  white-space: pre-wrap;
  word-break: break-word;
  background: #f7f8fb;
  border: 1px solid #e4e8f0;
  border-radius: 12px;
  padding: 10px 12px;
  font-size: 12px;
  line-height: 1.5;
  max-height: 140px;
  overflow: auto;
  margin-bottom: 14px;
}

.note, .hint, .confirm {
  font-size: 12px;
  color: #5b6b82;
  line-height: 1.45;
  margin: 0 0 12px;
}

.confirm {
  background: #fff6eb;
  border: 1px solid #f0d7b8;
  color: #8a4b08;
  border-radius: 12px;
  padding: 10px 12px;
}

.actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  justify-content: flex-end;
  flex: 0 0 auto;
  margin-top: 4px;
  padding-top: 12px;
  background: #ffffff;
  border-top: 1px solid #e4e8f0;
}

button {
  appearance: none;
  border-radius: 10px;
  border: 1px solid transparent;
  padding: 9px 12px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
}

button:focus-visible,
input:focus-visible {
  outline: 2px solid #1b7f6a;
  outline-offset: 2px;
}

.ghost {
  background: transparent;
  color: #4b5b73;
}

.secondary {
  background: #ffffff;
  border-color: #d5dbe7;
  color: #0f1c2e;
}

.primary {
  background: #1b7f6a;
  color: #ffffff;
}

@media (max-width: 480px) {
  .actions {
    flex-direction: column-reverse;
  }

  button {
    width: 100%;
  }
}

@media (prefers-reduced-motion: reduce) {
  dialog.card,
  button {
    transition: none;
  }
}
`;
