import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer
} from "recharts";

const ExperimentPerformanceChart = ({
    experimentPerformance = []
}) => {

    const toPercentage = (value) => {
        return typeof value === "number"
            && Number.isFinite(value)
            && value >= 0
            && value <= 1
            ? Number((value * 100).toFixed(2))
            : null;
    };

    const data = experimentPerformance.map((experiment) => ({
        name: experiment.name,
        accuracy: toPercentage(experiment.metrics?.accuracy),
        precision: toPercentage(experiment.metrics?.precision),
        recall: toPercentage(experiment.metrics?.recall),
        f1_score: toPercentage(experiment.metrics?.f1_score)
    }));

    return (
        <div className="chart-card">

            <h3>Performances IA</h3>

            <p className="chart-subtitle">
                Comparaison des métriques des expérimentations
            </p>

            {data.length === 0 ? (
                <div className="chart-empty">
                    Aucune expérimentation disponible
                </div>
            ) : (
                <ResponsiveContainer width="100%" height={280}>

                    <BarChart data={data}>

                        <CartesianGrid
                            strokeDasharray="3 3"
                            vertical={false}
                        />

                        <XAxis
                            dataKey="name"
                            tick={{ fontSize: 11 }}
                        />

                        <YAxis
                            domain={[0, 100]}
                            unit="%"
                        />

                        <Tooltip
                            formatter={(value) => `${value}%`}
                        />

                        <Legend />

                        <Bar
                            dataKey="accuracy"
                            name="Accuracy"
                            fill="#7355cc"
                            radius={[4, 4, 0, 0]}
                        />

                        <Bar
                            dataKey="precision"
                            name="Precision"
                            fill="#3b82f6"
                            radius={[4, 4, 0, 0]}
                        />

                        <Bar
                            dataKey="recall"
                            name="Recall"
                            fill="#10b981"
                            radius={[4, 4, 0, 0]}
                        />

                        <Bar
                            dataKey="f1_score"
                            name="F1-score"
                            fill="#f59e0b"
                            radius={[4, 4, 0, 0]}
                        />

                    </BarChart>

                </ResponsiveContainer>
            )}

        </div>
    );
};

export default ExperimentPerformanceChart;