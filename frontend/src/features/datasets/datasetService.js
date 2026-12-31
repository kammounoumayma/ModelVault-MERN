import api from "../../api/axios";

const getDatasets = async () => {
    const response = await api.get("/datasets");
    return response.data;
};

const getDatasetById = async (id) => {
    const response = await api.get(`/datasets/${id}`);
    return response.data;
};

const createDataset = async (datasetData) => {
    const response = await api.post("/datasets", datasetData);
    return response.data;
};

const updateDataset = async (id, datasetData) => {
    const response = await api.put(`/datasets/${id}`, datasetData);
    return response.data;
};

const deleteDataset = async (id) => {
    const response = await api.delete(`/datasets/${id}`);
    return response.data;
};

export default {
    getDatasets,
    getDatasetById,
    createDataset,
    updateDataset,
    deleteDataset
};