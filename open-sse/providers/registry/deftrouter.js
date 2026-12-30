export default {
  id: "deftrouter",
  alias: "deftrouter",
  priority: 120,
  display: {
    name: "Deftrouter",
    icon: "route",
    color: "#334155",
    textIcon: "DR",
    website: "https://deftrouter.com",
    notice: { apiKeyUrl: "https://deftrouter.com/keys" },
  },
  category: "apikey",
  authType: "apikey",
  transport: {
    baseUrl: "https://api.deftrouter.com/v1/chat/completions",
    validateUrl: "https://api.deftrouter.com/v1/models",
    auth: { combined: true, header: "Authorization", scheme: "bearer" },
  },
  // The full catalog also includes non-chat models.
  models: [{ id: "gpt-6.3-astra", name: "GPT-6.3 Astra" }],
  serviceKinds: ["llm"],
};
