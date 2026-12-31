const StatCard = ({
    title,
    value,
    icon: Icon,
    color = "#7355cc"
}) => {
    return (
        <div className="stat-card">

            <div
                className="stat-card-icon"
                style={{
                    backgroundColor: `${color}15`,
                    color: color
                }}
            >
                <Icon size={24} />
            </div>

            <div className="stat-card-info">
                <p>{title}</p>
                <h2>{value ?? 0}</h2>
            </div>

        </div>
    );
};

export default StatCard;