"use strict";

(() => {
  const fragment = location.hash;
  // Remove the credential before decoding, displaying, or touching the form.
  history.replaceState(null, "", location.pathname);

  const form = document.getElementById("confirmation");
  const status = document.getElementById("status");
  try {
    const params = new URLSearchParams(fragment.slice(1));
    if ([...params.keys()].length !== 1 || params.getAll("token").length !== 1)
      throw new Error("Invalid link");
    const token = params.get("token");
    if (!token || token.length > 2048 || !/^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(token))
      throw new Error("Invalid link");
    const payload = token.split(".")[0];
    const bytes = Uint8Array.from(atob(payload.replace(/-/g, "+").replace(/_/g, "/")), char => char.charCodeAt(0));
    const claims = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes));
    // Display only. Signature, expiry, purpose, and one-use checks belong to the server.
    if (!claims || !["hide", "keep"].includes(claims.action))
      throw new Error("Invalid link");
    document.getElementById("action").textContent = claims.action === "hide" ? "Hide this post" : "Keep this post";
    document.getElementById("token").value = token;
    status.textContent = "Review your decision below.";
    form.hidden = false;
  } catch {
    status.textContent = "This moderation link is invalid.";
  }
})();
