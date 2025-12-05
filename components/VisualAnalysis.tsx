import React, { useEffect, useRef } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';

interface VisualAnalysisProps {
    totalArea: number;
    coveredArea: number;
}

const VisualAnalysis: React.FC<VisualAnalysisProps> = ({ totalArea, coveredArea }) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);

    const data = [
        { name: 'Sup. Cubierta', value: coveredArea },
        { name: 'Sup. Libre', value: totalArea - coveredArea },
    ];
    // Corporate Colors: Dark Blue and Gray-Blue for contrast
    const COLORS = ['#2e3192', '#cbd5e1'];

    useEffect(() => {
        const canvas = canvasRef.current;
        const container = containerRef.current;
        if (!canvas || !container) return;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const draw = () => {
            canvas.width = container.offsetWidth;
            canvas.height = 300; // Fixed height for canvas

            const w = canvas.width;
            const h = canvas.height;
            const padding = 40;

            // Simplified Geometry Logic for "Abdala"
            const scaleX = (w - (padding * 2)) / 50;
            const scaleY = (h - (padding * 2)) / 20;
            const scale = Math.min(scaleX, scaleY);

            // Shape dimensions relative to canvas center
            const startX = (w - (46.8 * scale)) / 2;
            const startY = (h + (15 * scale)) / 2;

            ctx.clearRect(0, 0, w, h);

            // Coordinates mimicking the lot
            const p1 = { x: startX, y: startY };
            const p2 = { x: startX, y: startY - (15 * scale) };
            const p3 = { x: startX + (43.30 * scale), y: startY - (15 * scale) };
            const p4 = { x: startX + (46.80 * scale), y: startY - (11.02 * scale) }; // Ochava
            const p5 = { x: startX + (46.80 * scale), y: startY };

            ctx.beginPath();
            ctx.moveTo(p1.x, p1.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.lineTo(p3.x, p3.y);
            ctx.lineTo(p4.x, p4.y);
            ctx.lineTo(p5.x, p5.y);
            ctx.closePath();

            // Fill with faint corporate blue
            ctx.fillStyle = 'rgba(46, 49, 146, 0.1)';
            ctx.fill();
            
            // Stroke with corporate blue
            ctx.strokeStyle = '#2e3192';
            ctx.lineWidth = 3;
            ctx.lineJoin = 'round';
            ctx.stroke();

            // Ochava Highlight (Keep red for alert/highlight, or use Cyan)
            ctx.beginPath();
            ctx.moveTo(p3.x, p3.y);
            ctx.lineTo(p4.x, p4.y);
            ctx.strokeStyle = '#29aae2'; // Use Secondary Brand Color (Cyan) for highlights
            ctx.lineWidth = 4;
            ctx.stroke();

            // Labels
            ctx.fillStyle = '#4a5568';
            ctx.font = '12px Inter';
            ctx.textAlign = 'center';
            ctx.fillText("Bahía Sin Fondo (46.80m)", (p1.x + p5.x) / 2, p1.y + 20);
            ctx.fillText("Ochava", p4.x + 20, p3.y - 10);
        };

        draw();
        window.addEventListener('resize', draw);
        return () => window.removeEventListener('resize', draw);
    }, []);

    return (
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
            {/* Canvas */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                <h4 className="text-lg font-bold text-gray-800 mb-4 border-l-4 border-propietas-dark pl-3">
                    Geometría de la Parcela
                </h4>
                <div ref={containerRef} className="w-full bg-gray-50 rounded-lg border border-gray-200">
                    <canvas ref={canvasRef} className="w-full h-full"></canvas>
                </div>
            </div>

            {/* Recharts */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
                <h4 className="text-lg font-bold text-gray-800 mb-4 border-l-4 border-propietas-light pl-3">
                    Balance de Superficies
                </h4>
                <div className="h-[300px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                            <Pie
                                data={data}
                                cx="50%"
                                cy="50%"
                                innerRadius={80}
                                outerRadius={100}
                                fill="#8884d8"
                                paddingAngle={5}
                                dataKey="value"
                            >
                                {data.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                ))}
                            </Pie>
                            <Tooltip formatter={(value: number) => `${value} m²`} />
                            <Legend verticalAlign="bottom" height={36} />
                        </PieChart>
                    </ResponsiveContainer>
                </div>
                <div className="text-center mt-2 text-sm text-gray-500">
                    FOS: {((coveredArea / totalArea) * 100).toFixed(1)}% (Permitido: 60%)
                </div>
            </div>
        </section>
    );
};

export default VisualAnalysis;