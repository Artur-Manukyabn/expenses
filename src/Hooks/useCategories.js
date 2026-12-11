import { useCallback, useEffect, useState } from "react";
import client from "../api/client.js";

const categoryCache = new Map();

export default function useCategories(userId) {
  const [categories, setCategories] = useState(() => categoryCache.get(userId) ?? []);
  const [loading, setLoading] = useState(Boolean(userId));
  const [error, setError] = useState("");

  const loadCategories = useCallback(async () => {
    if (!userId) {
      setCategories([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const { data } = await client.get(`/users/${userId}/categories`);
      categoryCache.set(userId, data);
      setCategories(data);
      setError("");
    } catch (requestError) {
      setError(requestError.response?.data?.error ?? "Не удалось загрузить категории.");
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    setCategories(categoryCache.get(userId) ?? []);
    loadCategories();
  }, [loadCategories, userId]);

  const createCategory = async (category) => {
    const { data } = await client.post(`/users/${userId}/categories`, category);
    const next = [...(categoryCache.get(userId) ?? categories), data];
    categoryCache.set(userId, next);
    setCategories(next);
    return data;
  };

  const updateCategory = async (id, category) => {
    const { data } = await client.put(`/users/${userId}/categories/${id}`, category);
    const next = (categoryCache.get(userId) ?? categories).map((item) => item.id === id ? data : item);
    categoryCache.set(userId, next);
    setCategories(next);
    return data;
  };

  const deleteCategory = async (id) => {
    await client.delete(`/users/${userId}/categories/${id}`);
    const next = (categoryCache.get(userId) ?? categories).filter((item) => item.id !== id);
    categoryCache.set(userId, next);
    setCategories(next);
  };

  return { categories, loading, error, reload: loadCategories, createCategory, updateCategory, deleteCategory };
}
