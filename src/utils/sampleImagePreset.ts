/**
 * Generates clean, zero-network sample image/SVG presets inside the browser
 * so visitors can immediately try upload-only tools without hunting for a file.
 */
export async function createSamplePngFile(filename = 'samaxon-sample.png'): Promise<File> {
  const size = 960;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = Math.round(size * 0.67);
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    grad.addColorStop(0, '#0C2560');
    grad.addColorStop(0.55, '#5146D6');
    grad.addColorStop(1, '#38BDF8');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Subtle geometric accent card
    ctx.fillStyle = 'rgba(255,255,255,0.14)';
    ctx.beginPath();
    ctx.arc(canvas.width * 0.82, canvas.height * 0.28, 170, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(255,255,255,0.10)';
    ctx.beginPath();
    ctx.arc(canvas.width * 0.16, canvas.height * 0.82, 130, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 58px system-ui, -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Sample Photo', canvas.width / 2, canvas.height / 2 - 8);

    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.font = '500 24px system-ui, -apple-system, sans-serif';
    ctx.fillText(`${canvas.width} × ${canvas.height} px · Try resizing or compressing`, canvas.width / 2, canvas.height / 2 + 38);
  }

  const blob = await new Promise<Blob>((resolve) =>
    canvas.toBlob((b) => resolve(b || new Blob()), 'image/png', 0.92)
  );
  return new File([blob], filename, { type: 'image/png' });
}

export const SAMPLE_SVG_MARKUP = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="120" height="120">
  <!-- Extra sample metadata to demonstrate cleanup -->
  <title>Sample Brand Mark</title>
  <desc>Clean geometric vector icon</desc>
  <g id="layer-main">
    <rect x="10.000" y="10.000" width="100.000" height="100.000" rx="24.000" fill="#5146D6" />
    <circle cx="60.000" cy="60.000" r="28.000" fill="#FFFFFF" opacity="0.95" />
    <path d="M46.000 60.000 L56.000 70.000 L76.000 48.000" stroke="#5146D6" stroke-width="8.000" stroke-linecap="round" stroke-linejoin="round" fill="none" />
  </g>
  <g id="empty-group"></g>
</svg>`;
