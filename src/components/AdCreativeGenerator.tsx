import React, { useCallback, useEffect, useRef, useState } from "react";
import { Download, Image as ImageIcon, RefreshCw, Sparkles } from "lucide-react";

interface AdCreativeGeneratorProps {
  onShowToast: (message: string, type: "success" | "info") => void;
}

const SIZE = 1080;
const PRICE = "R$ 399,90";
const PRODUCT_LINES = ["Software", "Sistema Web", "API e Integrações", "ou Aplicativo Web (PWA)"];

const BACKGROUND_IMAGE = "/criativos/software-bg.png";

type Variant = {
  accent: string;
  dark: string;
};

/**
 * Gera uma cor RGB completamente aleatória.
 * Possibilidades: 16.777.216 cores (#000000 até #FFFFFF)
 */
function generateRandomHexColor() {
  const bytes = new Uint8Array(3);

  if (typeof crypto !== "undefined" && crypto.getRandomValues) {
    crypto.getRandomValues(bytes);
  } else {
    bytes[0] = Math.floor(Math.random() * 256);
    bytes[1] = Math.floor(Math.random() * 256);
    bytes[2] = Math.floor(Math.random() * 256);
  }

  return (
    "#" +
    Array.from(bytes)
      .map((value) => value.toString(16).padStart(2, "0"))
      .join("")
      .toUpperCase()
  );
}

/**
 * Cria automaticamente uma versão mais escura da cor sorteada.
 * Não usa nenhuma paleta fixa.
 */
function darkenHex(hex: string, amount = 0.42) {
  const clean = hex.replace("#", "");

  const r = Number.parseInt(clean.slice(0, 2), 16);
  const g = Number.parseInt(clean.slice(2, 4), 16);
  const b = Number.parseInt(clean.slice(4, 6), 16);

  const factor = Math.max(0, 1 - amount);

  const nr = Math.round(r * factor);
  const ng = Math.round(g * factor);
  const nb = Math.round(b * factor);

  return (
    "#" +
    [nr, ng, nb]
      .map((value) => value.toString(16).padStart(2, "0"))
      .join("")
      .toUpperCase()
  );
}

