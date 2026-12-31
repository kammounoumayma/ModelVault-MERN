import api from "../../api/axios";

const getDashboard = async () => {
    const response = await api.get("/dashboard");
    return response.data;
};

const dashboardService = {
    getDashboard
};

export default dashboardService;