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

  const request = async (table, method, payload, query, options = {}) => {
    const url = new URL(`${config.url.replace(/\/$/, "")}/rest/v1/${table}`);

    if (query) {
      Object.entries(query).forEach(([key, value]) => {
        url.searchParams.append(key, value);
      });
    }

    const returnMinimal = method === "POST" && !options.returning;

    const response = await fetch(url.toString(), {
      method,
      headers: {
        apikey: config.anonKey,
        Authorization: `Bearer ${config.anonKey}`,
        "Content-Type": "application/json",
        Prefer: returnMinimal ? "return=minimal" : "return=representation",
      },
      body: payload === undefined ? undefined : JSON.stringify(payload),
    });

    const text = await response.text();
    let data = null;
    
    try {
      data = text ? JSON.parse(text) : null;
    } catch (e) {
      console.error("JSON parse error:", e, "Response text:", text);
    }

    if (!response.ok) {
      const errorMessage = data?.message || data?.hint || data?.error || `Supabase request failed with ${response.status}`;
      console.error(`[Supabase RLS Error] ${method} ${table}:`, errorMessage, data);
      
      return {
        data: null,
        error: {
          message: errorMessage,
          status: response.status,
          details: data,
        },
      };
    }

    return { data, error: null };
  };

  window.juviesSupabase = {
    from(table) {
      return {
        select(columns = "*") {
          return {
            async then(onFulfilled, onRejected) {
              try {
                const result = await request(table, "GET", undefined, { select: columns });
                return onFulfilled(result);
              } catch (e) {
                return onRejected(e);
              }
            },
            async catch(onRejected) {
              try {
                return await request(table, "GET", undefined, { select: columns });
              } catch (e) {
                return onRejected(e);
              }
            },
          };
        },
        insert(payload, options) {
          return request(table, "POST", payload, undefined, options);
        },
      };
    },
  };

  window.juviesSupabaseReady = true;
})();
