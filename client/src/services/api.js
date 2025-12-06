import axios from 'axios';

const API_URL = 'http://localhost:3000/api';

export const getNotes = async () => {
  const response = await axios.get(`${API_URL}/notes`);
  return response.data;
};

export const getDeletedNotes = async () => {
  const response = await axios.get(`${API_URL}/notes/deleted`);
  return response.data;
};

export const createNote = async (note) => {
  const response = await axios.post(`${API_URL}/notes`, note);
  return response.data;
};

export const deleteNote = async (id) => {
  const response = await axios.delete(`${API_URL}/notes/${id}`);
  return response.data;
};

export const restoreNote = async (id) => {
  const response = await axios.post(`${API_URL}/notes/${id}/restore`);
  return response.data;
};

export const permanentDeleteNote = async (id) => {
  const response = await axios.delete(`${API_URL}/notes/${id}/permanent`);
  return response.data;
};
