import { useState } from "react";
import { motion } from "framer-motion";
import type { PortfolioCompany } from "@/data/portfolioData";

const countryCoords: Record<string, { x: number; y: number }> = {
  "Saudi Arabia": { x: 590, y: 240 },
  KSA: { x: 590, y: 240 },
  UAE: { x: 620, y: 235 },
  Egypt: { x: 540, y: 215 },
  Nigeria: { x: 480, y: 280 },
  Pakistan: { x: 660, y: 215 },
  India: { x: 690, y: 245 },
  USA: { x: 200, y: 175 },
  Ghana: { x: 460, y: 275 },
  Brazil: { x: 310, y: 330 },
  Kenya: { x: 560, y: 300 },
  Germany: { x: 500, y: 155 },
  Singapore: { x: 760, y: 295 },
  Japan: { x: 840, y: 185 },
  UK: { x: 465, y: 145 },
  "South Africa": { x: 535, y: 380 },
  France: { x: 480, y: 160 },
};

const PortfolioMap = ({ companies }: { companies: PortfolioCompany[] }) => {
  const [hovered, setHovered] = useState<PortfolioCompany | null>(null);
  const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0 });

  const countryMap = new Map<string, PortfolioCompany[]>();
  companies.forEach((c) => {
    const key = c.country;
    if (!countryMap.has(key)) countryMap.set(key, []);
    countryMap.get(key)!.push(c);
  });

  return (
    <div className="relative glass rounded-xl p-6 overflow-hidden border-glow">
      <h3 className="font-mono text-xs tracking-[0.2em] uppercase text-text-secondary mb-4 text-center">
        Global Presence
      </h3>
      <div className="relative">
        <svg viewBox="0 0 1000 500" className="w-full" fill="none">
          <path d="M150,120 Q180,100 220,110 Q260,105 290,120 Q300,140 280,160 Q260,180 230,190 Q200,195 170,180 Q140,165 150,140 Z" stroke="rgba(232,146,42,0.06)" strokeWidth="1" fill="rgba(232,146,42,0.015)" />
          <path d="M100,170 Q130,160 160,180 Q190,200 210,230 Q220,260 200,290 Q180,320 160,340 Q150,360 170,380 Q160,400 140,390 Q110,350 100,310 Q90,270 80,240 Q70,210 90,185 Z" stroke="rgba(232,146,42,0.06)" strokeWidth="1" fill="rgba(232,146,42,0.015)" />
          <path d="M260,180 Q290,170 320,190 Q340,210 350,240 Q360,280 340,320 Q320,350 300,370 Q280,380 270,360 Q260,330 265,300 Q250,270 255,240 Q250,210 260,180 Z" stroke="rgba(232,146,42,0.06)" strokeWidth="1" fill="rgba(232,146,42,0.015)" />
          <path d="M430,90 Q470,80 510,85 Q550,95 580,120 Q600,140 590,170 Q570,190 540,200 Q510,210 480,200 Q460,185 440,165 Q425,140 430,110 Z" stroke="rgba(232,146,42,0.06)" strokeWidth="1" fill="rgba(232,146,42,0.015)" />
          <path d="M440,220 Q470,210 500,220 Q530,230 560,250 Q580,270 570,300 Q560,330 540,350 Q520,370 500,380 Q470,390 450,370 Q440,340 445,310 Q435,280 440,250 Z" stroke="rgba(232,146,42,0.06)" strokeWidth="1" fill="rgba(232,146,42,0.015)" />
          <path d="M580,140 Q620,130 660,140 Q700,160 740,170 Q780,175 810,160 Q840,140 860,155 Q880,170 870,200 Q850,220 820,235 Q780,245 740,240 Q700,235 670,220 Q640,210 610,200 Q585,180 580,160 Z" stroke="rgba(232,146,42,0.06)" strokeWidth="1" fill="rgba(232,146,42,0.015)" />
          <path d="M750,250 Q780,240 810,255 Q840,270 860,300 Q870,330 850,360 Q830,380 800,385 Q770,380 750,360 Q735,335 740,305 Q735,275 750,250 Z" stroke="rgba(232,146,42,0.06)" strokeWidth="1" fill="rgba(232,146,42,0.015)" />

          {[100, 200, 300, 400].map((y) => (
            <line key={`h${y}`} x1="0" y1={y} x2="1000" y2={y} stroke="rgba(232,146,42,0.02)" strokeWidth="0.5" />
          ))}
          {[200, 400, 600, 800].map((x) => (
            <line key={`v${x}`} x1={x} y1="0" x2={x} y2="500" stroke="rgba(232,146,42,0.02)" strokeWidth="0.5" />
          ))}

          {Array.from(countryMap.entries()).map(([country, cos]) => {
            const coords = countryCoords[country];
            if (!coords) return null;
            return (
              <g key={country}>
                <motion.circle
                  cx={coords.x} cy={coords.y} r="6"
                  fill="rgba(232,146,42,0.12)"
                  animate={{ r: [6, 10, 6], opacity: [0.12, 0.25, 0.12] }}
                  transition={{ duration: 3, repeat: Infinity }}
                />
                <circle
                  cx={coords.x} cy={coords.y} r="4"
                  fill="hsl(27 87% 54%)"
                  opacity="0.6"
                  className="cursor-pointer"
                  onMouseEnter={(e) => {
                    setHovered(cos[0]);
                    const svg = (e.target as SVGElement).closest("svg");
                    if (svg) {
                      const rect = svg.getBoundingClientRect();
                      setTooltipPos({
                        x: ((coords.x / 1000) * rect.width),
                        y: ((coords.y / 500) * rect.height) - 10,
                      });
                    }
                  }}
                  onMouseLeave={() => setHovered(null)}
                />
                {cos.length > 1 && (
                  <text x={coords.x + 10} y={coords.y + 4} fill="rgba(232,146,42,0.4)" fontSize="10" fontFamily="JetBrains Mono">
                    ×{cos.length}
                  </text>
                )}
              </g>
            );
          })}
        </svg>

        {hovered && (
          <div
            className="absolute glass rounded-lg px-3 py-2 pointer-events-none z-20 -translate-x-1/2 -translate-y-full"
            style={{ left: tooltipPos.x, top: tooltipPos.y }}
          >
            <span className="font-display font-semibold text-sm text-foreground block">{hovered.name}</span>
            <span className="font-mono text-[10px] text-text-secondary">{hovered.sector} · {hovered.flag} {hovered.country}</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default PortfolioMap;
