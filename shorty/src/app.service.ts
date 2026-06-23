import { Injectable } from '@nestjs/common';

@Injectable()
export class AppService {
  getIndexHtml(): string {
    return `<!DOCTYPE html>
<html lang="de">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Shorty UI</title>
    <style>
      :root {
        color-scheme: light;
        --bg: #f6f3ee;
        --panel: #fffdf9;
        --text: #1f2937;
        --muted: #6b7280;
        --border: #d6d3d1;
        --accent: #0f766e;
        --accent-dark: #115e59;
      }

      * {
        box-sizing: border-box;
      }

      body {
        margin: 0;
        font-family: "Segoe UI", Tahoma, Geneva, Verdana, sans-serif;
        background: linear-gradient(180deg, #f8efe1 0%, var(--bg) 100%);
        color: var(--text);
      }

      main {
        max-width: 760px;
        margin: 0 auto;
        padding: 48px 20px 64px;
      }

      h1 {
        margin: 0 0 8px;
        font-size: 2.2rem;
      }

      p {
        color: var(--muted);
        line-height: 1.5;
      }

      .card {
        background: var(--panel);
        border: 1px solid var(--border);
        border-radius: 18px;
        padding: 24px;
        margin-top: 24px;
        box-shadow: 0 12px 30px rgba(15, 23, 42, 0.08);
      }

      label {
        display: block;
        font-weight: 600;
        margin-bottom: 8px;
      }

      input {
        width: 100%;
        padding: 14px 16px;
        border: 1px solid var(--border);
        border-radius: 12px;
        font-size: 1rem;
        margin-bottom: 12px;
      }

      button {
        border: 0;
        border-radius: 12px;
        background: var(--accent);
        color: white;
        padding: 12px 18px;
        font-size: 1rem;
        font-weight: 600;
        cursor: pointer;
      }

      button:hover {
        background: var(--accent-dark);
      }

      .result {
        margin-top: 16px;
        padding: 14px 16px;
        border-radius: 12px;
        background: #f0fdfa;
        border: 1px solid #99f6e4;
        display: none;
      }

      .result.error {
        background: #fef2f2;
        border-color: #fecaca;
      }

      a {
        color: var(--accent-dark);
        word-break: break-all;
      }

      .hint {
        margin-top: 12px;
        font-size: 0.95rem;
      }
    </style>
  </head>
  <body>
    <main>
      <h1>Shorty</h1>
      <p>Eine einfache Web-Oberfläche für deinen URL-Shortener.</p>

      <section class="card">
        <h2>URL kürzen</h2>
        <form id="shorten-form">
          <label for="longUrl">Lange URL</label>
          <input
            id="longUrl"
            name="longUrl"
            type="url"
            placeholder="https://example.com"
            required
          />
          <button type="submit">Kurzlink erstellen</button>
        </form>
        <div id="shorten-result" class="result"></div>
      </section>
    </main>

    <script>
      const shortenForm = document.getElementById('shorten-form');
      const shortenResult = document.getElementById('shorten-result');

      shortenForm.addEventListener('submit', async (event) => {
        event.preventDefault();

        const formData = new FormData(shortenForm);
        const longUrl = String(formData.get('longUrl') || '').trim();

        shortenResult.style.display = 'none';
        shortenResult.className = 'result';

        try {
          const response = await fetch('/shorten', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ longUrl }),
          });

          const data = await response.json();

          if (!response.ok) {
            throw new Error(data.message || 'Fehler beim Erstellen des Kurzlinks.');
          }

          const shortUrl = new URL(data.shortUrl, window.location.origin).toString();
          shortenResult.innerHTML =
            'Kurzcode: <strong>' +
            data.code +
            '</strong><br />Kurzlink: <a href="' +
            shortUrl +
            '" target="_blank" rel="noreferrer">' +
            shortUrl +
            '</a>';
        } catch (error) {
          shortenResult.classList.add('error');
          shortenResult.textContent = error.message || 'Unbekannter Fehler';
        }

        shortenResult.style.display = 'block';
      });
    </script>
  </body>
</html>`;
  }
}
