function parseCookies(cookieHeader) {
  return Object.fromEntries(
    (cookieHeader || "")
      .split(";")
      .map((cookie) => cookie.trim().split("="))
      .filter(([name, value]) => name && value)
  );
}

function renderAuthorizationMessage(status, content) {
  const message = `authorization:github:${status}:${JSON.stringify(content)}`;

  return `<!doctype html>
<html>
  <body>
    <script>
      const authMessage = ${JSON.stringify(message)};
      const receiveMessage = (message) => {
        window.opener.postMessage(authMessage, message.origin);
        window.removeEventListener("message", receiveMessage, false);
      };

      window.addEventListener("message", receiveMessage, false);
      window.opener.postMessage("authorizing:github", "*");
    </script>
  </body>
</html>`;
}

function htmlResponse(status, content, init = {}) {
  return new Response(renderAuthorizationMessage(status, content), {
    ...init,
    headers: {
      "Content-Type": "text/html;charset=UTF-8",
      ...(init.headers || {})
    }
  });
}

export async function onRequest({ request, env }) {
  const clientId = env.GITHUB_CLIENT_ID;
  const clientSecret = env.GITHUB_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    return htmlResponse(
      "error",
      { error: "missing_oauth_configuration" },
      { status: 500 }
    );
  }

  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const cookies = parseCookies(request.headers.get("Cookie"));

  if (!code || !state || cookies.decap_oauth_state !== state) {
    return htmlResponse(
      "error",
      { error: "invalid_oauth_state" },
      {
        status: 400,
        headers: {
          "Set-Cookie": "decap_oauth_state=; Path=/api; HttpOnly; Secure; SameSite=Lax; Max-Age=0"
        }
      }
    );
  }

  const tokenResponse = await fetch("https://github.com/login/oauth/access_token", {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      "User-Agent": "decap-pico-site"
    },
    body: JSON.stringify({
      client_id: clientId,
      client_secret: clientSecret,
      code
    })
  });

  const result = await tokenResponse.json();

  if (!tokenResponse.ok || result.error) {
    return htmlResponse("error", result, {
      status: 401,
      headers: {
        "Set-Cookie": "decap_oauth_state=; Path=/api; HttpOnly; Secure; SameSite=Lax; Max-Age=0"
      }
    });
  }

  return htmlResponse(
    "success",
    {
      token: result.access_token,
      provider: "github"
    },
    {
      status: 200,
      headers: {
        "Set-Cookie": "decap_oauth_state=; Path=/api; HttpOnly; Secure; SameSite=Lax; Max-Age=0"
      }
    }
  );
}
