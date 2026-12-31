import api from "../../api/axios";

const getExperiments = async () => {
    const response = await api.get("/experiments");
    return response.data;
};

const getExperimentById = async (id) => {
    const response = await api.get(`/experiments/${id}`);
    return response.data;
};

const createExperiment = async (experimentData) => {
    const response = await api.post(
        "/experiments",
        experimentData
    );
    return response.data;
};

const updateExperiment = async (id, experimentData) => {
    const response = await api.put(
        `/experiments/${id}`,
        experimentData
    );
    return response.data;
};

const deleteExperiment = async (id) => {
    const response = await api.delete(`/experiments/${id}`);
    return response.data;
};

export default {
    getExperiments,
    getExperimentById,
    createExperiment,
    updateExperiment,
    deleteExperiment
};