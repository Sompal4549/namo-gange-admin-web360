"use client";

import { useEffect, useState } from "react";
import { api } from "./api";

export function useContentSettings<T extends object>(path: string, defaults: T) {
  const [settings, setSettings] = useState(defaults);
  const [ready, setReady] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;
    void api.get<Partial<T>>(path, { forceFresh: true }).then((data) => {
      if (!active) return;
      setSettings({ ...defaults, ...data });
      setReady(true);
    }).catch((err) => { if (active) setMessage(err.message); });
    return () => { active = false; };
  }, [path, defaults]);

  function update<K extends keyof T>(key: K, value: T[K]) {
    setSettings((current) => ({ ...current, [key]: value }));
  }

  async function save() {
    if (!ready || saving) return;
    setSaving(true);
    setMessage("");
    try {
      await api.put(path, settings);
      setMessage("Settings saved.");
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Could not save settings.");
    } finally {
      setSaving(false);
    }
  }

  function reset() {
    setSettings(defaults);
    setMessage("Defaults restored. Save changes to keep them.");
  }

  return { settings, update, save, reset, ready, saving, message };
}
