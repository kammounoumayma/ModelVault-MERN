import {
    PieChart,
    Pie,
    Cell,
    ResponsiveContainer,
    Tooltip,
    Legend
} from "recharts";

const ProjectStatusChart = ({ projectsByStatus = {} }) => {

    const data = [
        {
            name: "Planifiés",
            value: projectsByStatus.planned ?? 0,
            color: "#94a3b8"
        },
        {
            name: "En cours",
            value: projectsByStatus.in_progress ?? 0,
            color: "#7355cc"
        },
        {
            name: "Terminés",
            value: projectsByStatus.completed ?? 0,
            color: "#10b981"
        }
    ];

    const total = data.reduce(
        (sum, item) => sum + item.value,
        0
    );

    return (
        <div className="chart-card">

            <h3>État des projets</h3>

            <p className="chart-subtitle">
                Répartition des projets IA par statut
            </p>

            {total === 0 ? (
                <div className="chart-empty">
                    Aucun projet disponible
                </div>
            ) : (
                <ResponsiveContainer width="100%" height={280}>

                    <PieChart>

                        <Pie
                            data={data}
                            dataKey="value"
                            nameKey="name"
                            cx="50%"
                            cy="45%"
                            innerRadius={65}
                            outerRadius={95}
                            paddingAngle={3}
                        >
                            {data.map((entry) => (
                                <Cell
                                    key={entry.name}
                                    fill={entry.color}
                                />
                            ))}
                        </Pie>

                        <Tooltip />

                        <Legend />

                    </PieChart>

                </ResponsiveContainer>
            )}

        </div>
    );
};

export default ProjectStatusChart;