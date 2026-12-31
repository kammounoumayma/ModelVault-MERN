import api from "../../api/axios";

const getModels = async () => {
    const response = await api.get("/models");
    return response.data;
};

const getModelById = async (id) => {
    const response = await api.get(`/models/${id}`);
    return response.data;
};

const createModel = async (modelData) => {
    const response = await api.post("/models", modelData);
    return response.data;
};

const updateModel = async (id, modelData) => {
    const response = await api.put(`/models/${id}`, modelData);
    return response.data;
};

const deleteModel = async (id) => {
    const response = await api.delete(`/models/${id}`);
    return response.data;
};

export default {
    getModels,
    getModelById,
    createModel,
    updateModel,
    deleteModel
};