import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

// --- DATA ---
const PLANTS = [
  { id: "oak", label: "Oak Tree", r: 30, cost: 220, spacing: 20, native: true },
  { id: "palm", label: "Palm Tree", r: 26, cost: 180, spacing: 18, native: false },
  { id: "shrub", label: "Shrub", r: 18, cost: 45, spacing: 8, native: true },
  { id: "flower", label: "Flower", r: 10, cost: 8, spacing: 4, native: true },
];

const HARD = [
  { id: "path", label: "Path", r: 14, cost: 20 },
  { id: "patio", label: "Patio", r: 22, cost: 45 },
];

const STYLES = {
  modern: "bg-green-50",
  tropical: "bg-emerald-100",
  native: "bg-lime-100",
  lowWater: "bg-yellow-50",
};

const SCALE = 1; // 1 unit = 1 foot

export default function LandscapeDesigner() {
  const [items, setItems] = useState([]);
  const [mode, setMode] = useState("plant");
  const [selected, setSelected] = useState(PLANTS[0]);
  const [style, setStyle] = useState("modern");
  const [dragId, setDragId] = useState(null);
  const [project, setProject] = useState("My Yard");

  // --- ADD ITEM ---
  const addItem = (e) => {
    if (dragId) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    setItems([
      ...items,
      { ...selected, uid: Date.now(), x, y },
    ]);
  };

  // --- DRAG ---
  const onMove = (e) => {
    if (!dragId) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    setItems((prev) => prev.map((i) => (i.uid === dragId ? { ...i, x, y } : i)));
  };

  // --- EXPORT ---
  const exportSVG = () => {
    const svg = document.querySelector("svg");
    const src = new XMLSerializer().serializeToString(svg);
    const blob = new Blob([src], { type: "image/svg+xml" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${project}.svg`;
    a.click();
  };

  const exportPDF = () => alert("PDF export placeholder – ready for production hook");

  // --- SAVE PROJECT ---
  const save = () => localStorage.setItem(project, JSON.stringify(items));
  const load = () => {
    const s = localStorage.getItem(project);
    if (s) setItems(JSON.parse(s));
  };

  // --- CALCS ---
  const totalCost = items.reduce((s, i) => s + (i.cost || 0), 0);
  const warnings = items.filter((a, i) =>
    items.some(
      (b, j) =>
        i !== j &&
        a.spacing &&
        Math.hypot(a.x - b.x, a.y - b.y) < (a.spacing + (b.spacing || 0)) * SCALE
    )
  );

  return (
    <div className="p-6 grid grid-cols-1 2xl:grid-cols-4 gap-6">
      <Card>
        <CardContent className="space-y-4">
          <h1 className="text-2xl font-semibold">Landscape Designer Pro (Free)</h1>

          <input
            className="border rounded px-2 py-1 w-full"
            value={project}
            onChange={(e) => setProject(e.target.value)}
          />

          <div className="space-y-1">
            <p className="font-medium">Mode</p>
            <Button onClick={() => { setMode("plant"); setSelected(PLANTS[0]); }}>Plants</Button>
            <Button onClick={() => { setMode("hard"); setSelected(HARD[0]); }}>Hardscape</Button>
          </div>

          {(mode === "plant" ? PLANTS : HARD).map((p) => (
            <Button key={p.id} onClick={() => setSelected(p)} className="w-full">
              {p.label}
            </Button>
          ))}

          <div>
            <p className="font-medium">Style</p>
            {Object.keys(STYLES).map((s) => (
              <Button key={s} onClick={() => setStyle(s)} className="w-full">{s}</Button>
            ))}
          </div>

          <div className="space-y-1">
            <Button onClick={exportSVG}>Export Image</Button>
            <Button onClick={exportPDF}>Export PDF</Button>
            <Button onClick={save}>Save Project</Button>
            <Button onClick={load}>Load Project</Button>
          </div>

          <div className="border-t pt-2">
            <p className="font-medium">Estimate</p>
            <p>${totalCost}</p>
          </div>

          {warnings.length > 0 && (
            <div className="text-red-600 text-sm">
              ⚠ Plant spacing conflict detected
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="2xl:col-span-3">
        <CardContent>
          <svg
            width={900}
            height={550}
            onClick={addItem}
            onMouseMove={onMove}
            onMouseUp={() => setDragId(null)}
            className={`border rounded-2xl ${STYLES[style]}`}
          >
            {items.map((i) => (
              <g key={i.uid}>
                <circle
                  cx={i.x}
                  cy={i.y}
                  r={i.r}
                  fill={i.native ? "#166534" : "#0ea5e9"}
                  opacity={0.85}
                  onMouseDown={() => setDragId(i.uid)}
                />
                <text x={i.x} y={i.y - i.r - 4} fontSize="10" textAnchor="middle">
                  {i.label}
                </text>
              </g>
            ))}
          </svg>

          <p className="text-sm text-muted-foreground mt-2">
            Scale: 1ft • Drag to move • Native plants in green • Export-ready
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
