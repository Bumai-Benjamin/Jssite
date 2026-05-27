(() => {
  const config = window.JUVIES_SUPABASE || {};
  const isConfigured =
    typeof config.url === "string" &&
    typeof config.anonKey === "string" &&
    config.url.startsWith("https://") &&
    config.anonKey.length > 20 &&
    !config.url.includes("YOUR_") &&
    !config.anonKey.includes("YOUR_");

  if (!isConfigured) {
    window.juviesSupabase = null;
    window.juviesSupabaseReady = false;
    return;
  }

  const request = async (table, method, payload) => {
    const response = await fetch(`${config.url.replace(/\/$/, "")}/rest/v1/${table}`, {
      method,
      headers: {
        apikey: config.anonKey,
        Authorization: `Bearer ${config.anonKey}`,
        "Content-Type": "application/json",
        Prefer: "return=representation",
      },
      body: payload === undefined ? undefined : JSON.stringify(payload),
    });

    const text = await response.text();
    const data = text ? JSON.parse(text) : null;

    if (!response.ok) {
      return {
        data: null,
        error: {
          message: data?.message || data?.hint || `Supabase request failed with ${response.status}`,
          details: data,
        },
      };
    }

    return { data, error: null };
  };

  window.juviesSupabase = {
    from(table) {
      return {
        insert(payload) {
          return request(table, "POST", payload);
        },
      };
    },
  };

  window.juviesSupabaseReady = true;
})();
