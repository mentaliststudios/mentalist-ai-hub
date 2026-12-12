const MODEL = "@cf/meta/llama-3.2-3b-instruct";
const MAX_MESSAGES = 16;
const MAX_MESSAGE_LENGTH = 8000;

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });
}

function safeEqual(a, b) {
  if (typeof a !== "string" || typeof b !== "string" || a.length !== b.length) return false;
  let result = 0;
  for (let i = 0; i < a.length; i += 1) result |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return result === 0;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/health") {
      return json({ ok: true, service: "mentalist-ai-hub", chatConfigured: Boolean(env.AI && env.HUB_ACCESS_KEY) });
    }

    if (url.pathname === "/api/chat") {
      if (request.method !== "POST") return json({ error: "Método não permitido." }, 405);
      const origin = request.headers.get("Origin");
      if (origin && origin !== url.origin) return json({ error: "Origem não autorizada." }, 403);
      if (!env.AI) return json({ error: "O binding Workers AI ainda não foi configurado." }, 503);
      if (!env.HUB_ACCESS_KEY) return json({ error: "A chave de acesso do hub ainda não foi configurada no Cloudflare." }, 503);

      const authorization = request.headers.get("Authorization") || "";
      const suppliedKey = authorization.startsWith("Bearer ") ? authorization.slice(7) : "";
      if (!safeEqual(suppliedKey, env.HUB_ACCESS_KEY)) return json({ error: "Chave de acesso inválida." }, 401);

      let body;
      try {
        const raw = await request.text();
        if (raw.length > 48_000) return json({ error: "A conversa excede o limite permitido." }, 413);
        body = JSON.parse(raw);
      } catch {
        return json({ error: "Corpo da requisição inválido." }, 400);
      }

      if (!Array.isArray(body.messages) || body.messages.length === 0 || body.messages.length > MAX_MESSAGES) {
        return json({ error: "Envie entre 1 e 16 mensagens." }, 400);
      }

      const messages = [];
      for (const message of body.messages) {
        if (!message || !["user", "assistant"].includes(message.role) || typeof message.content !== "string") {
          return json({ error: "Formato de mensagem inválido." }, 400);
        }
        const content = message.content.trim();
        if (!content || content.length > MAX_MESSAGE_LENGTH) {
          return json({ error: "Cada mensagem deve ter até 8.000 caracteres." }, 400);
        }
        messages.push({ role: message.role, content });
      }

      try {
        const result = await env.AI.run(MODEL, {
          messages: [
            { role: "system", content: "Você é o assistente do Mentalist AI Hub. Responda em português brasileiro por padrão, com clareza, precisão e honestidade. Se não souber algo, diga." },
            ...messages,
          ],
          max_tokens: 1200,
        });
        const response = typeof result?.response === "string" ? result.response : "";
        if (!response) return json({ error: "O provedor não retornou uma resposta utilizável." }, 502);
        return json({ response, model: MODEL });
      } catch (error) {
        return json({
          error: "Não foi possível gerar a resposta. Verifique a cota diária do Workers AI e tente novamente.",
          detail: error instanceof Error ? error.message.slice(0, 240) : "Erro desconhecido.",
        }, 502);
      }
    }

    return env.ASSETS.fetch(request);
  },
};
