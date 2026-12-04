// Vercel Serverless Function: /api/404
// Emits genuine HTTP 404 status code and renders the Tactile Soft-3D SamaXon 404 HTML template

const NOT_FOUND_HTML = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>404: Page Not Found | SamaXon Digital Solutions</title>
    <meta name="description" content="The requested page could not be found on SamaXon Digital Solutions." />
    <meta name="robots" content="noindex, nofollow" />
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <meta name="theme-color" content="#EEF0F4" />

    <meta http-equiv="Cache-Control" content="no-cache, no-store, must-revalidate" />
    <meta http-equiv="Pragma" content="no-cache" />
    <meta http-equiv="Expires" content="0" />

    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@600;700;800&display=swap" />

    <style>
      *, *::before, *::after {
        box-sizing: border-box;
        margin: 0;
        padding: 0;
      }
      body {
        background-color: #EEF0F4;
        color: #14171F;
        font-family: 'Inter', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
        min-height: 100vh;
        display: flex;
        flex-direction: column;
        justify-content: center;
        align-items: center;
        padding: 24px;
      }
      .shell {
        max-width: 600px;
        width: 100%;
        background: #F6F7FA;
        border: 1px solid rgba(255, 255, 255, 0.9);
        border-radius: 32px;
        padding: 16px;
        box-shadow: 0 20px 50px -15px rgba(20, 23, 31, 0.08), inset 0 1px 0 0 #FFFFFF;
      }
      .card {
        background: #FFFFFF;
        border: 1px solid #FFFFFF;
        border-radius: 24px;
        padding: 40px 32px;
        text-align: center;
        box-shadow: 0 10px 28px -8px rgba(20, 23, 31, 0.06);
      }
      .badge {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        padding: 6px 14px;
        border-radius: 9999px;
        background: #E9ECF1;
        box-shadow: inset 2px 2px 5px rgba(20, 23, 31, 0.06), inset -2px -2px 5px rgba(255, 255, 255, 0.9);
        color: #4F46E5;
        font-size: 12px;
        font-weight: 700;
        margin-bottom: 20px;
      }
      .error-code {
        font-family: 'Plus Jakarta Sans', sans-serif;
        font-size: clamp(4rem, 12vw, 6rem);
        font-weight: 800;
        letter-spacing: -0.04em;
        line-height: 1;
        color: #14171F;
        margin-bottom: 12px;
      }
      .error-title {
        font-family: 'Plus Jakarta Sans', sans-serif;
        font-size: 24px;
        font-weight: 700;
        color: #14171F;
        margin-bottom: 12px;
      }
      .error-desc {
        font-size: 15px;
        line-height: 1.6;
        color: #4A5264;
        max-width: 440px;
        margin: 0 auto 28px;
      }
      .action-row {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: center;
        gap: 12px;
      }
      .btn {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        padding: 12px 22px;
        border-radius: 9999px;
        font-size: 14px;
        font-weight: 600;
        text-decoration: none;
        transition: all 0.2s ease;
      }
      .btn-primary {
        background: linear-gradient(180deg, #6366F1 0%, #4F46E5 100%);
        color: #FFFFFF;
        box-shadow: 0 10px 22px -6px rgba(79, 70, 229, 0.45), inset 0 1px 0 0 rgba(255, 255, 255, 0.35);
      }
      .btn-primary:hover {
        transform: translateY(-1px);
      }
      .btn-secondary {
        background: #FFFFFF;
        color: #14171F;
        border: 1px solid #E2E6EE;
        box-shadow: 0 4px 12px -2px rgba(20, 23, 31, 0.05);
      }
      .btn-secondary:hover {
        background: #F6F7FA;
        transform: translateY(-1px);
      }
    </style>
  </head>
  <body>
    <div class="shell">
      <div class="card" id="not-found-container">
        <div class="badge">404 &middot; Page Not Found</div>
        <h1 class="error-code">404</h1>
        <h2 class="error-title">We couldn&rsquo;t find that page.</h2>
        <p class="error-desc">
          The link you followed may have moved or no longer exists. Use one of the quick paths below to continue.
        </p>
        <div class="action-row">
          <a href="/" class="btn btn-primary" id="not-found-home-btn">Back to Home</a>
          <a href="/services" class="btn btn-secondary" id="not-found-services-btn">Explore Services</a>
          <a href="/tools" class="btn btn-secondary" id="not-found-tools-btn">51 Free Tools</a>
        </div>
      </div>
    </div>
  </body>
</html>`;

export default function handler(req: any, res: any) {
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate, max-age=0');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  return res.status(404).send(NOT_FOUND_HTML);
}
