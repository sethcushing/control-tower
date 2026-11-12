import { useEffect, useState } from "react";
import { api } from "@/lib/api";

let cache = null;

export function useConfig() {
  const [config, setConfig] = useState(cache || { stages: [], statuses: [] });
  useEffect(() => {
    if (cache) return;
    api.get("/public/config").then(({ data }) => {
      cache = data;
      setConfig(data);
    });
  }, []);
  return config;
}