function hexToRgba(hex: string, alpha: number) {
  const clean = hex.replace("#", "");
  const value = Number.parseInt(clean, 16);

  const r = (value >> 16) & 255;
  const g = (value >> 8) & 255;
  const b = value & 255;

  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

/**
 * Evita repetir exatamente a mesma cor em dois cliques seguidos.
 */
function generateDifferentColor(previous?: string) {
  let next = generateRandomHexColor();

  while (next === previous) {
    next = generateRandomHexColor();
  }

  return next;
}

function drawCover(
  ctx: CanvasRenderingContext2D,
  image: HTMLImageElement
) {
  const scale = Math.max(
    SIZE / image.naturalWidth,
    SIZE / image.naturalHeight
  );

  const width = image.naturalWidth * scale;
  const height = image.naturalHeight * scale;

  ctx.drawImage(
    image,
    (SIZE - width) / 2,
    (SIZE - height) / 2,
    width,
    height
  );
}

function drawText(
  ctx: CanvasRenderingContext2D,
  value: string,
  x: number,
  y: number,
  fontSize: number,
  color: string,
  maxWidth = 560,
  weight = 900
) {
  let size = fontSize;

  ctx.save();
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.lineJoin = "round";

  do {
    ctx.font = `${weight} ${size}px Arial, Helvetica, sans-serif`;

    if (ctx.measureText(value).width <= maxWidth || size <= 26) {
      break;
    }

    size -= 2;
  } while (true);

  ctx.shadowColor = "rgba(0,0,0,0.70)";
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 5;

  ctx.lineWidth = Math.max(4, size * 0.09);
  ctx.strokeStyle = "rgba(0,0,0,0.72)";
  ctx.strokeText(value, x, y);

  ctx.fillStyle = color;
  ctx.fillText(value, x, y);

  ctx.restore();
}

function drawArtwork(
  ctx: CanvasRenderingContext2D,
  variant: Variant,
  image: HTMLImageElement
) {
  ctx.clearRect(0, 0, SIZE, SIZE);

  drawCover(ctx, image);

  const readability = ctx.createLinearGradient(330, 0, SIZE, 0);
  readability.addColorStop(0, "rgba(5,7,12,0.02)");
  readability.addColorStop(0.32, "rgba(5,7,12,0.18)");
  readability.addColorStop(0.58, "rgba(5,7,12,0.66)");
  readability.addColorStop(1, "rgba(5,7,12,0.88)");

  ctx.fillStyle = readability;
  ctx.fillRect(0, 0, SIZE, SIZE);

  const glow = ctx.createRadialGradient(
    835,
    430,
    30,
    835,
    430,
    500
  );

  glow.addColorStop(0, hexToRgba(variant.accent, 0.24));
  glow.addColorStop(0.55, hexToRgba(variant.accent, 0.08));
  glow.addColorStop(1, "rgba(0,0,0,0)");

  ctx.fillStyle = glow;
  ctx.fillRect(360, 0, 720, 900);

  const centerX = 785;

  ctx.fillStyle = variant.accent;
  ctx.beginPath();
  ctx.roundRect(525, 82, 12, 46, 6);
  ctx.fill();

  drawText(
    ctx,
    "TENHA SEU PRÓPRIO",
    centerX,
    104,
    42,
    "#FFFFFF",
    520,
    700
  );

  const rowStart = 238;
  const rowGap = 104;

  PRODUCT_LINES.forEach((line, index) => {
    drawText(
      ctx,
      line,
      centerX,
      rowStart + index * rowGap,
      index === 3 ? 68 : 76,
      index === 3 ? variant.accent : "#FFFFFF",
      560
    );
  });

  const lineY = 667;
  const lineGradient = ctx.createLinearGradient(555, 0, 1010, 0);

  lineGradient.addColorStop(0, "rgba(255,255,255,0)");
  lineGradient.addColorStop(0.28, variant.accent);
  lineGradient.addColorStop(0.72, variant.accent);
  lineGradient.addColorStop(1, "rgba(255,255,255,0)");

  ctx.fillStyle = lineGradient;
  ctx.fillRect(555, lineY, 455, 4);

  drawText(
    ctx,
    "A PARTIR DE",
    centerX,
    724,
    39,
    "#FFFFFF",
    520,
    700
  );

  const cardX = 535;
  const cardY = 770;
  const cardW = 500;
  const cardH = 180;

  const priceGradient = ctx.createLinearGradient(
    cardX,
    cardY,
    cardX + cardW,
    cardY + cardH
  );

  priceGradient.addColorStop(0, variant.accent);
  priceGradient.addColorStop(1, variant.dark);

  ctx.save();
  ctx.shadowColor = hexToRgba(variant.accent, 0.45);
  ctx.shadowBlur = 35;

  ctx.fillStyle = priceGradient;
  ctx.beginPath();
  ctx.roundRect(cardX, cardY, cardW, cardH, 38);
  ctx.fill();
  ctx.restore();

  ctx.strokeStyle = "rgba(255,255,255,0.16)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(cardX, cardY, cardW, cardH, 38);
  ctx.stroke();

  drawText(
    ctx,
    PRICE,
    centerX,
    853,
    108,
    "#FFFFFF",
    450
  );

  ctx.fillStyle = "rgba(3,6,12,0.82)";
  ctx.beginPath();
  ctx.roundRect(610, 966, 350, 62, 22);
  ctx.fill();

  drawText(
    ctx,
    "PAGAMENTO ÚNICO",
    centerX,
    997,
    31,
    "#FFFFFF",
    310,
    700
  );
}

export default function AdCreativeGenerator({
  onShowToast,
}: AdCreativeGeneratorProps) {
  const firstAccent = "#FB2E0A";

  const [loading, setLoading] = useState(true);

  const [variant, setVariant] = useState<Variant>({
    accent: firstAccent,
    dark: darkenHex(firstAccent),
  });

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const backgroundRef = useRef<HTMLImageElement | null>(null);
  const lastAccentRef = useRef(firstAccent);

  const generateNewCreative = useCallback(() => {
    const accent = generateDifferentColor(lastAccentRef.current);
    const dark = darkenHex(accent);

    lastAccentRef.current = accent;

    setVariant({
      accent,
      dark,
    });
  }, []);

  useEffect(() => {
    const image = new Image();

    image.onload = () => {
      backgroundRef.current = image;
      setLoading(false);
    };

    image.onerror = () => {
      backgroundRef.current = null;
      setLoading(false);

      onShowToast(
        "Não encontrei o fundo em /public/criativos/software-bg.png",
        "info"
      );
    };

    image.src = BACKGROUND_IMAGE;

    return () => {
      image.onload = null;
      image.onerror = null;
    };
  }, [onShowToast]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const image = backgroundRef.current;

    if (!canvas || !image) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    canvas.width = SIZE;
    canvas.height = SIZE;

    drawArtwork(ctx, variant, image);
  }, [variant, loading]);

  const handleDownloadImage = () => {
    const canvas = canvasRef.current;

    if (!canvas || loading || !backgroundRef.current) return;

    try {
      const link = document.createElement("a");

      link.href = canvas.toDataURL("image/png");
      link.download = `criativo_sistema_${variant.accent.replace(
        "#",
        ""
      )}_${Date.now()}.png`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      onShowToast(
        "Criativo baixado com sucesso!",
        "success"
      );
    } catch (error) {
      console.error("Falha ao exportar o anúncio:", error);

      onShowToast(
        "Não foi possível baixar a imagem.",
        "info"
      );
    }
  };

  return (
    <div className="bg-white/60 border border-slate-100 rounded-2xl p-6 md:p-8 shadow-sm flex flex-col items-center">
      <div className="w-full flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 pb-4 border-b border-slate-100">
        <div className="flex items-center gap-2">
          <div
            className="p-1.5 rounded-lg"
            style={{
              backgroundColor: hexToRgba(variant.accent, 0.12),
              color: variant.accent,
            }}
          >
            <Sparkles className="w-4 h-4" />
          </div>

          <div>
            <h2 className="text-xl md:text-2xl font-display font-semibold text-slate-900">
              Gerador de Criativos
            </h2>

            <p className="text-xs text-slate-500 mt-1">
              Mesmo layout. Cor gerada aleatoriamente do zero.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={generateNewCreative}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 text-white disabled:opacity-50 font-semibold py-2.5 px-4 rounded-xl text-xs sm:text-sm transition-all cursor-pointer"
          style={{
            backgroundColor: variant.accent,
          }}
        >
          <RefreshCw
            className={`w-4 h-4 ${
              loading ? "animate-spin" : ""
            }`}
          />
          GERAR OUTRA COR
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 w-full items-stretch">
        <div className="lg:col-span-5 space-y-5 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
              <span className="text-[10px] font-bold text-slate-500 tracking-wider uppercase font-mono">
                Informações da peça
              </span>

              <p className="text-sm font-semibold text-slate-800">
                Tenha seu próprio sistema web, app mobile,
                software ou aplicativo
              </p>

              <p className="text-sm text-slate-700">
                A partir de <strong>R$ 399,00</strong> —
                pagamento único
              </p>

              <div className="flex items-center gap-2 text-xs text-slate-500">
                <span>Cor gerada:</span>

                <span
                  className="w-5 h-5 rounded-full border border-black/10"
                  style={{
                    backgroundColor: variant.accent,
                  }}
                />

                <code className="font-mono">
                  {variant.accent}
                </code>
              </div>

              <p className="text-[11px] text-slate-400">
                A cor não vem de uma lista. Ela é criada aleatoriamente entre
                16.777.216 possibilidades RGB.
              </p>
            </div>

            <button
              type="button"
              onClick={handleDownloadImage}
              disabled={loading || !backgroundRef.current}
              className="w-full inline-flex items-center justify-center gap-2 bg-slate-900 text-white hover:bg-slate-800 disabled:opacity-50 py-3 px-5 rounded-xl text-xs md:text-sm font-semibold transition-all shadow-md cursor-pointer"
            >
              <Download className="w-[18px] h-[18px]" />
              BAIXAR ARTE HD (PNG)
            </button>
          </div>
        </div>

        <div className="lg:col-span-7 flex flex-col items-center justify-center relative min-h-[380px]">
          {loading && (
            <div className="absolute inset-0 bg-slate-50/80 backdrop-blur-[4px] flex flex-col items-center justify-center z-10 rounded-2xl">
              <div className="relative flex items-center justify-center mb-4">
                <RefreshCw
                  className="w-10 h-10 animate-spin"
                  style={{
                    color: variant.accent,
                  }}
                />

                <ImageIcon
                  className="w-5 h-5 absolute animate-pulse"
                  style={{
                    color: variant.accent,
                  }}
                />
              </div>

              <p className="text-sm font-semibold text-slate-800">
                Carregando fundo do criativo...
              </p>
            </div>
          )}

          <div className="w-full max-w-[520px] aspect-square relative rounded-2xl overflow-hidden shadow-xl border border-slate-200/80 bg-slate-950 flex items-center justify-center">
            <canvas
              ref={canvasRef}
              className="w-full h-full object-cover transition-opacity duration-300"
              style={{
                opacity: loading ? 0.3 : 1,
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}