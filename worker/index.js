const CHAT_MODEL = "@cf/zai-org/glm-4.7-flash";
const WHISPER_MODEL = "@cf/openai/whisper-large-v3-turbo";
const IMAGE_MODEL = "@cf/black-forest-labs/flux-1-schnell";
const MAX_MESSAGES = 16;
const MAX_MESSAGE_LENGTH = 8000;
const MAX_AUDIO_BYTES = 2 * 1024 * 1024;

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

function isAuthorized(request, env, url) {
  const origin = request.headers.get("Origin");
  if (origin && origin !== url.origin) return false;
  const authorization = request.headers.get("Authorization") || "";
  const suppliedKey = authorization.startsWith("Bearer ") ? authorization.slice(7) : "";
  return Boolean(env.HUB_ACCESS_KEY && safeEqual(suppliedKey, env.HUB_ACCESS_KEY));
}

function toBase64(buffer) {
  const bytes = new Uint8Array(buffer);
  let binary = "";
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/health") {
      return json({ ok: true, service: "mentalist-ai-hub", aiConfigured: Boolean(env.AI), accessKeyConfigured: Boolean(env.HUB_ACCESS_KEY && env.HUB_ACCESS_KEY.length >= 32), authorized: isAuthorized(request, env, url) });
    }

    if (url.pathname.startsWith("/api/")) {
      if (request.method !== "POST") return json({ error: "Método não permitido." }, 405);
      if (!env.HUB_ACCESS_KEY || env.HUB_ACCESS_KEY.length < 32) return json({ error: "Configure HUB_ACCESS_KEY com pelo menos 32 caracteres no Cloudflare." }, 503);
      if (!isAuthorized(request, env, url)) return json({ error: "Acesso não autorizado. Confira a chave privada do hub." }, 401);
      if (!env.AI) return json({ error: "O binding Workers AI ainda não foi configurado." }, 503);

      if (["/api/chat", "/api/code", "/api/video-plan", "/api/automation-plan"].includes(url.pathname)) {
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
          const result = await env.AI.run(CHAT_MODEL, {
            messages: [
              { role: "system", content: url.pathname === "/api/code" ? "Você é o Mentalist Coding Lab, um engenheiro de software sênior. Responda em português brasileiro. Analise requisitos e código com precisão, proponha soluções seguras, explique decisões e forneça código completo quando solicitado. Use blocos Markdown com linguagem. Nunca afirme que executou, testou ou alterou arquivos. A plataforma não executa código nem modifica repositórios." : url.pathname === "/api/video-plan" ? "Você é o Mentalist Video Studio, especialista em direção, roteiro e prompts para modelos de vídeo. Responda em português brasileiro. Gere um conceito visual, prompt mestre em inglês quando isso melhorar a compatibilidade, sequência de cenas com duração, câmera, movimento, iluminação, continuidade e um negative prompt. Não afirme que gerou vídeo; este módulo apenas prepara materiais de pré-produção porque não há renderizador de vídeo gratuito hospedado." : url.pathname === "/api/automation-plan" ? "Você é o Mentalist Automation Architect, especialista em n8n. Responda em português brasileiro. Gere um fluxo n8n importável em JSON válido, sem Markdown ou comentários, usando nós e conexões plausíveis. Nunca invente credenciais, tokens, IDs de contas ou conexões já configuradas; use placeholders e explique-os em campos de descrição. Não afirme que o fluxo foi executado ou publicado." : "Você é o assistente do Mentalist AI Hub. Responda em português brasileiro por padrão, com clareza, precisão e honestidade. Se não souber algo, diga." },
              ...messages,
            ],
            max_tokens: 1200,
          });
          const choiceContent = result?.choices?.[0]?.message?.content;
          const response = typeof result?.response === "string"
            ? result.response
            : typeof choiceContent === "string"
              ? choiceContent
              : Array.isArray(choiceContent)
                ? choiceContent.map((part) => typeof part?.text === "string" ? part.text : "").join("")
                : "";
          if (!response) return json({ error: "O provedor não retornou uma resposta utilizável." }, 502);
          return json({ response, model: CHAT_MODEL });
        } catch (error) {
          return json({
            error: "Não foi possível gerar a resposta. Verifique a cota diária do Workers AI e tente novamente.",
            detail: error instanceof Error ? error.message.slice(0, 240) : "Erro desconhecido.",
          }, 502);
        }
      }

      if (url.pathname === "/api/transcribe") {
        let form;
        try {
          const length = Number(request.headers.get("Content-Length") || 0);
          if (length > MAX_AUDIO_BYTES + 100_000) return json({ error: "O áudio deve ter no máximo 2 MB." }, 413);
          form = await request.formData();
        } catch {
          return json({ error: "Envie um arquivo de áudio válido." }, 400);
        }
        const audio = form.get("audio");
        if (!(audio instanceof File) || audio.size === 0 || audio.size > MAX_AUDIO_BYTES || !audio.type.startsWith("audio/")) {
          return json({ error: "Selecione um arquivo de áudio de até 2 MB." }, 400);
        }
        try {
          const audioBase64 = toBase64(await audio.arrayBuffer());
          const result = await env.AI.run(WHISPER_MODEL, {
            audio: audioBase64,
            task: "transcribe",
            language: "pt",
          });
          const transcript = typeof result?.text === "string" ? result.text.trim() : "";
          if (!transcript) return json({ error: "Não foi possível identificar fala neste áudio." }, 422);
          return json({ text: transcript, model: WHISPER_MODEL });
        } catch (error) {
          return json({
            error: "Falha na transcrição. Verifique o formato do áudio e a cota diária do Workers AI.",
            detail: error instanceof Error ? error.message.slice(0, 240) : "Erro desconhecido.",
          }, 502);
        }
      }

      if (url.pathname === "/api/image") {
        let body;
        try {
          const raw = await request.text();
          if (raw.length > 5000) return json({ error: "O prompt excede o limite permitido." }, 413);
          body = JSON.parse(raw);
        } catch {
          return json({ error: "Corpo da requisição inválido." }, 400);
        }
        const prompt = typeof body.prompt === "string" ? body.prompt.trim() : "";
        if (!prompt || prompt.length > 1200) return json({ error: "O prompt deve ter entre 1 e 1.200 caracteres." }, 400);
        try {
          const result = await env.AI.run(IMAGE_MODEL, { prompt, steps: 4 });
          if (typeof result?.image !== "string" || !result.image) return json({ error: "O modelo não retornou uma imagem." }, 502);
          return json({ image: `data:image/jpeg;base64,${result.image}`, model: IMAGE_MODEL });
        } catch (error) {
          return json({
            error: "Não foi possível gerar a imagem. Verifique a disponibilidade do modelo e a cota diária do Workers AI.",
            detail: error instanceof Error ? error.message.slice(0, 240) : "Erro desconhecido.",
          }, 502);
        }
      }

      return json({ error: "Endpoint não encontrado." }, 404);
    }

    return env.ASSETS.fetch(request);
  },
};
