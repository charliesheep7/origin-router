import { beforeEach, describe, expect, it, vi } from "vitest";
import REGISTRY from "open-sse/providers/registry/index.js";
import { APIKEY_PROVIDERS } from "@/shared/constants/providers.js";
import { getDefaultModel } from "open-sse/config/providerModels.js";
import { PROVIDERS } from "open-sse/config/providers.js";
import { DefaultExecutor } from "open-sse/executors/default.js";
import { proxyAwareFetch } from "open-sse/utils/proxyFetch.js";

vi.mock("open-sse/utils/proxyFetch.js", () => ({ proxyAwareFetch: vi.fn() }));

const provider = "deftrouter";
const model = "gpt-6.3-astra";

describe("Deftrouter chat", () => {
  beforeEach(() => vi.clearAllMocks());

  it("offers one API key entry and validates with the model list", () => {
    expect(REGISTRY.flat().filter((entry) => entry.id === provider)).toHaveLength(1);
    expect(APIKEY_PROVIDERS[provider]).toMatchObject({ name: "Deftrouter", alias: provider });
    expect(getDefaultModel(provider)).toBe(model);
    expect(PROVIDERS[provider].validateUrl).toBe("https://api.deftrouter.com/v1/models");
  });

  it("sends one bearer-authenticated request and passes through the chat response", async () => {
    const messages = [{ role: "user", content: "こんにちは 🌍" }];
    const reply = { choices: [{ message: { role: "assistant", content: "Hello!" } }] };
    proxyAwareFetch.mockResolvedValueOnce(Response.json(reply));

    const { response } = await new DefaultExecutor(provider).execute({
      model,
      body: { model, messages, stream: false },
      stream: false,
      credentials: { apiKey: "fixture" },
    });

    expect(proxyAwareFetch).toHaveBeenCalledTimes(1);
    const [url, request] = proxyAwareFetch.mock.calls[0];
    expect(url).toBe("https://api.deftrouter.com/v1/chat/completions");
    expect(request.method).toBe("POST");
    expect(request.headers.Authorization).toBe("Bearer fixture");
    expect(JSON.parse(request.body)).toEqual({ model, messages, stream: false });
    expect(await response.json()).toEqual(reply);
  });

  it("passes an unauthorized response back without trying another endpoint", async () => {
    proxyAwareFetch.mockResolvedValueOnce(new Response(null, { status: 401 }));
    const { response } = await new DefaultExecutor(provider).execute({
      model,
      body: { model, messages: [{ role: "user", content: "test" }], stream: true },
      stream: true,
      credentials: { apiKey: "invalid" },
    });
    expect(response.status).toBe(401);
    expect(proxyAwareFetch).toHaveBeenCalledTimes(1);
    expect(JSON.parse(proxyAwareFetch.mock.calls[0][1].body).stream).toBe(true);
  });
});
