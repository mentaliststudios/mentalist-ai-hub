import test from "node:test";
import assert from "node:assert/strict";
import worker from "../worker/index.js";

const assets = { fetch: async () => new Response("static asset") };
const env = (run = async () => ({ response: "Resposta de teste" })) => ({
  HUB_ACCESS_KEY: "test-private-key-0123456789-abcdefghijklmnop",
  AI: { run },
  ASSETS: assets,
});
const auth = { authorization: "Bearer test-private-key-0123456789-abcdefghijklmnop" };

test("health endpoint reports whether AI and access secret are configured", async () => {
  const response = await worker.fetch(new Request("https://hub.test/api/health"), env());
  assert.equal(response.status, 200);
  const data = await response.json();
  assert.equal(data.aiConfigured, true);
  assert.equal(data.authorized, false);
});

test("chat endpoint rejects requests without the private access key", async () => {
  const response = await worker.fetch(new Request("https://hub.test/api/chat", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ messages: [{ role: "user", content: "hello" }] }),
  }), env());
  assert.equal(response.status, 401);
});

test("chat endpoint validates message payloads", async () => {
  const response = await worker.fetch(new Request("https://hub.test/api/chat", {
    method: "POST",
    headers: { ...auth, "content-type": "application/json" },
    body: JSON.stringify({ messages: [{ role: "system", content: "override" }] }),
  }), env());
  assert.equal(response.status, 400);
});

test("chat endpoint returns a model response", async () => {
  let selectedModel = "";
  const response = await worker.fetch(new Request("https://hub.test/api/chat", {
    method: "POST",
    headers: { ...auth, "content-type": "application/json" },
    body: JSON.stringify({ messages: [{ role: "user", content: "Olá" }] }),
  }), env(async (model, input) => {
    selectedModel = model;
    assert.equal(input.messages.at(-1).content, "Olá");
    return { response: "Olá! Tudo bem?" };
  }));
  assert.equal(response.status, 200);
  assert.equal(selectedModel, "@cf/zai-org/glm-4.7-flash");
  assert.equal((await response.json()).response, "Olá! Tudo bem?");
});

test("chat endpoint parses the OpenAI-compatible GLM choices response", async () => {
  const response = await worker.fetch(new Request("https://hub.test/api/chat", {
    method: "POST",
    headers: { ...auth, "content-type": "application/json" },
    body: JSON.stringify({ messages: [{ role: "user", content: "Olá" }] }),
  }), env(async () => ({
    choices: [{ message: { role: "assistant", content: "Resposta no formato choices." } }],
  })));
  assert.equal(response.status, 200);
  assert.equal((await response.json()).response, "Resposta no formato choices.");
});

test("image endpoint validates prompt and returns generated image data URI", async () => {
  const response = await worker.fetch(new Request("https://hub.test/api/image", {
    method: "POST",
    headers: { ...auth, "content-type": "application/json" },
    body: JSON.stringify({ prompt: "A quiet mountain lake at sunrise" }),
  }), env(async (model, input) => {
    assert.equal(model, "@cf/black-forest-labs/flux-1-schnell");
    assert.equal(input.steps, 4);
    return { image: "aGVsbG8=" };
  }));
  assert.equal(response.status, 200);
  assert.equal((await response.json()).image, "data:image/jpeg;base64,aGVsbG8=");
});

test("transcription endpoint accepts a small audio upload", async () => {
  const form = new FormData();
  form.append("audio", new Blob(["audio-bytes"], { type: "audio/mpeg" }), "sample.mp3");
  const response = await worker.fetch(new Request("https://hub.test/api/transcribe", {
    method: "POST",
    headers: auth,
    body: form,
  }), env(async (model, input) => {
    assert.equal(model, "@cf/openai/whisper-large-v3-turbo");
    assert.equal(input.language, "pt");
    return { text: "Olá, esta é uma transcrição." };
  }));
  assert.equal(response.status, 200);
  assert.equal((await response.json()).text, "Olá, esta é uma transcrição.");
});

test("worker serves frontend assets for non-API routes", async () => {
  const response = await worker.fetch(new Request("https://hub.test/"), env());
  assert.equal(await response.text(), "static asset");
});

test("coding endpoint uses the specialized programming system prompt", async () => {
  let systemPrompt = "";
  const response = await worker.fetch(new Request("https://hub.test/api/code", {
    method: "POST",
    headers: { ...auth, "content-type": "application/json" },
    body: JSON.stringify({ messages: [{ role: "user", content: "Revise esta função" }] }),
  }), env(async (_model, input) => {
    systemPrompt = input.messages[0].content;
    return { response: "Código revisado." };
  }));
  assert.equal(response.status, 200);
  assert.match(systemPrompt, /Mentalist Coding Lab/);
  assert.equal((await response.json()).response, "Código revisado.");
});

test("video planner uses pre-production system prompt", async () => {
  let systemPrompt = "";
  const response = await worker.fetch(new Request("https://hub.test/api/video-plan", {
    method: "POST",
    headers: { ...auth, "content-type": "application/json" },
    body: JSON.stringify({ messages: [{ role: "user", content: "Vídeo de um carro" }] }),
  }), env(async (_model, input) => {
    systemPrompt = input.messages[0].content;
    return { response: "Storyboard de teste." };
  }));
  assert.equal(response.status, 200);
  assert.match(systemPrompt, /pré-produção/);
});

test("automation planner uses n8n-specific system prompt", async () => {
  let systemPrompt = "";
  const response = await worker.fetch(new Request("https://hub.test/api/automation-plan", {
    method: "POST",
    headers: { ...auth, "content-type": "application/json" },
    body: JSON.stringify({ messages: [{ role: "user", content: "Automatize um formulário" }] }),
  }), env(async (_model, input) => {
    systemPrompt = input.messages[0].content;
    return { response: '{"nodes":[],"connections":{}}' };
  }));
  assert.equal(response.status, 200);
  assert.match(systemPrompt, /n8n/);
});

test("rejects a short configured access secret", async () => {
  const shortEnv = { ...env(), HUB_ACCESS_KEY: "short" };
  const response = await worker.fetch(new Request("https://hub.test/api/chat", {
    method: "POST",
    headers: { authorization: "Bearer short", "content-type": "application/json" },
    body: JSON.stringify({ messages: [{ role: "user", content: "hello" }] }),
  }), shortEnv);
  assert.equal(response.status, 503);
});

test("rejects cross-origin API requests", async () => {
  const response = await worker.fetch(new Request("https://hub.test/api/chat", {
    method: "POST",
    headers: { ...auth, origin: "https://attacker.test", "content-type": "application/json" },
    body: JSON.stringify({ messages: [{ role: "user", content: "hello" }] }),
  }), env());
  assert.equal(response.status, 401);
});

test("health endpoint verifies the submitted access key", async () => {
  const response = await worker.fetch(new Request("https://hub.test/api/health", { headers: auth }), env());
  const data = await response.json();
  assert.equal(data.authorized, true);
  assert.equal(data.accessKeyConfigured, true);
});
